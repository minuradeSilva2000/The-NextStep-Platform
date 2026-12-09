import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { pool } from '../../config/db.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  JwtPayload,
} from '../../config/jwt.js';
import { sendMail } from '../../config/mailer.js';
import { emailVerificationTemplate, passwordResetTemplate } from '../../utils/emailTemplates.js';
import { AppError } from '../../middlewares/errorHandler.js';
import type {
  RegisterInput,
  LoginInput,
  VerifyEmailInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from './auth.schema.js';

const SALT_ROUNDS = 12;
const OTP_EXPIRY_MINUTES = 10;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 30;

// ─── Helper Functions ────────────────────────────────────────────────────────

/**
 * Generate a 6-digit OTP code.
 */
const generateOTP = (): string => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Hash a password using bcrypt.
 */
const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compare a plain password with a hashed password.
 */
const comparePassword = async (plain: string, hashed: string): Promise<boolean> => {
  return bcrypt.compare(plain, hashed);
};

/**
 * Generate a UUID for refresh token.
 */
const generateRefreshTokenId = (): string => {
  return crypto.randomUUID();
};

// ─── Register ────────────────────────────────────────────────────────────────

export const register = async (input: RegisterInput) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if email already exists
    const { rows: existingUsers } = await client.query('SELECT id FROM users WHERE email = $1', [
      input.email,
    ]);
    if (existingUsers.length > 0) {
      throw new AppError(400, 'Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(input.password);

    // Generate OTP
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Create user
    const { rows: users } = await client.query(
      `INSERT INTO users (email, password_hash, role, status, otp_code, otp_expires_at)
       VALUES ($1, $2, $3, 'pending_verification', $4, $5)
       RETURNING id, email, role, status, email_verified, created_at`,
      [input.email, passwordHash, input.role, otp, otpExpiresAt]
    );
    const user = users[0];

    // Create role-specific profile
    if (input.role === 'student') {
      await client.query(
        `INSERT INTO student_profiles (user_id, first_name, last_name, phone, university, faculty, degree, graduation_year, gpa)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          user.id,
          input.firstName || '',
          input.lastName || '',
          input.phone || null,
          input.university || null,
          input.faculty || null,
          input.degree || null,
          input.graduationYear || null,
          input.gpa || null,
        ]
      );
    } else if (input.role === 'company') {
      await client.query(
        `INSERT INTO company_profiles (user_id, company_name, phone, industry, company_size, website_url)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          user.id,
          input.companyName || 'Unnamed Company',
          input.phone || null,
          input.industry || null,
          input.companySize || null,
          input.websiteUrl || null,
        ]
      );
    } else if (input.role === 'consultant') {
      await client.query(
        `INSERT INTO consultant_profiles (user_id, first_name, last_name, phone, specializations, qualifications, years_experience)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user.id,
          input.firstName || '',
          input.lastName || '',
          input.phone || null,
          input.specializations || null,
          input.qualifications || null,
          input.yearsExperience || null,
        ]
      );
    } else if (input.role === 'admin') {
      await client.query(
        `INSERT INTO admin_profiles (user_id, first_name, last_name, phone, department)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          user.id,
          input.firstName || 'Admin',
          input.lastName || '',
          input.phone || null,
          input.department || null,
        ]
      );
    }

    await client.query('COMMIT');

    // Send verification email
    try {
      const name = input.firstName || input.companyName || 'User';
      await sendMail({
        to: input.email,
        subject: 'Verify your NextStep account',
        html: emailVerificationTemplate(name, otp),
      });
    } catch (err) {
      console.error('[auth] Failed to send verification email:', err);
      // Don't fail registration if email fails
    }

    return {
      user,
      message: 'Registration successful. Please check your email for verification code.',
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────

export const login = async (input: LoginInput) => {
  const client = await pool.connect();
  try {
    // Get user
    const { rows: users } = await client.query(
      'SELECT id, email, password_hash, role, status, email_verified, login_attempts, locked_until FROM users WHERE email = $1',
      [input.email]
    );

    if (users.length === 0) {
      throw new AppError(401, 'Invalid email or password');
    }

    const user = users[0];

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      throw new AppError(
        403,
        'Account is temporarily locked due to too many failed login attempts'
      );
    }

    // Check if account is active
    if (user.status === 'locked') {
      throw new AppError(403, 'Account is locked. Please contact support.');
    }
    if (user.status === 'archived') {
      throw new AppError(403, 'Account is archived. Please contact support.');
    }

    // Verify password
    const isValidPassword = await comparePassword(input.password, user.password_hash);
    if (!isValidPassword) {
      // Increment login attempts
      const newAttempts = user.login_attempts + 1;
      const lockUntil =
        newAttempts >= MAX_LOGIN_ATTEMPTS
          ? new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000)
          : null;

      await client.query('UPDATE users SET login_attempts = $1, locked_until = $2 WHERE id = $3', [
        newAttempts,
        lockUntil,
        user.id,
      ]);

      if (lockUntil) {
        throw new AppError(
          403,
          `Account locked for ${LOCK_DURATION_MINUTES} minutes due to too many failed login attempts`
        );
      }

      throw new AppError(401, 'Invalid email or password');
    }

    // Reset login attempts and update last login
    await client.query(
      'UPDATE users SET login_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = $1',
      [user.id]
    );

    // Get user profile based on role
    let profile = null;
    if (user.role === 'student') {
      const { rows } = await client.query(
        'SELECT first_name, last_name, avatar_url FROM student_profiles WHERE user_id = $1',
        [user.id]
      );
      profile = rows[0];
    } else if (user.role === 'company') {
      const { rows } = await client.query(
        'SELECT company_name, logo_url, is_verified FROM company_profiles WHERE user_id = $1',
        [user.id]
      );
      profile = rows[0];
    } else if (user.role === 'consultant') {
      const { rows } = await client.query(
        'SELECT first_name, last_name, avatar_url FROM consultant_profiles WHERE user_id = $1',
        [user.id]
      );
      profile = rows[0];
    } else if (user.role === 'admin') {
      const { rows } = await client.query(
        'SELECT first_name, last_name, avatar_url FROM admin_profiles WHERE user_id = $1',
        [user.id]
      );
      profile = rows[0];
    }

    // Generate tokens
    const payload: JwtPayload = { userId: user.id, role: user.role, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store refresh token
    const refreshTokenId = generateRefreshTokenId();
    const refreshExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await client.query(
      'INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES ($1, $2, $3, $4)',
      [refreshTokenId, user.id, refreshToken, refreshExpiresAt]
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: user.email_verified,
        profile,
      },
      accessToken,
      refreshToken,
    };
  } finally {
    client.release();
  }
};

// ─── Logout ──────────────────────────────────────────────────────────────────

export const logout = async (refreshToken: string) => {
  await pool.query('UPDATE refresh_tokens SET revoked = TRUE WHERE token = $1', [refreshToken]);
  return { message: 'Logged out successfully' };
};

// ─── Refresh Token ───────────────────────────────────────────────────────────

export const refreshAccessToken = async (refreshToken: string) => {
  // Verify token signature
  let payload: JwtPayload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, 'Invalid refresh token');
  }

  // Check if token exists and is not revoked
  const { rows } = await pool.query(
    'SELECT id, expires_at, revoked FROM refresh_tokens WHERE token = $1',
    [refreshToken]
  );

  if (rows.length === 0 || rows[0].revoked) {
    throw new AppError(401, 'Invalid or revoked refresh token');
  }

  if (new Date(rows[0].expires_at) < new Date()) {
    throw new AppError(401, 'Refresh token expired');
  }

  // Generate new access token
  const accessToken = signAccessToken(payload);

  return { accessToken };
};

// ─── Verify Email ────────────────────────────────────────────────────────────

export const verifyEmail = async (input: VerifyEmailInput) => {
  const { rows: users } = await pool.query(
    'SELECT id, otp_code, otp_expires_at, email_verified FROM users WHERE email = $1',
    [input.email]
  );

  if (users.length === 0) {
    throw new AppError(404, 'User not found');
  }

  const user = users[0];

  if (user.email_verified) {
    throw new AppError(400, 'Email already verified');
  }

  if (!user.otp_code || !user.otp_expires_at) {
    throw new AppError(400, 'No OTP found. Please request a new one.');
  }

  if (new Date(user.otp_expires_at) < new Date()) {
    throw new AppError(400, 'OTP expired. Please request a new one.');
  }

  if (user.otp_code !== input.otp) {
    throw new AppError(400, 'Invalid OTP');
  }

  // Mark email as verified and clear OTP
  await pool.query(
    `UPDATE users
     SET email_verified = TRUE, status = 'active', otp_code = NULL, otp_expires_at = NULL
     WHERE id = $1`,
    [user.id]
  );

  return { message: 'Email verified successfully' };
};

// ─── Forgot Password ─────────────────────────────────────────────────────────

export const forgotPassword = async (input: ForgotPasswordInput) => {
  const { rows: users } = await pool.query('SELECT id, email FROM users WHERE email = $1', [
    input.email,
  ]);

  if (users.length === 0) {
    // Don't reveal if email exists
    return { message: 'If your email is registered, you will receive a password reset code.' };
  }

  const user = users[0];

  // Generate OTP
  const otp = generateOTP();
  const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await pool.query('UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE id = $3', [
    otp,
    otpExpiresAt,
    user.id,
  ]);

  // Send email
  try {
    await sendMail({
      to: user.email,
      subject: 'Reset your NextStep password',
      html: passwordResetTemplate('User', `${otp}`, '10 minutes'),
    });
  } catch (err) {
    console.error('[auth] Failed to send password reset email:', err);
    throw new AppError(500, 'Failed to send reset email. Please try again later.');
  }

  return { message: 'If your email is registered, you will receive a password reset code.' };
};

// ─── Reset Password ──────────────────────────────────────────────────────────

export const resetPassword = async (input: ResetPasswordInput) => {
  const { rows: users } = await pool.query(
    'SELECT id, otp_code, otp_expires_at FROM users WHERE email = $1',
    [input.email]
  );

  if (users.length === 0) {
    throw new AppError(404, 'User not found');
  }

  const user = users[0];

  if (!user.otp_code || !user.otp_expires_at) {
    throw new AppError(400, 'No reset code found. Please request a new one.');
  }

  if (new Date(user.otp_expires_at) < new Date()) {
    throw new AppError(400, 'Reset code expired. Please request a new one.');
  }

  if (user.otp_code !== input.otp) {
    throw new AppError(400, 'Invalid reset code');
  }

  // Hash new password
  const passwordHash = await hashPassword(input.newPassword);

  // Update password and clear OTP
  await pool.query(
    'UPDATE users SET password_hash = $1, otp_code = NULL, otp_expires_at = NULL WHERE id = $2',
    [passwordHash, user.id]
  );

  // Revoke all existing refresh tokens for security
  await pool.query('UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1', [user.id]);

  return { message: 'Password reset successfully. Please login with your new password.' };
};

// ─── Change Password ─────────────────────────────────────────────────────────

export const changePassword = async (userId: string, input: ChangePasswordInput) => {
  const { rows: users } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [
    userId,
  ]);

  if (users.length === 0) {
    throw new AppError(404, 'User not found');
  }

  const user = users[0];

  // Verify old password
  const isValidPassword = await comparePassword(input.oldPassword, user.password_hash);
  if (!isValidPassword) {
    throw new AppError(401, 'Current password is incorrect');
  }

  const isSamePassword = await comparePassword(input.newPassword, user.password_hash);
  if (isSamePassword) {
    throw new AppError(400, 'New password must be different from current password');
  }

  // Hash new password
  const passwordHash = await hashPassword(input.newPassword);

  // Update password
  await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);

  // Revoke all existing refresh tokens for security
  await pool.query('UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1', [userId]);

  return { message: 'Password changed successfully. Please login again with your new password.' };
};

// ─── Get Current User ────────────────────────────────────────────────────────

export const getCurrentUser = async (userId: string) => {
  const { rows: users } = await pool.query(
    'SELECT id, email, role, status, email_verified, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (users.length === 0) {
    throw new AppError(404, 'User not found');
  }

  const user = users[0];

  // Get user profile based on role
  let profile = null;
  if (user.role === 'student') {
    const { rows } = await pool.query('SELECT * FROM student_profiles WHERE user_id = $1', [
      user.id,
    ]);
    profile = rows[0];
  } else if (user.role === 'company') {
    const { rows } = await pool.query('SELECT * FROM company_profiles WHERE user_id = $1', [
      user.id,
    ]);
    profile = rows[0];
  } else if (user.role === 'consultant') {
    const { rows } = await pool.query('SELECT * FROM consultant_profiles WHERE user_id = $1', [
      user.id,
    ]);
    profile = rows[0];
  } else if (user.role === 'admin') {
    const { rows } = await pool.query('SELECT * FROM admin_profiles WHERE user_id = $1', [user.id]);
    profile = rows[0];
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    emailVerified: user.email_verified,
    createdAt: user.created_at,
    profile,
  };
};

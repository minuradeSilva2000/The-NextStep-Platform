import { z } from 'zod';

// Password validation: min 8 chars, at least 1 uppercase, 1 lowercase, 1 number, 1 special char
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// ─── Registration Schema ─────────────────────────────────────────────────────

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: passwordSchema,
  role: z.enum(['student', 'company', 'consultant', 'admin']),
  // Common fields
  firstName: z.string().min(2, 'First name must be at least 2 characters').optional(),
  lastName: z.string().min(2, 'Last name must be at least 2 characters').optional(),
  phone: z.string().optional(),
  // Student-specific fields
  university: z.string().optional(),
  faculty: z.string().optional(),
  degree: z.string().optional(),
  graduationYear: z.number().int().min(1900).max(2100).optional(),
  gpa: z.number().min(0).max(5).optional(),
  // Company-specific fields
  companyName: z.string().min(2, 'Company name must be at least 2 characters').optional(),
  industry: z.string().optional(),
  companySize: z.string().optional(),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  // Consultant-specific fields
  specializations: z.array(z.string()).optional(),
  qualifications: z.array(z.string()).optional(),
  yearsExperience: z.number().int().min(0).optional(),
  // Admin-specific fields
  department: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// ─── Login Schema ────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ─── Verify Email Schema ─────────────────────────────────────────────────────

export const verifyEmailSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

// ─── Forgot Password Schema ──────────────────────────────────────────────────

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ─── Reset Password Schema ───────────────────────────────────────────────────

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: passwordSchema,
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ─── Change Password Schema ──────────────────────────────────────────────────

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Old password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// ─── Refresh Token Schema ────────────────────────────────────────────────────

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

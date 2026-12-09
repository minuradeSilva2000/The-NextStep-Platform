import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import * as authService from './auth.service.js';
import type {
  RegisterInput,
  LoginInput,
  VerifyEmailInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from './auth.schema.js';

// ─── Register ────────────────────────────────────────────────────────────────

export const register = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: RegisterInput = req.body;
    const result = await authService.register(input);
    return sendCreated(res, result.user, result.message);
  } catch (err) {
    next(err);
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────

export const login = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: LoginInput = req.body;
    const result = await authService.login(input);

    // Set refresh token as httpOnly cookie
    res.cookie('refresh_token', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Role cookie for frontend middleware route protection.
    res.cookie('user_role', result.user.role, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return sendSuccess(
      res,
      {
        user: result.user,
        accessToken: result.accessToken,
      },
      'Login successful'
    );
  } catch (err) {
    next(err);
  }
};

// ─── Logout ──────────────────────────────────────────────────────────────────

export const logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refresh_token || req.body.refreshToken;

    if (refreshToken) {
      await authService.logout(refreshToken);
    }

    // Clear the refresh token cookie
    res.clearCookie('refresh_token');
    res.clearCookie('user_role');

    return sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

// ─── Refresh Token ───────────────────────────────────────────────────────────

export const refreshToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies.refresh_token || req.body.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'No refresh token provided' });
    }

    const result = await authService.refreshAccessToken(refreshToken);
    return sendSuccess(res, { accessToken: result.accessToken }, 'Token refreshed successfully');
  } catch (err) {
    next(err);
  }
};

// ─── Verify Email ────────────────────────────────────────────────────────────

export const verifyEmail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: VerifyEmailInput = req.body;
    const result = await authService.verifyEmail(input);
    return sendSuccess(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

// ─── Forgot Password ─────────────────────────────────────────────────────────

export const forgotPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: ForgotPasswordInput = req.body;
    const result = await authService.forgotPassword(input);
    return sendSuccess(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

// ─── Reset Password ──────────────────────────────────────────────────────────

export const resetPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: ResetPasswordInput = req.body;
    const result = await authService.resetPassword(input);
    return sendSuccess(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

// ─── Change Password ─────────────────────────────────────────────────────────

export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: ChangePasswordInput = req.body;
    const userId = req.user!.userId;
    const result = await authService.changePassword(userId, input);
    return sendSuccess(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

// ─── Get Current User ────────────────────────────────────────────────────────

export const getCurrentUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const user = await authService.getCurrentUser(userId);
    return sendSuccess(res, user, 'User retrieved successfully');
  } catch (err) {
    next(err);
  }
};

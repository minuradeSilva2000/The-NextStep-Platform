import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import * as authController from './auth.controller.js';
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from './auth.schema.js';

const router = Router();

// ─── Public Routes ───────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Register a new user account
 */
router.post('/register', validateMiddleware(registerSchema), authController.register);

/**
 * POST /api/auth/login
 * Login with email and password
 */
router.post('/login', validateMiddleware(loginSchema), authController.login);

/**
 * POST /api/auth/verify-email
 * Verify email address with OTP code
 */
router.post('/verify-email', validateMiddleware(verifyEmailSchema), authController.verifyEmail);

/**
 * POST /api/auth/forgot-password
 * Request password reset OTP
 */
router.post(
  '/forgot-password',
  validateMiddleware(forgotPasswordSchema),
  authController.forgotPassword
);

/**
 * POST /api/auth/reset-password
 * Reset password with OTP code
 */
router.post(
  '/reset-password',
  validateMiddleware(resetPasswordSchema),
  authController.resetPassword
);

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', authController.refreshToken);

// ─── Protected Routes ────────────────────────────────────────────────────────

/**
 * POST /api/auth/logout
 * Logout and revoke refresh token
 */
router.post('/logout', authMiddleware, authController.logout);

/**
 * POST /api/auth/change-password
 * Change password for authenticated user
 */
router.post(
  '/change-password',
  authMiddleware,
  validateMiddleware(changePasswordSchema),
  authController.changePassword
);

/**
 * GET /api/auth/me
 * Get current authenticated user profile
 */
router.get('/me', authMiddleware, authController.getCurrentUser);

export default router;

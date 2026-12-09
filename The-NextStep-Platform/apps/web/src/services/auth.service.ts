import api from '@/lib/axios';
import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  VerifyEmailRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  AuthUser,
} from '@/types/auth.types';

// ─── Register ────────────────────────────────────────────────────────────────

export const register = async (data: RegisterRequest): Promise<RegisterResponse> => {
  const response = await api.post<{ success: boolean; data: AuthUser; message: string }>(
    '/auth/register',
    data
  );
  return { user: response.data.data, message: response.data.message };
};

// ─── Login ───────────────────────────────────────────────────────────────────

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<{ success: boolean; data: LoginResponse; message: string }>(
    '/auth/login',
    data
  );
  return response.data.data;
};

// ─── Logout ──────────────────────────────────────────────────────────────────

export const logout = async (): Promise<void> => {
  await api.post('/auth/logout');
};

// ─── Verify Email ────────────────────────────────────────────────────────────

export const verifyEmail = async (data: VerifyEmailRequest): Promise<{ message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>(
    '/auth/verify-email',
    data
  );
  return { message: response.data.message };
};

// ─── Forgot Password ─────────────────────────────────────────────────────────

export const forgotPassword = async (data: ForgotPasswordRequest): Promise<{ message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>(
    '/auth/forgot-password',
    data
  );
  return { message: response.data.message };
};

// ─── Reset Password ──────────────────────────────────────────────────────────

export const resetPassword = async (data: ResetPasswordRequest): Promise<{ message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>(
    '/auth/reset-password',
    data
  );
  return { message: response.data.message };
};

// ─── Change Password ─────────────────────────────────────────────────────────

export const changePassword = async (data: ChangePasswordRequest): Promise<{ message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>(
    '/auth/change-password',
    data
  );
  return { message: response.data.message };
};

// ─── Get Current User ────────────────────────────────────────────────────────

export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<{ success: boolean; data: AuthUser; message: string }>('/auth/me');
  return response.data.data;
};

// ─── Refresh Token ───────────────────────────────────────────────────────────

export const refreshToken = async (): Promise<{ accessToken: string }> => {
  const response = await api.post<{ success: boolean; data: { accessToken: string } }>(
    '/auth/refresh'
  );
  return response.data.data;
};

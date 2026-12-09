export type UserRole = 'student' | 'company' | 'consultant' | 'admin';
export type UserStatus = 'active' | 'inactive' | 'locked' | 'archived' | 'pending_verification';

// User profile types based on role
export interface StudentProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone?: string;
  gender?: string;
  dateOfBirth?: string;
  avatarUrl?: string;
  bio?: string;
  address?: string;
  city?: string;
  country?: string;
  university?: string;
  faculty?: string;
  degree?: string;
  graduationYear?: number;
  gpa?: number;
  skills?: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
}

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  logoUrl?: string;
  websiteUrl?: string;
  industry?: string;
  companySize?: string;
  foundedYear?: number;
  description?: string;
  address?: string;
  city?: string;
  country?: string;
  phone?: string;
  registrationNumber?: string;
  isVerified: boolean;
  verifiedAt?: string;
}

export interface ConsultantProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  bio?: string;
  specializations?: string[];
  qualifications?: string[];
  yearsExperience?: number;
  hourlyRate?: number;
  isAvailable: boolean;
  avgRating: number;
  totalSessions: number;
  linkedinUrl?: string;
}

export interface AdminProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  department?: string;
  phone?: string;
  avatarUrl?: string;
}

// Auth user (returned from /auth/me and login)
export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  createdAt: string;
  profile?: StudentProfile | CompanyProfile | ConsultantProfile | AdminProfile;
}

// ─── Request/Response Types ──────────────────────────────────────────────────

export interface RegisterRequest {
  email: string;
  password: string;
  role: UserRole;
  // Common fields
  firstName?: string;
  lastName?: string;
  phone?: string;
  // Student-specific fields
  university?: string;
  faculty?: string;
  degree?: string;
  graduationYear?: number;
  gpa?: number;
  // Company-specific fields
  companyName?: string;
  industry?: string;
  companySize?: string;
  websiteUrl?: string;
  // Consultant-specific fields
  specializations?: string[];
  qualifications?: string[];
  yearsExperience?: number;
  // Admin-specific fields
  department?: string;
}

export interface RegisterResponse {
  user: AuthUser;
  message: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
}

export interface VerifyEmailRequest {
  email: string;
  otp: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

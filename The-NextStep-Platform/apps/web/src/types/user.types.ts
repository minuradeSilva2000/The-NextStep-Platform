import type { PaginatedResponse } from './api.types';

export type UserRole = 'student' | 'company' | 'consultant' | 'admin';
export type UserStatus = 'active' | 'inactive' | 'locked' | 'archived' | 'pending_verification';

export interface StudentProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  date_of_birth?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  university?: string | null;
  faculty?: string | null;
  degree?: string | null;
  graduation_year?: number | null;
  gpa?: number | null;
  skills?: string[] | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  portfolio_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CompanyProfile {
  id: string;
  user_id: string;
  company_name: string;
  logo_url?: string | null;
  website_url?: string | null;
  industry?: string | null;
  company_size?: string | null;
  founded_year?: number | null;
  description?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  phone?: string | null;
  registration_number?: string | null;
  is_verified: boolean;
  verified_at?: string | null;
  verified_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConsultantProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  specializations?: string[] | null;
  qualifications?: string[] | null;
  years_experience?: number | null;
  hourly_rate?: number | null;
  is_available: boolean;
  avg_rating: number;
  total_sessions: number;
  linkedin_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  department?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserSummary {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  last_login_at?: string | null;
  created_at: string;
  display_name: string;
  avatar_url?: string | null;
  campus?: string | null;
  is_verified?: boolean | null;
}

export interface UserDetail {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  last_login_at?: string | null;
  created_at: string;
  updated_at: string;
  display_name: string;
  avatar_url?: string | null;
  campus?: string | null;
  is_verified?: boolean | null;
}

export type UsersListResponse = PaginatedResponse<UserSummary>;

export interface UsersFilter {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export type PendingCompaniesResponse = PaginatedResponse<
  CompanyProfile & { email: string; status: UserStatus }
>;

export type UpdateStudentProfileInput = Partial<
  Pick<
    StudentProfile,
    | 'first_name'
    | 'last_name'
    | 'phone'
    | 'gender'
    | 'date_of_birth'
    | 'avatar_url'
    | 'bio'
    | 'address'
    | 'city'
    | 'country'
    | 'university'
    | 'faculty'
    | 'degree'
    | 'graduation_year'
    | 'gpa'
    | 'skills'
    | 'linkedin_url'
    | 'github_url'
    | 'portfolio_url'
  >
>;

export type UpdateCompanyProfileInput = Partial<
  Pick<
    CompanyProfile,
    | 'company_name'
    | 'logo_url'
    | 'website_url'
    | 'industry'
    | 'company_size'
    | 'founded_year'
    | 'description'
    | 'address'
    | 'city'
    | 'country'
    | 'phone'
    | 'registration_number'
  >
>;

export type UpdateConsultantProfileInput = Partial<
  Pick<
    ConsultantProfile,
    | 'first_name'
    | 'last_name'
    | 'phone'
    | 'avatar_url'
    | 'bio'
    | 'specializations'
    | 'qualifications'
    | 'years_experience'
    | 'hourly_rate'
    | 'is_available'
    | 'linkedin_url'
  >
>;

export type UpdateAdminProfileInput = Partial<
  Pick<AdminProfile, 'first_name' | 'last_name' | 'department' | 'phone' | 'avatar_url' | 'bio'>
>;

export interface DeleteOwnProfileResponse {
  id: string;
  status: 'archived';
  archivedAt: string;
}

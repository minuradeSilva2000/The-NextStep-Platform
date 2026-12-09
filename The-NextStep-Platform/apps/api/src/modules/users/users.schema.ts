import { z } from 'zod';

const optionalUrl = z.string().url('Must be a valid URL').optional().or(z.literal(''));

export const updateStudentProfileSchema = z.object({
  first_name: z.string().min(1).max(100).optional(),
  last_name: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  date_of_birth: z.string().date().optional(),
  avatar_url: optionalUrl,
  bio: z.string().max(2000).optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  university: z.string().max(200).optional(),
  faculty: z.string().max(200).optional(),
  degree: z.string().max(100).optional(),
  graduation_year: z.number().int().min(1900).max(2100).optional(),
  gpa: z.number().min(0).max(5).optional(),
  skills: z.array(z.string().max(100)).optional(),
  linkedin_url: optionalUrl,
  github_url: optionalUrl,
  portfolio_url: optionalUrl,
});

export const updateCompanyProfileSchema = z.object({
  company_name: z.string().min(1).max(200).optional(),
  logo_url: optionalUrl,
  website_url: optionalUrl,
  industry: z.string().max(100).optional(),
  company_size: z.string().max(50).optional(),
  founded_year: z.number().int().min(1700).max(2100).optional(),
  description: z.string().max(4000).optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  registration_number: z.string().max(100).optional(),
});

export const updateConsultantProfileSchema = z.object({
  first_name: z.string().min(1).max(100).optional(),
  last_name: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional(),
  avatar_url: optionalUrl,
  bio: z.string().max(2000).optional(),
  specializations: z.array(z.string().max(120)).optional(),
  qualifications: z.array(z.string().max(200)).optional(),
  years_experience: z.number().int().min(0).max(80).optional(),
  hourly_rate: z.number().min(0).max(10000000).optional(),
  is_available: z.boolean().optional(),
  linkedin_url: optionalUrl,
});

export const updateAdminProfileSchema = z.object({
  first_name: z.string().min(1).max(100).optional(),
  last_name: z.string().min(1).max(100).optional(),
  department: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  avatar_url: optionalUrl,
  bio: z.string().max(2000).optional(),
});

export const listUsersQuerySchema = z.object({
  role: z.enum(['student', 'company', 'consultant', 'admin']).optional(),
  status: z.enum(['active', 'inactive', 'locked', 'archived', 'pending_verification']).optional(),
  search: z.string().min(1).max(200).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const lockUserSchema = z.object({
  reason: z.string().max(500).optional(),
});

export const rejectCompanySchema = z.object({
  reason: z.string().min(3).max(500),
});

export const deleteOwnProfileSchema = z.object({
  confirmText: z.literal('DELETE'),
});

export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;
export type UpdateCompanyProfileInput = z.infer<typeof updateCompanyProfileSchema>;
export type UpdateConsultantProfileInput = z.infer<typeof updateConsultantProfileSchema>;
export type UpdateAdminProfileInput = z.infer<typeof updateAdminProfileSchema>;
export type ListUsersQueryInput = z.infer<typeof listUsersQuerySchema>;
export type LockUserInput = z.infer<typeof lockUserSchema>;
export type RejectCompanyInput = z.infer<typeof rejectCompanySchema>;
export type DeleteOwnProfileInput = z.infer<typeof deleteOwnProfileSchema>;

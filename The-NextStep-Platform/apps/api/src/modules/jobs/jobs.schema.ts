import { z } from 'zod';

// Job creation schema (company)
export const createJobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  job_type: z.enum(['full-time', 'part-time', 'internship', 'remote', 'contract']).optional(),
  location: z.string().max(200).optional(),
  salary_min: z.number().positive().optional(),
  salary_max: z.number().positive().optional(),
  currency: z.string().max(10).default('USD'),
  experience_level: z.enum(['entry', 'mid', 'senior']).optional(),
  skills_required: z.array(z.string()).optional(),
  application_deadline: z.string().optional(), // ISO date string
  positions_available: z.number().int().positive().default(1),
  has_quiz: z.boolean().default(false),
  has_mock_exam: z.boolean().default(false),
  category_ids: z.array(z.string().uuid()).optional(),
  poster_url: z.string().url().optional(),
  status: z.enum(['draft', 'pending_approval']).default('pending_approval'),
});

// Job update schema (company can only edit draft/rejected jobs)
export const updateJobSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).optional(),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  job_type: z.enum(['full-time', 'part-time', 'internship', 'remote', 'contract']).optional(),
  location: z.string().max(200).optional(),
  salary_min: z.number().positive().optional(),
  salary_max: z.number().positive().optional(),
  currency: z.string().max(10).optional(),
  experience_level: z.enum(['entry', 'mid', 'senior']).optional(),
  skills_required: z.array(z.string()).optional(),
  application_deadline: z.string().optional(),
  positions_available: z.number().int().positive().optional(),
  has_quiz: z.boolean().optional(),
  has_mock_exam: z.boolean().optional(),
  category_ids: z.array(z.string().uuid()).optional(),
  poster_url: z.string().url().optional(),
});

// Admin approval/rejection schemas
export const rejectJobSchema = z.object({
  rejection_reason: z.string().min(10, 'Rejection reason must be at least 10 characters'),
});

// Filter/search schema for job listing
export const jobFiltersSchema = z.object({
  search: z.string().optional(),
  job_type: z.string().optional(),
  location: z.string().optional(),
  experience_level: z.string().optional(),
  salary_min: z.string().optional(),
  salary_max: z.string().optional(),
  category_id: z.string().uuid().optional(),
  skills: z.string().optional(), // comma-separated
  page: z.string().optional(),
  limit: z.string().optional(),
  status: z.string().optional(), // for company/admin views
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type RejectJobInput = z.infer<typeof rejectJobSchema>;
export type JobFilters = z.infer<typeof jobFiltersSchema>;

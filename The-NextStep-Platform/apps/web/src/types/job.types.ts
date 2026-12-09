// Job types and interfaces

export type JobStatus = 'draft' | 'pending_approval' | 'active' | 'closed' | 'rejected';
export type JobType = 'full-time' | 'part-time' | 'internship' | 'remote' | 'contract';
export type ExperienceLevel = 'entry' | 'mid' | 'senior';

export interface JobCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface Job {
  id: string;
  company_id: string;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  job_type?: JobType;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  currency: string;
  experience_level?: ExperienceLevel;
  skills_required?: string[];
  application_deadline?: string;
  positions_available: number;
  status: JobStatus;
  has_quiz: boolean;
  has_mock_exam: boolean;
  poster_url?: string;
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  views_count: number;
  created_at: string;
  updated_at: string;

  // Joined fields
  company_name?: string;
  logo_url?: string;
  website?: string;
  is_verified?: boolean;
  categories?: JobCategory[];
  applications_count?: number;
}

export interface CreateJobInput {
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  job_type?: JobType;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  experience_level?: ExperienceLevel;
  skills_required?: string[];
  application_deadline?: string;
  positions_available?: number;
  has_quiz?: boolean;
  has_mock_exam?: boolean;
  category_ids?: string[];
  poster_url?: string;
  status?: 'draft' | 'pending_approval';
}

export interface UpdateJobInput {
  title?: string;
  description?: string;
  requirements?: string;
  responsibilities?: string;
  job_type?: JobType;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  experience_level?: ExperienceLevel;
  skills_required?: string[];
  application_deadline?: string;
  positions_available?: number;
  has_quiz?: boolean;
  has_mock_exam?: boolean;
  category_ids?: string[];
  poster_url?: string;
}

export interface JobFilters {
  search?: string;
  job_type?: JobType;
  location?: string;
  experience_level?: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  category_id?: string;
  skills?: string[];
  page?: number;
  limit?: number;
  status?: JobStatus;
}

export interface JobsResponse {
  data: Job[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Application types and interfaces

export type ApplicationStatus =
  | 'submitted'
  | 'quiz_pending'
  | 'quiz_completed'
  | 'shortlisted'
  | 'interview'
  | 'hired'
  | 'rejected';

export interface Application {
  id: string;
  job_id: string;
  student_id: string;
  cv_id?: string;
  cover_letter?: string;
  status: ApplicationStatus;
  quiz_score?: number;
  exam_score?: number;
  exam_rank?: number;
  notes?: string;
  applied_at: string;
  updated_at: string;

  // Joined fields
  job_title?: string;
  company_name?: string;
  company_logo?: string;
  cv_url?: string;
  student_name?: string;
  student_email?: string;
  student_avatar?: string;
  created_at?: string;
  location?: string;
}

export interface ApplicationStatusHistory {
  id: string;
  application_id: string;
  old_status?: ApplicationStatus;
  new_status: ApplicationStatus;
  changed_by?: string;
  notes?: string;
  created_at: string;
}

export interface ApplicationWithHistory extends Application {
  status_history: ApplicationStatusHistory[];
}

export interface CreateApplicationInput {
  job_id: string;
  cv_id?: string;
  cover_letter?: string;
}

export interface UpdateApplicationStatusInput {
  status: ApplicationStatus;
  notes?: string;
}

export interface ApplicationsResponse {
  data: Application[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

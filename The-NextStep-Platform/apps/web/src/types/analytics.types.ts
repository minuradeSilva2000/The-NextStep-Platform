export interface AdminAnalytics {
  kpis: {
    total_users: number;
    users_by_role: {
      student: number;
      company: number;
      consultant: number;
      admin: number;
    };
    total_jobs: number;
    active_jobs: number;
    pending_jobs: number;
    total_applications: number;
    hired_applications: number;
    total_revenue: number;
    total_complaints: number;
    unresolved_complaints: number;
  };
  recent_activity: Array<{
    action: string;
    entity: string | null;
    created_at: string;
  }>;
}

export interface CompanyAnalytics {
  kpis: {
    total_jobs: number;
    total_job_views: number;
    total_applications: number;
    total_hires: number;
    hire_rate: number;
  };
  application_funnel: Array<{ status: string; count: number }>;
  recent_applications: Array<{
    id: string;
    status: string;
    applied_at: string;
    job_id: string;
    job_title: string;
    candidate_name: string;
  }>;
  top_jobs: Array<{
    id: string;
    title: string;
    status: string;
    views_count: number;
    applications_count: number;
  }>;
}

export interface StudentAnalytics {
  kpis: {
    total_applications: number;
    avg_quiz_score: number;
    upcoming_appointments: number;
    appointment_history_count: number;
  };
  application_status_summary: Array<{ status: string; count: number }>;
  recent_applications: Array<{
    id: string;
    status: string;
    applied_at: string;
    job_id: string;
    job_title: string;
    company_name: string;
  }>;
  recommended_jobs: Array<{
    id: string;
    title: string;
    location: string | null;
    job_type: string | null;
    created_at: string;
    company_name: string;
    skill_match_count: number;
  }>;
}

export interface ConsultantAnalytics {
  kpis: {
    avg_rating: number;
    total_sessions: number;
    total_appointments: number;
    completed_appointments: number;
    cancelled_appointments: number;
    estimated_earnings: number;
  };
  upcoming_appointments: Array<{
    id: string;
    scheduled_date: string;
    start_time: string;
    end_time: string;
    type: string;
    status: string;
  }>;
}

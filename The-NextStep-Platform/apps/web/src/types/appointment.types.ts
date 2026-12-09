export type AppointmentType = 'career_guidance' | 'cv_review' | 'interview_prep';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export interface ConsultantDirectoryItem {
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
  upcoming_appointments?: number;
  created_at: string;
  updated_at: string;
}

export interface ConsultantAvailabilitySlot {
  start_time: string;
  end_time: string;
  available: boolean;
  reason?: string | null;
}

export interface ConsultantAvailabilityDay {
  date: string;
  day_of_week: number;
  blocked: boolean;
  slots: ConsultantAvailabilitySlot[];
}

export interface ConsultantAvailabilityResponse {
  consultant: ConsultantDirectoryItem;
  start_date: string;
  end_date: string;
  slots: ConsultantAvailabilityDay[];
}

export interface ConsultantAvailabilityRow {
  id: string;
  consultant_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration: number;
  is_active: boolean;
  created_at: string;
}

export interface ConsultantFeedbackItem {
  id: string;
  rating: number;
  comment?: string | null;
  is_anonymous: boolean;
  created_at: string;
  scheduled_date: string;
  type: AppointmentType;
  first_name: string;
  last_name: string;
  avatar_url?: string | null;
}

export interface ConsultantDetail extends ConsultantDirectoryItem {
  email: string;
  availability: ConsultantAvailabilityRow[];
  feedback: ConsultantFeedbackItem[];
}

export interface AppointmentRecord {
  id: string;
  student_id: string;
  consultant_id: string;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  type: AppointmentType;
  notes?: string | null;
  meeting_link?: string | null;
  status: AppointmentStatus;
  cancelled_by?: string | null;
  cancel_reason?: string | null;
  created_at: string;
  updated_at: string;
  consultant_first_name?: string;
  consultant_last_name?: string;
  consultant_avatar_url?: string | null;
  consultant_hourly_rate?: number | null;
  consultant_specializations?: string[] | null;
  student_first_name?: string;
  student_last_name?: string;
  student_avatar_url?: string | null;
  student_university?: string | null;
  feedback_rating?: number | null;
  feedback_comment?: string | null;
  feedback_created_at?: string | null;
}

export interface BookAppointmentInput {
  consultant_id: string;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  type: AppointmentType;
  notes?: string;
}

export interface CancelAppointmentInput {
  reason: string;
}

export interface ConfirmAppointmentInput {
  meeting_link?: string;
}

export interface FeedbackInput {
  rating: number;
  comment?: string;
  is_anonymous?: boolean;
}

export interface ConsultantAvailabilitySlotInput {
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration: number;
  is_active: boolean;
}

export interface AvailabilitySettingsInput {
  slots: ConsultantAvailabilitySlotInput[];
}

export interface BlockedDateInput {
  blocked_date: string;
  reason?: string;
}

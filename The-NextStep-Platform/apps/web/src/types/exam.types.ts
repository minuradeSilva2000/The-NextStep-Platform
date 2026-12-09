// exam.types.ts
import type { QuestionType } from './quiz.types';
export type { QuestionType };

export interface ExamQuestion {
  id: string;
  exam_id: string;
  question_text: string;
  question_type: QuestionType;
  options?: { text: string; is_correct?: boolean }[];
  correct_answer?: string;
  marks: number;
  order_index: number;
  created_at?: string;
}

export interface Exam {
  id: string;
  job_id: string;
  title: string;
  description?: string;
  instructions?: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks?: number;
  shortlist_top_n?: number;
  shortlist_percentage?: number;
  anti_cheat_enabled: boolean;
  full_screen_required: boolean;
  tab_switch_limit: number;
  scheduled_at?: string;
  starts_at?: string;
  ends_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  job_title?: string;
  company_name?: string;
  logo_url?: string;
  questions?: ExamQuestion[];
}

export interface ExamAttempt {
  id: string;
  exam_id: string;
  student_id: string;
  application_id: string;
  started_at: string;
  submitted_at?: string;
  score?: number;
  rank?: number;
  is_shortlisted: boolean;
  tab_switches: number;
  is_disqualified: boolean;
  disqualify_reason?: string;
  answers?: any;
  created_at: string;
}

export interface ExamResult {
  id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  started_at: string;
  submitted_at: string;
  score: number;
  tab_switches: number;
  is_disqualified: boolean;
  is_shortlisted: boolean;
  rank: number;
}

export interface CreateExamInput {
  title: string;
  description?: string;
  instructions?: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks?: number;
  shortlist_top_n?: number;
  shortlist_percentage?: number;
  anti_cheat_enabled?: boolean;
  full_screen_required?: boolean;
  tab_switch_limit?: number;
}

export interface AddExamQuestionInput {
  question_text: string;
  question_type: QuestionType;
  options?: { text: string; is_correct: boolean }[];
  correct_answer?: string;
  marks: number;
  order_index: number;
}

export interface AddExamQuestionsInput {
  questions: AddExamQuestionInput[];
}

export interface ScheduleExamInput {
  scheduled_at?: string;
  starts_at: string;
  ends_at: string;
  is_active?: boolean;
}

export interface SubmitExamInput {
  answers: {
    question_id: string;
    answer: string | number;
  }[];
}

export interface LogViolationInput {
  type: 'tab_switch' | 'copy_paste' | 'focus_loss';
  details?: Record<string, any>;
}

export interface ShortlistCandidatesInput {
  criteria: 'top_n' | 'top_percentage';
  value: number;
}

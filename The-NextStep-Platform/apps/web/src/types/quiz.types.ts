// quiz.types.ts
export type QuestionType = 'mcq' | 'true_false' | 'short_answer';

export interface QuizOption {
  text: string;
  is_correct?: boolean;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question_text: string;
  question_type: QuestionType;
  options?: QuizOption[];
  correct_answer?: string;
  points: number;
  order_index: number;
}

export interface Quiz {
  id: string;
  job_id: string;
  title: string;
  description?: string;
  time_limit_minutes?: number;
  passing_score: number;
  max_attempts: number;
  is_active: boolean;
  job_title?: string;
  company_name?: string;
  logo_url?: string;
  questions?: QuizQuestion[];
  created_at: string;
  updated_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  application_id: string;
  started_at: string;
  submitted_at?: string;
  score?: number;
  total_points?: number;
  is_passed?: boolean;
  answers?: QuizAnswer[];
  attempt_number: number;
}

export interface QuizAnswer {
  question_id: string;
  answer: string | number;
  is_correct?: boolean;
  points?: number;
}

export interface CreateQuizInput {
  title: string;
  description?: string;
  time_limit_minutes?: number;
  passing_score?: number;
  max_attempts?: number;
  is_active?: boolean;
}

export interface AddQuestionInput {
  question_text: string;
  question_type: QuestionType;
  options?: QuizOption[];
  correct_answer?: string;
  points?: number;
  order_index: number;
}

export interface SubmitQuizInput {
  answers: Array<{
    question_id: string;
    answer: string | number;
  }>;
}

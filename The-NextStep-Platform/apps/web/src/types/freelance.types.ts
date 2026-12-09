export type FreelanceStatus = 'open' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
export type MilestoneStatus = 'pending' | 'in_progress' | 'submitted' | 'approved' | 'rejected';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
export type PaymentGateway = 'stripe' | 'payhere' | 'paypal';

export interface FreelanceProject {
  id: string;
  company_id: string;
  company_name?: string;
  title: string;
  description: string;
  skills_required: string[];
  budget_min?: number | null;
  budget_max?: number | null;
  currency: string;
  deadline?: string | null;
  status: FreelanceStatus;
  assigned_student_id?: string | null;
  agreed_amount?: number | null;
  assigned_first_name?: string | null;
  assigned_last_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface FreelanceBid {
  id: string;
  project_id: string;
  student_id: string;
  bid_amount: number;
  proposal: string;
  timeline_days?: number | null;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  first_name?: string;
  last_name?: string;
  student_email?: string;
}

export interface WorkAgreement {
  id: string;
  project_id: string;
  company_id: string;
  student_id: string;
  agreed_amount: number;
  currency: string;
  terms: string;
  company_signed: boolean;
  student_signed: boolean;
  company_signed_at?: string | null;
  student_signed_at?: string | null;
  agreement_hash?: string;
  created_at: string;
}

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  description?: string | null;
  amount: number;
  due_date?: string | null;
  status: MilestoneStatus;
  submission_notes?: string | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  order_index: number;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  milestone_id?: string | null;
  project_id: string;
  payer_id: string;
  payee_id: string;
  payer_email?: string;
  payee_email?: string;
  project_title?: string;
  milestone_title?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gateway?: PaymentGateway | null;
  gateway_txn_id?: string | null;
  initiated_at: string;
  completed_at?: string | null;
  notes?: string | null;
}

export interface CreateFreelanceProjectRequest {
  title: string;
  description: string;
  skillsRequired: string[];
  budgetMin?: number;
  budgetMax?: number;
  currency?: string;
  deadline?: string;
}

export type UpdateFreelanceProjectRequest = Partial<CreateFreelanceProjectRequest>;

export interface CreateFreelanceBidRequest {
  bidAmount: number;
  proposal: string;
  timelineDays?: number;
}

export interface CreateWorkAgreementRequest {
  terms?: string;
  agreedAmount?: number;
  currency?: string;
}

export interface CreateMilestoneRequest {
  title: string;
  description?: string;
  amount: number;
  dueDate?: string;
  orderIndex?: number;
}

export interface SubmitMilestoneRequest {
  submissionNotes: string;
}

export interface InitiatePaymentRequest {
  paymentId: string;
  gateway: PaymentGateway;
}

export interface InitiatePaymentResponse {
  payment: PaymentRecord;
  checkoutUrl: string;
  gatewayTxnId: string;
}

import type { PaginationMeta } from './api.types';

export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled';
export type CampaignReportFormat = 'json' | 'csv' | 'pdf';

export interface CampaignBankDetails {
  bank: string;
  account_name: string;
  account_no: string;
}

export interface CampaignItemInput {
  name: string;
  description?: string | null;
  unit_price: number;
  quantity?: number;
  image_url?: string | null;
  order_index?: number;
}

export interface CampaignItem extends CampaignItemInput {
  id: string;
  campaign_id: string;
  quantity: number;
  order_index: number;
}

export interface CampaignSummary {
  id: string;
  created_by: string;
  title: string;
  description: string;
  target_amount: number;
  collected_amount: number;
  deadline?: string | null;
  status: CampaignStatus;
  cover_image_url?: string | null;
  bank_details?: CampaignBankDetails | null;
  published_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  item_count: number;
  contribution_count: number;
  completed_contribution_amount: number;
  completion_percent: number;
  days_left: number | null;
}

export interface CampaignDetail extends CampaignSummary {
  items: CampaignItem[];
}

export interface CampaignContributionItem {
  item_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface CampaignContribution {
  id: string;
  campaign_id: string;
  contributor_id: string;
  amount: number;
  selected_items: CampaignContributionItem[];
  transaction_ref?: string | null;
  payment_status: 'pending' | 'completed' | 'failed';
  payment_proof_url?: string | null;
  notes?: string | null;
  contributed_at: string;
  verified_at?: string | null;
  verified_by?: string | null;
  contributor_name?: string;
  contributor_email?: string;
  campaign_title?: string;
  campaign_status?: CampaignStatus;
  campaign_deadline?: string | null;
  campaign_cover_image_url?: string | null;
}

export interface CampaignListResponse {
  data: CampaignSummary[];
  meta: PaginationMeta;
}

export interface CampaignContributionsResponse {
  data: CampaignContribution[];
}

export interface CampaignReportSummary {
  total_contributions: number;
  completed_contributions: number;
  pending_contributions: number;
  total_amount: number;
}

export interface CampaignReportResponse {
  campaign: CampaignDetail;
  contributions: CampaignContribution[];
  summary: CampaignReportSummary;
}

export interface CreateCampaignInput {
  title: string;
  description: string;
  target_amount: number;
  deadline?: string;
  status?: CampaignStatus;
  cover_image_url?: string;
  bank_details?: CampaignBankDetails | null;
  items?: CampaignItemInput[];
}

export interface UpdateCampaignInput extends Partial<CreateCampaignInput> {
  items?: CampaignItemInput[];
}

export interface CreateContributionInput {
  selected_items: Array<{ item_id: string; quantity: number }>;
  notes?: string;
  transaction_ref?: string;
  payment_proof_url?: string;
}

export interface CampaignFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: CampaignStatus;
}

import { z } from 'zod';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date');
const moneySchema = z.coerce.number().positive('Must be greater than 0');

export const campaignStatusSchema = z.enum(['draft', 'active', 'completed', 'cancelled']);

export const campaignFiltersSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(9),
  search: z.string().trim().optional(),
  status: campaignStatusSchema.optional(),
});

export const campaignBankDetailsSchema = z.object({
  bank: z.string().trim().min(2).max(120),
  account_name: z.string().trim().min(2).max(120),
  account_no: z.string().trim().min(4).max(64),
});

export const campaignItemInputSchema = z.object({
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1000).optional(),
  unit_price: moneySchema,
  quantity: z.coerce.number().int().min(1).optional().default(1),
  image_url: z.string().trim().url().optional().or(z.literal('')),
  order_index: z.coerce.number().int().min(0).optional().default(0),
});

export const createCampaignSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(5000),
  target_amount: moneySchema,
  deadline: dateSchema.optional(),
  status: campaignStatusSchema.optional().default('draft'),
  cover_image_url: z.string().trim().url().optional().or(z.literal('')),
  bank_details: campaignBankDetailsSchema.optional(),
  items: z.array(campaignItemInputSchema).optional(),
});

export const updateCampaignSchema = createCampaignSchema.partial().extend({
  items: z.array(campaignItemInputSchema).optional(),
});

export const addCampaignItemSchema = campaignItemInputSchema;

export const contributionItemSchema = z.object({
  item_id: z.string().uuid(),
  quantity: z.coerce.number().int().min(1),
});

export const createContributionSchema = z.object({
  selected_items: z.array(contributionItemSchema).min(1),
  notes: z.string().trim().max(2000).optional(),
  transaction_ref: z.string().trim().max(200).optional(),
  payment_proof_url: z.string().trim().url().optional().or(z.literal('')),
});

export const reportFormatSchema = z.enum(['json', 'csv', 'pdf']).optional().default('csv');

export type CampaignStatus = z.infer<typeof campaignStatusSchema>;
export type CampaignFilters = z.infer<typeof campaignFiltersSchema>;
export type CampaignBankDetailsInput = z.infer<typeof campaignBankDetailsSchema>;
export type CampaignItemInput = z.infer<typeof campaignItemInputSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type AddCampaignItemInput = z.infer<typeof addCampaignItemSchema>;
export type ContributionItemInput = z.infer<typeof contributionItemSchema>;
export type CreateContributionInput = z.infer<typeof createContributionSchema>;
export type CampaignReportFormat = z.infer<typeof reportFormatSchema>;

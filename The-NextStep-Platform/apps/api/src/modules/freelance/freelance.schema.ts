import { z } from 'zod';

export const listFreelanceProjectsQuerySchema = z.object({
  search: z.string().trim().optional(),
  skill: z.string().trim().optional(),
  minBudget: z.coerce.number().positive().optional(),
  maxBudget: z.coerce.number().positive().optional(),
});

export const createFreelanceProjectSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(20),
  skillsRequired: z.array(z.string().trim().min(1)).default([]),
  budgetMin: z.number().nonnegative().optional(),
  budgetMax: z.number().nonnegative().optional(),
  currency: z.string().trim().min(3).max(10).default('USD'),
  deadline: z.string().date().optional(),
});

export const updateFreelanceProjectSchema = createFreelanceProjectSchema.partial();

export const createFreelanceBidSchema = z.object({
  bidAmount: z.number().positive(),
  proposal: z.string().trim().min(20),
  timelineDays: z.number().int().positive().max(365).optional(),
});

export const createWorkAgreementSchema = z.object({
  terms: z.string().trim().min(20).optional(),
  agreedAmount: z.number().positive().optional(),
  currency: z.string().trim().min(3).max(10).optional(),
});

export const createMilestoneSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().optional(),
  amount: z.number().positive(),
  dueDate: z.string().date().optional(),
  orderIndex: z.number().int().positive().optional(),
});

export const submitMilestoneSchema = z.object({
  submissionNotes: z.string().trim().min(5),
});

export type ListFreelanceProjectsQuery = z.infer<typeof listFreelanceProjectsQuerySchema>;
export type CreateFreelanceProjectInput = z.infer<typeof createFreelanceProjectSchema>;
export type UpdateFreelanceProjectInput = z.infer<typeof updateFreelanceProjectSchema>;
export type CreateFreelanceBidInput = z.infer<typeof createFreelanceBidSchema>;
export type CreateWorkAgreementInput = z.infer<typeof createWorkAgreementSchema>;
export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type SubmitMilestoneInput = z.infer<typeof submitMilestoneSchema>;

import { z } from 'zod';

// Application submission schema
export const createApplicationSchema = z.object({
  job_id: z.string().uuid('Invalid job ID'),
  cv_id: z.string().uuid('Invalid CV ID').optional(),
  cover_letter: z.string().max(2000, 'Cover letter too long (max 2000 characters)').optional(),
});

// Update application status schema (company only)
export const updateApplicationStatusSchema = z.object({
  status: z.enum([
    'submitted',
    'quiz_pending',
    'quiz_completed',
    'shortlisted',
    'interview',
    'hired',
    'rejected',
  ]),
  notes: z.string().max(1000).optional(),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;

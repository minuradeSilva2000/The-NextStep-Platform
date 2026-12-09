import { z } from 'zod';

export const updateComplaintStatusSchema = z.object({
  status: z.enum(['open', 'assigned', 'in_progress', 'resolved', 'closed', 'escalated']),
  notes: z.string().trim().optional(),
});

export type UpdateComplaintStatusInput = z.infer<typeof updateComplaintStatusSchema>;

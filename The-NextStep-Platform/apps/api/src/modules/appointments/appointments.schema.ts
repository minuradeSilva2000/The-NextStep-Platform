import { z } from 'zod';

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Invalid time');
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date');

export const consultantDirectoryQuerySchema = z.object({
  search: z.string().trim().optional(),
  specialization: z.string().trim().optional(),
  available: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .transform((value) => value === 'true' || undefined),
});

export const consultantAvailabilityQuerySchema = z.object({
  start_date: dateSchema.optional(),
  end_date: dateSchema.optional(),
});

export const bookAppointmentSchema = z.object({
  consultant_id: z.string().uuid(),
  scheduled_date: dateSchema,
  start_time: timeSchema,
  end_time: timeSchema,
  type: z.enum(['career_guidance', 'cv_review', 'interview_prep']).default('career_guidance'),
  notes: z.string().trim().max(2000).optional(),
});

export const cancelAppointmentSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export const confirmAppointmentSchema = z.object({
  meeting_link: z.string().trim().url().optional(),
});

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
  is_anonymous: z.boolean().optional().default(false),
});

export const consultantAvailabilitySlotSchema = z.object({
  day_of_week: z.number().int().min(0).max(6),
  start_time: timeSchema,
  end_time: timeSchema,
  slot_duration: z.number().int().min(15).max(480).optional().default(60),
  is_active: z.boolean().optional().default(true),
});

export const consultantAvailabilitySchema = z.object({
  slots: z.array(consultantAvailabilitySlotSchema).min(1),
});

export const blockedDateSchema = z.object({
  blocked_date: dateSchema,
  reason: z.string().trim().max(500).optional(),
});

export type ConsultantDirectoryQuery = z.infer<typeof consultantDirectoryQuerySchema>;
export type ConsultantAvailabilityQuery = z.infer<typeof consultantAvailabilityQuerySchema>;
export type BookAppointmentInput = z.infer<typeof bookAppointmentSchema>;
export type CancelAppointmentInput = z.infer<typeof cancelAppointmentSchema>;
export type ConfirmAppointmentInput = z.infer<typeof confirmAppointmentSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;
export type ConsultantAvailabilitySlotInput = z.infer<typeof consultantAvailabilitySlotSchema>;
export type ConsultantAvailabilityInput = z.infer<typeof consultantAvailabilitySchema>;
export type BlockedDateInput = z.infer<typeof blockedDateSchema>;

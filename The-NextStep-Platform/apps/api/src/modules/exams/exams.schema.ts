// exams.schema.ts
import { z } from 'zod';

export const createExamSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  instructions: z.string().optional(),
  duration_minutes: z.number().int().positive('Duration must be positive'),
  total_marks: z.number().int().positive('Total marks must be positive'),
  passing_marks: z.number().int().nonnegative().optional(),
  shortlist_top_n: z.number().int().positive().optional(),
  shortlist_percentage: z.number().min(0).max(100).optional(),
  anti_cheat_enabled: z.boolean().default(true),
  full_screen_required: z.boolean().default(true),
  tab_switch_limit: z.number().int().nonnegative().default(3),
});

export const addExamQuestionsSchema = z.object({
  questions: z.array(
    z.object({
      question_text: z.string().min(1, 'Question text is required'),
      question_type: z.enum(['mcq', 'true_false', 'short_answer']),
      options: z
        .array(
          z.object({
            text: z.string(),
            is_correct: z.boolean(),
          })
        )
        .optional(),
      correct_answer: z.string().optional(),
      marks: z.number().int().positive().default(1),
      order_index: z.number().int().nonnegative(),
    })
  ),
});

export const scheduleExamSchema = z
  .object({
    scheduled_at: z.string().datetime().optional(),
    starts_at: z.string().datetime(),
    ends_at: z.string().datetime(),
    is_active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      const start = new Date(data.starts_at);
      const end = new Date(data.ends_at);
      return end > start;
    },
    {
      message: 'End time must be after start time',
    }
  );

export const submitExamSchema = z.object({
  answers: z.array(
    z.object({
      question_id: z.string().uuid(),
      answer: z.union([z.string(), z.number()]),
    })
  ),
});

export const logViolationSchema = z.object({
  type: z.enum(['tab_switch', 'copy_paste', 'focus_loss']),
  details: z.record(z.any()).optional(),
});

export const shortlistCandidatesSchema = z.object({
  criteria: z.enum(['top_n', 'top_percentage']),
  value: z.number().positive(),
});

export type CreateExamInput = z.infer<typeof createExamSchema>;
export type AddExamQuestionsInput = z.infer<typeof addExamQuestionsSchema>;
export type ScheduleExamInput = z.infer<typeof scheduleExamSchema>;
export type SubmitExamInput = z.infer<typeof submitExamSchema>;
export type LogViolationInput = z.infer<typeof logViolationSchema>;
export type ShortlistCandidatesInput = z.infer<typeof shortlistCandidatesSchema>;

// quiz.schema.ts
import { z } from 'zod';

export const createQuizSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  time_limit_minutes: z.number().int().positive().optional(),
  passing_score: z.number().min(0).max(100).default(60),
  max_attempts: z.number().int().positive().default(1),
  is_active: z.boolean().default(true),
});

export const addQuestionSchema = z
  .object({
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
    points: z.number().min(0).default(1),
    order_index: z.number().int().nonnegative(),
  })
  .refine(
    (data) => {
      if (data.question_type === 'mcq' || data.question_type === 'true_false') {
        return data.options && data.options.length > 0;
      }
      if (data.question_type === 'short_answer') {
        return !!data.correct_answer;
      }
      return true;
    },
    {
      message: 'Options required for MCQ/TF, correct_answer required for short_answer',
    }
  );

export const updateQuestionSchema = z.object({
  question_text: z.string().min(1).optional(),
  question_type: z.enum(['mcq', 'true_false', 'short_answer']).optional(),
  options: z
    .array(
      z.object({
        text: z.string(),
        is_correct: z.boolean(),
      })
    )
    .optional(),
  correct_answer: z.string().optional(),
  points: z.number().min(0).optional(),
  order_index: z.number().int().nonnegative().optional(),
});

export const submitQuizSchema = z.object({
  answers: z.array(
    z.object({
      question_id: z.string().uuid(),
      answer: z.union([z.string(), z.number()]),
    })
  ),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type AddQuestionInput = z.infer<typeof addQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;

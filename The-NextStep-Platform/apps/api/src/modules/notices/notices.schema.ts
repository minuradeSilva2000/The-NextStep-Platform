import { z } from 'zod';

const userRoleEnum = z.enum(['student', 'company', 'consultant', 'admin']);
const noticePriorityEnum = z.enum(['normal', 'important', 'urgent']);
const noticeStatusEnum = z.enum(['draft', 'scheduled', 'published', 'archived']);

const optionalUrl = z.string().url('Must be a valid URL').optional().or(z.literal(''));

export const createNoticeSchema = z
  .object({
    title: z.string().min(3).max(300),
    content: z.string().min(3),
    priority: noticePriorityEnum.default('normal'),
    status: noticeStatusEnum.optional(),
    target_roles: z.array(userRoleEnum).optional(),
    target_users: z.array(z.string().uuid()).optional(),
    scheduled_at: z.string().datetime().optional().nullable(),
    expires_at: z.string().datetime().optional().nullable(),
    attachment_url: optionalUrl,
  })
  .superRefine((data, ctx) => {
    if (data.status === 'scheduled' && !data.scheduled_at) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'scheduled_at is required when status is scheduled',
        path: ['scheduled_at'],
      });
    }
  });

export const updateNoticeSchema = z
  .object({
    title: z.string().min(3).max(300).optional(),
    content: z.string().min(3).optional(),
    priority: noticePriorityEnum.optional(),
    status: noticeStatusEnum.optional(),
    target_roles: z.array(userRoleEnum).optional(),
    target_users: z.array(z.string().uuid()).optional(),
    scheduled_at: z.string().datetime().optional().nullable(),
    expires_at: z.string().datetime().optional().nullable(),
    attachment_url: optionalUrl,
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  });

export const publishNoticeSchema = z.object({
  scheduled_at: z.string().datetime().optional().nullable(),
});

export const noticeListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  read_status: z.enum(['all', 'read', 'unread']).optional(),
  search: z.string().min(1).max(300).optional(),
  status: noticeStatusEnum.optional(),
});

export type CreateNoticeInput = z.infer<typeof createNoticeSchema>;
export type UpdateNoticeInput = z.infer<typeof updateNoticeSchema>;
export type PublishNoticeInput = z.infer<typeof publishNoticeSchema>;
export type NoticeListQueryInput = z.infer<typeof noticeListQuerySchema>;

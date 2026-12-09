import { z } from 'zod';

export const notificationListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(['all', 'read', 'unread']).optional(),
  type: z.string().trim().optional(),
});

export const createNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1),
  type: z.string().trim().min(1).max(50),
  entity: z.string().trim().max(100).optional(),
  entityId: z.string().uuid().optional(),
});

export type NotificationListQueryInput = z.infer<typeof notificationListQuerySchema>;
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;

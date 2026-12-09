import type { Response } from 'express';
import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type {
  CreateNotificationInput,
  NotificationListQueryInput,
} from './notifications.schema.js';

type SseClient = {
  response: Response;
};

const sseClients = new Map<string, Set<SseClient>>();

const pushSseEvent = (userId: string, event: string, payload: unknown) => {
  const clients = sseClients.get(userId);
  if (!clients || clients.size === 0) {
    return;
  }

  const serialized = JSON.stringify(payload);
  for (const client of clients) {
    client.response.write(`event: ${event}\n`);
    client.response.write(`data: ${serialized}\n\n`);
  }
};

export const registerSseClient = (userId: string, response: Response) => {
  const client: SseClient = { response };
  const existing = sseClients.get(userId);
  if (existing) {
    existing.add(client);
  } else {
    sseClients.set(userId, new Set([client]));
  }

  response.write('event: connected\n');
  response.write(`data: ${JSON.stringify({ connected: true })}\n\n`);

  return () => {
    const clients = sseClients.get(userId);
    if (!clients) {
      return;
    }
    clients.delete(client);
    if (clients.size === 0) {
      sseClients.delete(userId);
    }
  };
};

export const createNotification = async (input: CreateNotificationInput) => {
  const { rows } = await pool.query(
    `INSERT INTO notifications (user_id, title, message, type, entity, entity_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.userId,
      input.title,
      input.message,
      input.type,
      input.entity ?? null,
      input.entityId ?? null,
    ]
  );

  const notification = rows[0];
  pushSseEvent(input.userId, 'notification', notification);
  return notification;
};

export const createNotificationsBulk = async (inputs: CreateNotificationInput[]) => {
  if (inputs.length === 0) {
    return [] as unknown[];
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const notifications: unknown[] = [];

    for (const input of inputs) {
      const { rows } = await client.query(
        `INSERT INTO notifications (user_id, title, message, type, entity, entity_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          input.userId,
          input.title,
          input.message,
          input.type,
          input.entity ?? null,
          input.entityId ?? null,
        ]
      );
      notifications.push(rows[0]);
    }

    await client.query('COMMIT');

    for (const notification of notifications as Array<Record<string, unknown>>) {
      pushSseEvent(notification.user_id as string, 'notification', notification);
    }

    return notifications;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const listNotifications = async (userId: string, query: NotificationListQueryInput) => {
  const { page, limit, offset } = getPagination(query.page, query.limit);

  const conditions: string[] = ['user_id = $1'];
  const values: unknown[] = [userId];
  let p = 2;

  if (query.status === 'read') {
    conditions.push('is_read = TRUE');
  }
  if (query.status === 'unread') {
    conditions.push('is_read = FALSE');
  }
  if (query.type) {
    conditions.push(`type = $${p}`);
    values.push(query.type);
    p++;
  }

  const whereClause = conditions.join(' AND ');

  const { rows } = await pool.query(
    `SELECT *
     FROM notifications
     WHERE ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${p} OFFSET $${p + 1}`,
    [...values, limit, offset]
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM notifications
     WHERE ${whereClause}`,
    values
  );

  const { rows: unreadRows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM notifications
     WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );

  return {
    data: rows,
    meta: getPaginationMeta(countRows[0].count, page, limit),
    unread_count: unreadRows[0].count,
  };
};

export const markNotificationAsRead = async (userId: string, notificationId: string) => {
  const { rows } = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE, read_at = NOW()
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [notificationId, userId]
  );

  if (!rows[0]) {
    throw new Error('Notification not found');
  }

  pushSseEvent(userId, 'notification_read', { id: notificationId });
  return rows[0];
};

export const markAllNotificationsAsRead = async (userId: string) => {
  const { rowCount } = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE, read_at = NOW()
     WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );

  pushSseEvent(userId, 'notification_read_all', { count: rowCount ?? 0 });
  return { updated: rowCount ?? 0 };
};

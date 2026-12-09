import type { NextFunction, Response } from 'express';
import { verifyAccessToken } from '../../config/jwt.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { notificationListQuerySchema } from './notifications.schema.js';
import * as notificationsService from './notifications.service.js';

const ensureAuth = (req: AuthRequest) => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }
  return req.user;
};

export const listNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const query = notificationListQuerySchema.parse(req.query);
    const result = await notificationsService.listNotifications(user.userId, query);
    return sendSuccess(res, result, 'Notifications retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const markNotificationAsRead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = ensureAuth(req);
    const notification = await notificationsService.markNotificationAsRead(
      user.userId,
      String(req.params.id)
    );
    return sendSuccess(res, notification, 'Notification marked as read');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const result = await notificationsService.markAllNotificationsAsRead(user.userId);
    return sendSuccess(res, result, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

export const streamNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let userId = req.user?.userId;

    if (!userId) {
      const token = typeof req.query.token === 'string' ? req.query.token : undefined;
      if (!token) {
        throw new AppError(401, 'Unauthorized');
      }
      const payload = verifyAccessToken(token);
      userId = payload.userId;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const unregister = notificationsService.registerSseClient(userId, res);

    const heartbeat = setInterval(() => {
      res.write('event: ping\n');
      res.write(`data: ${JSON.stringify({ now: Date.now() })}\n\n`);
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      unregister();
      res.end();
    });
  } catch (error) {
    next(error);
  }
};

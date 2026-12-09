import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  noticeListQuerySchema,
  type CreateNoticeInput,
  type PublishNoticeInput,
  type UpdateNoticeInput,
} from './notices.schema.js';
import * as noticesService from './notices.service.js';

const ensureAuth = (req: AuthRequest) => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }
  return req.user;
};

export const getNotices = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const query = noticeListQuerySchema.parse(req.query);
    const result = await noticesService.getNoticesForUser(user.userId, user.role, query);
    const unread_count = await noticesService.getUnreadNoticeCount(user.userId, user.role);
    return sendSuccess(res, { ...result, unread_count }, 'Notices retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const createNotice = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const notice = await noticesService.createNotice(user.userId, req.body as CreateNoticeInput);
    return sendSuccess(res, notice, 'Notice created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateNotice = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const notice = await noticesService.updateNotice(
      String(req.params.id),
      req.body as UpdateNoticeInput
    );
    return sendSuccess(res, notice, 'Notice updated successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const deleteNotice = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await noticesService.deleteNotice(String(req.params.id));
    return sendSuccess(res, result, 'Notice deleted successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const publishNotice = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const notice = await noticesService.publishNotice(
      String(req.params.id),
      req.body as PublishNoticeInput
    );
    return sendSuccess(res, notice, 'Notice publish settings updated successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const markNoticeAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const read = await noticesService.markNoticeAsRead(
      String(req.params.id),
      user.userId,
      user.role
    );
    return sendSuccess(res, read, 'Notice marked as read');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const getAdminNotices = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const query = noticeListQuerySchema.parse(req.query);
    const result = await noticesService.getAdminNotices(query);
    return sendSuccess(res, result, 'Admin notices retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getNoticeById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const notice = await noticesService.getNoticeByIdForAdmin(String(req.params.id));
    return sendSuccess(res, notice, 'Notice retrieved successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const getNoticeAnalytics = async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analytics = await noticesService.getNoticeAnalytics();
    return sendSuccess(res, analytics, 'Notice analytics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

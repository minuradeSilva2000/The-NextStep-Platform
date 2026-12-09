import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as analyticsService from './analytics.service.js';

const ensureAuth = (req: AuthRequest) => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }
  return req.user;
};

export const getAdminAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    ensureAuth(req);
    const data = await analyticsService.getAdminAnalytics();
    return sendSuccess(res, data, 'Admin analytics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getCompanyAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const data = await analyticsService.getCompanyAnalytics(user.userId);
    return sendSuccess(res, data, 'Company analytics retrieved successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const getStudentAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const data = await analyticsService.getStudentAnalytics(user.userId);
    return sendSuccess(res, data, 'Student analytics retrieved successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

export const getConsultantAnalytics = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = ensureAuth(req);
    const data = await analyticsService.getConsultantAnalytics(user.userId);
    return sendSuccess(res, data, 'Consultant analytics retrieved successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

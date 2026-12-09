import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import type { UpdateComplaintStatusInput } from './complaints.schema.js';
import * as complaintsService from './complaints.service.js';

export const updateComplaintStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError(401, 'Unauthorized');
    }

    const complaint = await complaintsService.updateComplaintStatus(
      String(req.params.id),
      req.user.userId,
      req.body as UpdateComplaintStatusInput
    );

    return sendSuccess(res, complaint, 'Complaint status updated successfully');
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      return next(new AppError(404, (error as Error).message));
    }
    next(error);
  }
};

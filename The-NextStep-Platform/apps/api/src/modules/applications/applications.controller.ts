import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import * as applicationsService from './applications.service.js';
import type {
  CreateApplicationInput,
  UpdateApplicationStatusInput,
} from './applications.schema.js';

const getSingleParam = (value: string | string[] | undefined, name: string): string => {
  if (!value) {
    throw new AppError(400, `${name} is required`);
  }
  return Array.isArray(value) ? value[0] : value;
};

// POST /api/jobs/:id/apply - Submit application (student)
export const applyToJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const input: CreateApplicationInput = {
      job_id: getSingleParam(req.params.id, 'job id'),
      ...req.body,
    };

    const application = await applicationsService.createApplication(req.user.userId, input);

    return sendCreated(res, application, 'Application submitted successfully');
  } catch (err) {
    if (
      (err as Error).message.includes('not found') ||
      (err as Error).message.includes('already applied')
    ) {
      return next(new AppError(400, (err as Error).message));
    }
    if (
      (err as Error).message.includes('not accepting') ||
      (err as Error).message.includes('deadline')
    ) {
      return next(new AppError(403, (err as Error).message));
    }
    next(err);
  }
};

// GET /api/applications - Get student's own applications
export const getMyApplications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const { page, limit } = req.query;

    const result = await applicationsService.getStudentApplications(
      req.user.userId,
      page ? parseInt(page as string) : undefined,
      limit ? parseInt(limit as string) : undefined
    );

    return sendSuccess(res, result, 'Applications retrieved successfully');
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id - Get application detail with history
export const getApplicationDetail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const applicationId = getSingleParam(req.params.id, 'application id');
    const application = await applicationsService.getApplicationWithHistory(
      applicationId,
      req.user.userId,
      req.user.role
    );

    return sendSuccess(res, application, 'Application retrieved successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found') || (err as Error).message.includes('denied')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

// GET /api/jobs/:id/applications - Get applicants for a job (company)
export const getJobApplicants = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const { status, page, limit } = req.query;

    const jobId = getSingleParam(req.params.id, 'job id');
    const result = await applicationsService.getJobApplicants(
      jobId,
      req.user.userId,
      status as string,
      page ? parseInt(page as string) : undefined,
      limit ? parseInt(limit as string) : undefined
    );

    return sendSuccess(res, result, 'Applicants retrieved successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found') || (err as Error).message.includes('denied')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

// PATCH /api/applications/:id/status - Update application status (company)
export const updateApplicationStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const input = req.body as UpdateApplicationStatusInput;

    const applicationId = getSingleParam(req.params.id, 'application id');
    const application = await applicationsService.updateApplicationStatus(
      applicationId,
      req.user.userId,
      input
    );

    return sendSuccess(res, application, 'Application status updated successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found') || (err as Error).message.includes('denied')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

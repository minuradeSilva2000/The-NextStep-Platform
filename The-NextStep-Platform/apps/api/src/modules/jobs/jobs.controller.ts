import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import * as jobsService from './jobs.service.js';
import type { CreateJobInput, UpdateJobInput, RejectJobInput } from './jobs.schema.js';

const getSingleParam = (value: string | string[] | undefined, name: string): string => {
  if (!value) {
    throw new AppError(400, `${name} is required`);
  }
  return Array.isArray(value) ? value[0] : value;
};

// GET /api/jobs - Public job listing
export const listJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      search,
      job_type,
      location,
      experience_level,
      salary_min,
      salary_max,
      category_id,
      skills,
      page,
      limit,
    } = req.query;

    const result = await jobsService.listActiveJobs({
      search: search as string,
      job_type: job_type as string,
      location: location as string,
      experience_level: experience_level as string,
      salary_min: salary_min ? parseFloat(salary_min as string) : undefined,
      salary_max: salary_max ? parseFloat(salary_max as string) : undefined,
      category_id: category_id as string,
      skills: skills ? (skills as string).split(',') : undefined,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });

    return sendSuccess(res, result, 'Jobs retrieved successfully');
  } catch (err) {
    next(err);
  }
};

// GET /api/jobs/:id - Get job detail
export const getJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const jobId = getSingleParam(req.params.id, 'job id');
    const job = await jobsService.getJobById(jobId);

    if (!job) {
      return next(new AppError(404, 'Job not found'));
    }

    return sendSuccess(res, job, 'Job retrieved successfully');
  } catch (err) {
    next(err);
  }
};

// POST /api/jobs - Create job (company)
export const createJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const input = req.body as CreateJobInput;
    const job = await jobsService.createJob(req.user.userId, input);

    return sendCreated(res, job, 'Job created successfully');
  } catch (err) {
    next(err);
  }
};

// PUT /api/jobs/:id - Update job (company)
export const updateJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const input = req.body as UpdateJobInput;
    const jobId = getSingleParam(req.params.id, 'job id');
    const job = await jobsService.updateJob(jobId, req.user.userId, input);

    return sendSuccess(res, job, 'Job updated successfully');
  } catch (err) {
    if (
      (err as Error).message.includes('not found') ||
      (err as Error).message.includes('access denied')
    ) {
      return next(new AppError(404, (err as Error).message));
    }
    if ((err as Error).message.includes('Can only edit')) {
      return next(new AppError(403, (err as Error).message));
    }
    next(err);
  }
};

// PATCH /api/jobs/:id/close - Close job (company)
export const closeJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const jobId = getSingleParam(req.params.id, 'job id');
    const job = await jobsService.closeJob(jobId, req.user.userId);

    return sendSuccess(res, job, 'Job closed successfully');
  } catch (err) {
    if (
      (err as Error).message.includes('not found') ||
      (err as Error).message.includes('access denied')
    ) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

// GET /api/company/jobs - Get company's own jobs
export const getCompanyJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const { status, page, limit } = req.query;

    const result = await jobsService.getCompanyJobs(
      req.user.userId,
      status as string,
      page ? parseInt(page as string) : undefined,
      limit ? parseInt(limit as string) : undefined
    );

    return sendSuccess(res, result, 'Company jobs retrieved successfully');
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/jobs/pending - Get pending jobs for approval
export const getPendingJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = req.query;

    const result = await jobsService.getPendingJobs(
      page ? parseInt(page as string) : undefined,
      limit ? parseInt(limit as string) : undefined
    );

    return sendSuccess(res, result, 'Pending jobs retrieved successfully');
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/jobs/:id/approve - Approve job
export const approveJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const jobId = getSingleParam(req.params.id, 'job id');
    const job = await jobsService.approveJob(jobId, req.user.userId);

    return sendSuccess(res, job, 'Job approved successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

// PATCH /api/admin/jobs/:id/reject - Reject job
export const rejectJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const { rejection_reason } = req.body as RejectJobInput;

    if (!rejection_reason) {
      return next(new AppError(400, 'Rejection reason is required'));
    }

    const jobId = getSingleParam(req.params.id, 'job id');
    const job = await jobsService.rejectJob(jobId, req.user.userId, rejection_reason);

    return sendSuccess(res, job, 'Job rejected successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

// GET /api/admin/jobs - Get all jobs (admin)
export const getAllJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { search, status, page, limit } = req.query;

    const result = await jobsService.getAllJobsAdmin({
      search: search as string,
      status: status as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });

    return sendSuccess(res, result, 'All jobs retrieved successfully');
  } catch (err) {
    next(err);
  }
};

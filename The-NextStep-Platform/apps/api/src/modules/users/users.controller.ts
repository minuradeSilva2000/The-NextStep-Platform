import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as usersService from './users.service.js';
import type {
  UpdateStudentProfileInput,
  UpdateCompanyProfileInput,
  UpdateConsultantProfileInput,
  UpdateAdminProfileInput,
  ListUsersQueryInput,
  LockUserInput,
  RejectCompanyInput,
  DeleteOwnProfileInput,
} from './users.schema.js';

const ensureAuth = (req: AuthRequest) => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }
  return req.user;
};

export const getStudentProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.getStudentProfile(user.userId);
    if (!profile) return next(new AppError(404, 'Student profile not found'));
    return sendSuccess(res, profile, 'Student profile retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const updateStudentProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.updateStudentProfile(
      user.userId,
      req.body as UpdateStudentProfileInput
    );
    return sendSuccess(res, profile, 'Student profile updated successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const getCompanyProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.getCompanyProfile(user.userId);
    if (!profile) return next(new AppError(404, 'Company profile not found'));
    return sendSuccess(res, profile, 'Company profile retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const updateCompanyProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.updateCompanyProfile(
      user.userId,
      req.body as UpdateCompanyProfileInput
    );
    return sendSuccess(res, profile, 'Company profile updated successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const getConsultantProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.getConsultantProfile(user.userId);
    if (!profile) return next(new AppError(404, 'Consultant profile not found'));
    return sendSuccess(res, profile, 'Consultant profile retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const updateConsultantProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.updateConsultantProfile(
      user.userId,
      req.body as UpdateConsultantProfileInput
    );
    return sendSuccess(res, profile, 'Consultant profile updated successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const getAdminProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.getAdminProfile(user.userId);
    if (!profile) return next(new AppError(404, 'Admin profile not found'));
    return sendSuccess(res, profile, 'Admin profile retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const updateAdminProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const profile = await usersService.updateAdminProfile(
      user.userId,
      req.body as UpdateAdminProfileInput
    );
    return sendSuccess(res, profile, 'Admin profile updated successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const getAdminProfileWithDetails = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = ensureAuth(req);
    const result = await usersService.getAdminProfileWithDetails(user.userId);
    if (!result) return next(new AppError(404, 'Admin profile not found'));
    return sendSuccess(res, result, 'Admin profile details retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const getAdminStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await usersService.getAdminStats();
    return sendSuccess(res, stats, 'Admin statistics retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const getAdminList = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const result = await usersService.getAdminList(page, limit);
    return sendSuccess(res, result, 'Admin list retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const uploadAvatar = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    ensureAuth(req);
    if (!req.file) {
      return next(new AppError(400, 'Avatar file is required'));
    }

    const url = usersService.buildUploadedFileUrl(req.file.filename);
    return sendSuccess(res, { url, filename: req.file.filename }, 'Avatar uploaded successfully');
  } catch (err) {
    next(err);
  }
};

export const deleteOwnProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureAuth(req);
    const body = req.body as DeleteOwnProfileInput;
    const result = await usersService.deleteOwnProfile(user.userId, body.confirmText);
    return sendSuccess(res, result, 'Profile deleted successfully');
  } catch (err) {
    if ((err as Error).message.includes('already archived')) {
      return next(new AppError(409, (err as Error).message));
    }
    next(err);
  }
};

export const listUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await usersService.listUsers(req.query as unknown as ListUsersQueryInput);
    return sendSuccess(res, result, 'Users retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const getUserDetail = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = String(req.params.id);
    const result = await usersService.getUserDetail(userId);
    if (!result) {
      return next(new AppError(404, 'User not found'));
    }
    return sendSuccess(res, result, 'User detail retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const activateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actor = ensureAuth(req);
    const userId = String(req.params.id);
    const result = await usersService.activateUser(userId, actor.userId);
    return sendSuccess(res, result, 'User activated successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const lockUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actor = ensureAuth(req);
    const body = req.body as LockUserInput;
    const userId = String(req.params.id);
    const result = await usersService.lockUser(userId, actor.userId, body.reason);
    return sendSuccess(res, result, 'User locked successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const archiveUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actor = ensureAuth(req);
    const userId = String(req.params.id);
    const result = await usersService.archiveUser(userId, actor.userId);
    return sendSuccess(res, result, 'User archived successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const exportUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    ensureAuth(req);
    const csv = await usersService.exportUsersCsv();

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="users-export.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
};

export const getPendingCompanies = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
    const result = await usersService.getPendingCompanies(page, limit);
    return sendSuccess(res, result, 'Pending companies retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const verifyCompany = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actor = ensureAuth(req);
    const companyProfileId = String(req.params.id);
    const result = await usersService.verifyCompany(companyProfileId, actor.userId);
    return sendSuccess(res, result, 'Company verified successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

export const rejectCompany = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actor = ensureAuth(req);
    const body = req.body as RejectCompanyInput;
    const companyProfileId = String(req.params.id);
    const result = await usersService.rejectCompany(companyProfileId, actor.userId, body.reason);
    return sendSuccess(res, result, 'Company rejected successfully');
  } catch (err) {
    if ((err as Error).message.includes('not found')) {
      return next(new AppError(404, (err as Error).message));
    }
    next(err);
  }
};

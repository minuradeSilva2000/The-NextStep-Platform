import { NextFunction, Response } from 'express';
import { AuthRequest } from '../../middlewares/auth.js';
import { sendCreated, sendSuccess } from '../../utils/response.js';
import { AppError } from '../../middlewares/errorHandler.js';
import * as freelanceService from './freelance.service.js';
import type {
  ListFreelanceProjectsQuery,
  CreateFreelanceProjectInput,
  UpdateFreelanceProjectInput,
  CreateFreelanceBidInput,
  CreateWorkAgreementInput,
  CreateMilestoneInput,
  SubmitMilestoneInput,
} from './freelance.schema.js';

const getParam = (value: string | string[] | undefined, name: string): string => {
  if (!value) {
    throw new AppError(400, `Missing route param: ${name}`);
  }
  return Array.isArray(value) ? value[0] : value;
};

export const listProjects = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const query = req.query as unknown as ListFreelanceProjectsQuery;
    const projects = await freelanceService.listOpenProjects(query);
    return sendSuccess(res, projects, 'Freelance projects retrieved');
  } catch (error) {
    next(error);
  }
};

export const listOwnProjects = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const projects = await freelanceService.listOwnProjects(userId);
    return sendSuccess(res, projects, 'Company freelance projects retrieved');
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const project = await freelanceService.getProjectById(getParam(req.params.id, 'id'));
    return sendSuccess(res, project, 'Freelance project retrieved');
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: CreateFreelanceProjectInput = req.body;
    const project = await freelanceService.createProject(userId, input);
    return sendCreated(res, project, 'Freelance project created');
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: UpdateFreelanceProjectInput = req.body;
    const project = await freelanceService.updateProject(
      userId,
      getParam(req.params.id, 'id'),
      input
    );
    return sendSuccess(res, project, 'Freelance project updated');
  } catch (error) {
    next(error);
  }
};

export const createBid = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: CreateFreelanceBidInput = req.body;
    const bid = await freelanceService.createBid(userId, getParam(req.params.id, 'id'), input);
    return sendCreated(res, bid, 'Bid submitted successfully');
  } catch (error) {
    next(error);
  }
};

export const listBids = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const bids = await freelanceService.listBidsByProject(userId, getParam(req.params.id, 'id'));
    return sendSuccess(res, bids, 'Project bids retrieved');
  } catch (error) {
    next(error);
  }
};

export const acceptBid = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const result = await freelanceService.acceptBid(
      userId,
      getParam(req.params.id, 'id'),
      getParam(req.params.bidId, 'bidId')
    );
    return sendSuccess(res, result, 'Bid accepted successfully');
  } catch (error) {
    next(error);
  }
};

export const rejectBid = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const bid = await freelanceService.rejectBid(
      userId,
      getParam(req.params.id, 'id'),
      getParam(req.params.bidId, 'bidId')
    );
    return sendSuccess(res, bid, 'Bid rejected successfully');
  } catch (error) {
    next(error);
  }
};

export const createAgreement = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: CreateWorkAgreementInput = req.body;
    const agreement = await freelanceService.createAgreement(
      userId,
      getParam(req.params.id, 'id'),
      input
    );
    return sendCreated(res, agreement, 'Work agreement created');
  } catch (error) {
    next(error);
  }
};

export const getAgreement = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const agreement = await freelanceService.getAgreementByProject(getParam(req.params.id, 'id'));
    return sendSuccess(res, agreement, 'Work agreement retrieved');
  } catch (error) {
    next(error);
  }
};

export const signAgreement = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const agreement = await freelanceService.signAgreement(userId, getParam(req.params.id, 'id'));
    return sendSuccess(res, agreement, 'Agreement signed successfully');
  } catch (error) {
    next(error);
  }
};

export const listMilestones = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const milestones = await freelanceService.listMilestones(getParam(req.params.id, 'id'));
    return sendSuccess(res, milestones, 'Milestones retrieved');
  } catch (error) {
    next(error);
  }
};

export const createMilestone = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: CreateMilestoneInput = req.body;
    const milestone = await freelanceService.createMilestone(
      userId,
      getParam(req.params.id, 'id'),
      input
    );
    return sendCreated(res, milestone, 'Milestone created');
  } catch (error) {
    next(error);
  }
};

export const submitMilestone = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: SubmitMilestoneInput = req.body;
    const milestone = await freelanceService.submitMilestone(
      userId,
      getParam(req.params.id, 'id'),
      input
    );
    return sendSuccess(res, milestone, 'Milestone submitted');
  } catch (error) {
    next(error);
  }
};

export const approveMilestone = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const result = await freelanceService.approveMilestone(userId, getParam(req.params.id, 'id'));
    return sendSuccess(res, result, 'Milestone approved and payment triggered');
  } catch (error) {
    next(error);
  }
};

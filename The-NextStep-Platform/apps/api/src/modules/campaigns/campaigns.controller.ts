import type { NextFunction, Response } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import {
  addCampaignItemSchema,
  campaignFiltersSchema,
  createCampaignSchema,
  createContributionSchema,
  reportFormatSchema,
  updateCampaignSchema,
} from './campaigns.schema.js';
import * as campaignsService from './campaigns.service.js';

const ensureUser = (req: AuthRequest) => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized');
  }
  return req.user;
};

export const listPublicCampaigns = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filters = campaignFiltersSchema.parse(req.query);
    const campaigns = await campaignsService.listPublicCampaigns(filters);
    return sendSuccess(res, campaigns, 'Campaigns retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const listAdminCampaigns = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filters = campaignFiltersSchema.parse(req.query);
    const campaigns = await campaignsService.listAdminCampaigns(filters);
    return sendSuccess(res, campaigns, 'Campaigns retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await campaignsService.getCampaign(String(req.params.id));
    if (!campaign) {
      return next(new AppError(404, 'Campaign not found'));
    }
    return sendSuccess(res, campaign, 'Campaign retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getAdminCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await campaignsService.getAdminCampaign(String(req.params.id));
    if (!campaign) {
      return next(new AppError(404, 'Campaign not found'));
    }
    return sendSuccess(res, campaign, 'Campaign retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const payload = createCampaignSchema.parse(req.body);
    const campaign = await campaignsService.createCampaign(user.userId, payload);
    return sendSuccess(res, campaign, 'Campaign created successfully');
  } catch (error) {
    next(error);
  }
};

export const updateCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const payload = updateCampaignSchema.parse(req.body);
    const campaign = await campaignsService.updateCampaign(
      user.userId,
      String(req.params.id),
      payload
    );
    return sendSuccess(res, campaign, 'Campaign updated successfully');
  } catch (error) {
    next(error);
  }
};

export const publishCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const campaign = await campaignsService.publishCampaign(user.userId, String(req.params.id));
    return sendSuccess(res, campaign, 'Campaign published successfully');
  } catch (error) {
    next(error);
  }
};

export const addCampaignItem = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const payload = addCampaignItemSchema.parse(req.body);
    const item = await campaignsService.addCampaignItem(
      user.userId,
      String(req.params.id),
      payload
    );
    return sendSuccess(res, item, 'Campaign item added successfully');
  } catch (error) {
    next(error);
  }
};

export const contributeToCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const payload = createContributionSchema.parse(req.body);
    const contribution = await campaignsService.contributeToCampaign(
      user.userId,
      String(req.params.id),
      payload
    );
    return sendSuccess(res, contribution, 'Contribution submitted successfully');
  } catch (error) {
    if (
      (error as Error).message.includes('not found') ||
      (error as Error).message.includes('closed')
    ) {
      return next(new AppError(400, (error as Error).message));
    }
    next(error);
  }
};

export const listCampaignContributions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const contributions = await campaignsService.listCampaignContributions(String(req.params.id));
    return sendSuccess(res, contributions, 'Contributions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const listMyContributions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const contributions = await campaignsService.listUserContributions(user.userId);
    return sendSuccess(res, contributions, 'My contributions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const verifyContribution = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = ensureUser(req);
    const contribution = await campaignsService.verifyContribution(
      user.userId,
      String(req.params.id)
    );
    return sendSuccess(res, contribution, 'Contribution verified successfully');
  } catch (error) {
    next(error);
  }
};

export const getCampaignReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const format = reportFormatSchema.parse(req.query.format);
    const report = await campaignsService.getCampaignReport(String(req.params.id), format);

    if (format === 'json') {
      return sendSuccess(res, report, 'Campaign report retrieved successfully');
    }

    const fileReport = report as { filename: string; contentType: string; buffer: Buffer };
    res.setHeader('Content-Disposition', `attachment; filename="${fileReport.filename}"`);
    res.setHeader('Content-Type', fileReport.contentType);
    return res.send(fileReport.buffer);
  } catch (error) {
    next(error);
  }
};

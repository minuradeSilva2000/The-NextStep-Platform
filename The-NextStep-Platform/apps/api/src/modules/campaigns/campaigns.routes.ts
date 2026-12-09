import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import {
  addCampaignItemSchema,
  createCampaignSchema,
  createContributionSchema,
  updateCampaignSchema,
} from './campaigns.schema.js';
import * as campaignsController from './campaigns.controller.js';

const router = Router();

router.get('/campaigns', campaignsController.listPublicCampaigns);
router.get('/campaigns/my-contributions', authMiddleware, campaignsController.listMyContributions);
router.get(
  '/campaigns/:id/report',
  authMiddleware,
  rbacMiddleware('admin'),
  campaignsController.getCampaignReport
);
router.get('/campaigns/:id', campaignsController.getCampaign);

router.post(
  '/campaigns',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(createCampaignSchema),
  campaignsController.createCampaign
);
router.put(
  '/campaigns/:id',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(updateCampaignSchema),
  campaignsController.updateCampaign
);
router.patch(
  '/campaigns/:id/publish',
  authMiddleware,
  rbacMiddleware('admin'),
  campaignsController.publishCampaign
);
router.post(
  '/campaigns/:id/items',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(addCampaignItemSchema),
  campaignsController.addCampaignItem
);
router.post(
  '/campaigns/:id/contribute',
  authMiddleware,
  validateMiddleware(createContributionSchema),
  campaignsController.contributeToCampaign
);
router.patch(
  '/contributions/:id/verify',
  authMiddleware,
  rbacMiddleware('admin'),
  campaignsController.verifyContribution
);

router.get(
  '/admin/campaigns',
  authMiddleware,
  rbacMiddleware('admin'),
  campaignsController.listAdminCampaigns
);
router.get(
  '/admin/campaigns/:id/contributions',
  authMiddleware,
  rbacMiddleware('admin'),
  campaignsController.listCampaignContributions
);
router.get(
  '/admin/campaigns/:id',
  authMiddleware,
  rbacMiddleware('admin'),
  campaignsController.getAdminCampaign
);

export default router;

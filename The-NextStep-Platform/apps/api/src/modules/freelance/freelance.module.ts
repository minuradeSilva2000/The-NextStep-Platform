import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import * as freelanceController from './freelance.controller.js';
import {
  createFreelanceProjectSchema,
  updateFreelanceProjectSchema,
  createFreelanceBidSchema,
  createWorkAgreementSchema,
  createMilestoneSchema,
  submitMilestoneSchema,
} from './freelance.schema.js';

const router = Router();

router.get('/freelance', freelanceController.listProjects);
router.get('/freelance/:id', freelanceController.getProject);

router.get(
  '/freelance/company/mine',
  authMiddleware,
  rbacMiddleware('company'),
  freelanceController.listOwnProjects
);
router.post(
  '/freelance',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createFreelanceProjectSchema),
  freelanceController.createProject
);
router.put(
  '/freelance/:id',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(updateFreelanceProjectSchema),
  freelanceController.updateProject
);

router.post(
  '/freelance/:id/bid',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(createFreelanceBidSchema),
  freelanceController.createBid
);
router.get(
  '/freelance/:id/bids',
  authMiddleware,
  rbacMiddleware('company'),
  freelanceController.listBids
);
router.patch(
  '/freelance/:id/bids/:bidId/accept',
  authMiddleware,
  rbacMiddleware('company'),
  freelanceController.acceptBid
);
router.patch(
  '/freelance/:id/bids/:bidId/reject',
  authMiddleware,
  rbacMiddleware('company'),
  freelanceController.rejectBid
);

router.post(
  '/freelance/:id/agreement',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createWorkAgreementSchema),
  freelanceController.createAgreement
);
router.get('/freelance/:id/agreement', authMiddleware, freelanceController.getAgreement);
router.patch('/freelance/:id/agreement/sign', authMiddleware, freelanceController.signAgreement);

router.get('/freelance/:id/milestones', authMiddleware, freelanceController.listMilestones);
router.post(
  '/freelance/:id/milestones',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createMilestoneSchema),
  freelanceController.createMilestone
);
router.patch(
  '/milestones/:id/submit',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(submitMilestoneSchema),
  freelanceController.submitMilestone
);
router.patch(
  '/milestones/:id/approve',
  authMiddleware,
  rbacMiddleware('company'),
  freelanceController.approveMilestone
);

export default router;

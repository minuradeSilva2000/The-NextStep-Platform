import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import * as analyticsController from './analytics.controller.js';

const router = Router();

router.get(
  '/admin/analytics',
  authMiddleware,
  rbacMiddleware('admin'),
  analyticsController.getAdminAnalytics
);
router.get(
  '/company/analytics',
  authMiddleware,
  rbacMiddleware('company'),
  analyticsController.getCompanyAnalytics
);
router.get(
  '/student/analytics',
  authMiddleware,
  rbacMiddleware('student'),
  analyticsController.getStudentAnalytics
);
router.get(
  '/consultant/analytics',
  authMiddleware,
  rbacMiddleware('consultant'),
  analyticsController.getConsultantAnalytics
);

export default router;

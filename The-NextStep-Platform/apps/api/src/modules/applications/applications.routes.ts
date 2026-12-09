import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { createApplicationSchema, updateApplicationStatusSchema } from './applications.schema.js';
import * as applicationsController from './applications.controller.js';

const router = Router();

// ============================================================
// STUDENT ROUTES
// ============================================================

// POST /api/jobs/:id/apply - Submit application (student only)
router.post(
  '/jobs/:id/apply',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(createApplicationSchema),
  applicationsController.applyToJob
);

// GET /api/applications - Get student's own applications
router.get(
  '/applications',
  authMiddleware,
  rbacMiddleware('student'),
  applicationsController.getMyApplications
);

// GET /api/applications/:id - Get application detail with history (student/company)
router.get(
  '/applications/:id',
  authMiddleware,
  rbacMiddleware('student', 'company'),
  applicationsController.getApplicationDetail
);

// ============================================================
// COMPANY ROUTES
// ============================================================

// GET /api/jobs/:id/applications - Get applicants for a job (company only)
router.get(
  '/jobs/:id/applications',
  authMiddleware,
  rbacMiddleware('company'),
  applicationsController.getJobApplicants
);

// PATCH /api/applications/:id/status - Update application status (company only)
router.patch(
  '/applications/:id/status',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(updateApplicationStatusSchema),
  applicationsController.updateApplicationStatus
);

export default router;

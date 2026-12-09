import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { upload } from '../../middlewares/upload.js';
import { createJobSchema, updateJobSchema, rejectJobSchema } from './jobs.schema.js';
import * as jobsController from './jobs.controller.js';
import * as uploadController from './upload.controller.js';

const router = Router();

// ============================================================
// PUBLIC ROUTES
// ============================================================

// GET /api/jobs - List active jobs (public)
router.get('/', jobsController.listJobs);

// GET /api/jobs/:id - Get job detail (public, increments view count)
router.get('/:id', jobsController.getJob);

// ============================================================
// UPLOAD ROUTES
// ============================================================

// POST /api/jobs/upload/poster - Upload job poster image (company only)
router.post(
  '/upload/poster',
  authMiddleware,
  rbacMiddleware('company'),
  upload.single('poster'),
  uploadController.uploadJobPoster
);

// ============================================================
// COMPANY ROUTES
// ============================================================

// POST /api/jobs - Create new job (company only)
router.post(
  '/',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createJobSchema),
  jobsController.createJob
);

// PUT /api/jobs/:id - Update job (company only, draft/rejected status)
router.put(
  '/:id',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(updateJobSchema),
  jobsController.updateJob
);

// PATCH /api/jobs/:id/close - Close job (company only)
router.patch('/:id/close', authMiddleware, rbacMiddleware('company'), jobsController.closeJob);

// ============================================================
// COMPANY-SPECIFIC ROUTES
// ============================================================

// GET /api/jobs/company/list - Get company's own jobs
router.get(
  '/company/list',
  authMiddleware,
  rbacMiddleware('company'),
  jobsController.getCompanyJobs
);

// ============================================================
// ADMIN ROUTES
// ============================================================

// GET /api/jobs/admin/pending - Get jobs pending approval
router.get(
  '/admin/pending',
  authMiddleware,
  rbacMiddleware('admin'),
  jobsController.getPendingJobs
);

// GET /api/jobs/admin/all - Get all jobs with filters
router.get('/admin/all', authMiddleware, rbacMiddleware('admin'), jobsController.getAllJobs);

// PATCH /api/jobs/admin/:id/approve - Approve job
router.patch(
  '/admin/:id/approve',
  authMiddleware,
  rbacMiddleware('admin'),
  jobsController.approveJob
);

// PATCH /api/jobs/admin/:id/reject - Reject job
router.patch(
  '/admin/:id/reject',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(rejectJobSchema),
  jobsController.rejectJob
);

export default router;

import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { updateComplaintStatusSchema } from './complaints.schema.js';
import * as complaintsController from './complaints.controller.js';

const router = Router();

router.patch(
  '/admin/complaints/:id/status',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(updateComplaintStatusSchema),
  complaintsController.updateComplaintStatus
);

export default router;

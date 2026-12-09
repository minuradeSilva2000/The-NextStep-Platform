import express, { Router } from 'express';
import complaintController from './controller.js';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';

const router: Router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * Admin Routes (must be before wildcard /:trackingId)
 */

// Get all complaints (admin only)
router.get(
  '/admin/list',
  rbacMiddleware('admin'),
  complaintController.getAllComplaints.bind(complaintController)
);

/**
 * Student Routes
 */

// Submit new complaint
router.post('/', complaintController.createComplaint.bind(complaintController));

// Get student's own complaints
router.get('/', complaintController.getComplaints.bind(complaintController));

// Add message to complaint (must be before /:trackingId to avoid param collision)
router.post('/:id/messages', complaintController.addMessage.bind(complaintController));

// Get messages for complaint
router.get('/:id/messages', complaintController.getMessages.bind(complaintController));

// Update complaint status (admin only)
router.patch(
  '/:id/status',
  rbacMiddleware('admin'),
  complaintController.updateStatus.bind(complaintController)
);

// Assign complaint (admin only)
router.patch(
  '/:id/assign',
  rbacMiddleware('admin'),
  complaintController.assignComplaint.bind(complaintController)
);

// Resolve complaint (admin only)
router.patch(
  '/:id/resolve',
  rbacMiddleware('admin'),
  complaintController.resolveComplaint.bind(complaintController)
);

// Get complaint detail by tracking ID (wildcard - must be last GET)
router.get('/:trackingId', complaintController.getComplaintDetail.bind(complaintController));

export default router;

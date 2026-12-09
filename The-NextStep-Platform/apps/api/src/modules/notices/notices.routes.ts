import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { createNoticeSchema, publishNoticeSchema, updateNoticeSchema } from './notices.schema.js';
import * as noticesController from './notices.controller.js';

const router = Router();

// User notice feed
router.get('/notices', authMiddleware, noticesController.getNotices);
router.post('/notices/:id/read', authMiddleware, noticesController.markNoticeAsRead);

// Admin notice management
router.post(
  '/notices',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(createNoticeSchema),
  noticesController.createNotice
);
router.put(
  '/notices/:id',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(updateNoticeSchema),
  noticesController.updateNotice
);
router.delete(
  '/notices/:id',
  authMiddleware,
  rbacMiddleware('admin'),
  noticesController.deleteNotice
);
router.patch(
  '/notices/:id/publish',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(publishNoticeSchema),
  noticesController.publishNotice
);

router.get(
  '/admin/notices/analytics',
  authMiddleware,
  rbacMiddleware('admin'),
  noticesController.getNoticeAnalytics
);
router.get(
  '/admin/notices/:id',
  authMiddleware,
  rbacMiddleware('admin'),
  noticesController.getNoticeById
);
router.get(
  '/admin/notices',
  authMiddleware,
  rbacMiddleware('admin'),
  noticesController.getAdminNotices
);

export default router;

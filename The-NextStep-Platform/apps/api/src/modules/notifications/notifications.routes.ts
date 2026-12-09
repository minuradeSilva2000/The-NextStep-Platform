import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import * as notificationsController from './notifications.controller.js';

const router = Router();

router.get('/notifications', authMiddleware, notificationsController.listNotifications);
router.patch('/notifications/read-all', authMiddleware, notificationsController.markAllAsRead);
router.patch(
  '/notifications/:id/read',
  authMiddleware,
  notificationsController.markNotificationAsRead
);
router.get('/notifications/stream', notificationsController.streamNotifications);

export default router;

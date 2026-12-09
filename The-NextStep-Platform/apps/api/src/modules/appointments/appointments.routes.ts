import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import {
  bookAppointmentSchema,
  blockedDateSchema,
  cancelAppointmentSchema,
  confirmAppointmentSchema,
  consultantAvailabilitySchema,
  feedbackSchema,
} from './appointments.schema.js';
import * as appointmentsController from './appointments.controller.js';

const router = Router();

router.get('/consultants', appointmentsController.listConsultants);

router.get('/consultants/:id', appointmentsController.getConsultantDetail);

router.get('/consultants/:id/availability', appointmentsController.getConsultantAvailability);

router.get(
  '/consultant/availability',
  authMiddleware,
  rbacMiddleware('consultant'),
  appointmentsController.getMyAvailability
);

router.put(
  '/consultant/availability',
  authMiddleware,
  rbacMiddleware('consultant'),
  validateMiddleware(consultantAvailabilitySchema),
  appointmentsController.updateConsultantAvailability
);

router.post(
  '/consultant/blocked-dates',
  authMiddleware,
  rbacMiddleware('consultant'),
  validateMiddleware(blockedDateSchema),
  appointmentsController.addBlockedDate
);

router.post(
  '/appointments',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(bookAppointmentSchema),
  appointmentsController.bookAppointment
);

router.get(
  '/appointments',
  authMiddleware,
  rbacMiddleware('student', 'consultant'),
  appointmentsController.listAppointments
);

router.patch(
  '/appointments/:id/confirm',
  authMiddleware,
  rbacMiddleware('consultant'),
  validateMiddleware(confirmAppointmentSchema),
  appointmentsController.confirmAppointment
);

router.patch(
  '/appointments/:id/cancel',
  authMiddleware,
  rbacMiddleware('student', 'consultant'),
  validateMiddleware(cancelAppointmentSchema),
  appointmentsController.cancelAppointment
);

router.post(
  '/appointments/:id/feedback',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(feedbackSchema),
  appointmentsController.submitFeedback
);

export default router;

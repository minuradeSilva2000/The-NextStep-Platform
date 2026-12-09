import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import * as paymentController from './payments.controller.js';
import { initiatePaymentSchema, paymentWebhookSchema } from './payments.schema.js';

const router = Router();

router.post(
  '/payments/initiate',
  authMiddleware,
  validateMiddleware(initiatePaymentSchema),
  paymentController.initiatePayment
);
router.post(
  '/payments/webhook',
  validateMiddleware(paymentWebhookSchema),
  paymentController.paymentWebhook
);
router.get('/payments', authMiddleware, paymentController.listPayments);

export default router;

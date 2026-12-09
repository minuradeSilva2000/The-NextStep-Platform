import { NextFunction, Response } from 'express';
import { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import * as paymentService from './payments.service.js';
import type { InitiatePaymentInput, PaymentWebhookInput } from './payments.schema.js';

export const initiatePayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const input: InitiatePaymentInput = req.body;
    const result = await paymentService.initiatePayment(userId, input);
    return sendSuccess(res, result, 'Payment initiated successfully');
  } catch (error) {
    next(error);
  }
};

export const paymentWebhook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input: PaymentWebhookInput = req.body;
    const payment = await paymentService.handleWebhook(input);
    return sendSuccess(res, payment, 'Payment webhook processed');
  } catch (error) {
    next(error);
  }
};

export const listPayments = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError(401, 'Unauthorized');
    }

    const payments = await paymentService.listPaymentsForUser(userId);
    return sendSuccess(res, payments, 'Payment history retrieved');
  } catch (error) {
    next(error);
  }
};

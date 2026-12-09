import crypto from 'crypto';
import { pool } from '../../config/db.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { createNotificationsBulk } from '../notifications/notifications.module.js';
import type { InitiatePaymentInput, PaymentWebhookInput } from './payments.schema.js';

export const initiatePayment = async (userId: string, input: InitiatePaymentInput) => {
  const { rows: payments } = await pool.query(
    `SELECT *
     FROM payments
     WHERE id = $1`,
    [input.paymentId]
  );

  if (payments.length === 0) {
    throw new AppError(404, 'Payment record not found');
  }

  const payment = payments[0];
  if (payment.payer_id !== userId) {
    throw new AppError(403, 'Only payer can initiate this payment');
  }

  if (!['pending', 'processing'].includes(payment.status)) {
    throw new AppError(400, 'Payment can only be initiated when pending or processing');
  }

  const gatewayTxnId = `txn_${crypto.randomUUID()}`;

  const { rows } = await pool.query(
    `UPDATE payments
     SET
       status = 'processing',
       gateway = $1,
       gateway_txn_id = $2,
       gateway_response = $3
     WHERE id = $4
     RETURNING *`,
    [
      input.gateway,
      gatewayTxnId,
      { checkout_url: `https://payments.nextstep.local/checkout/${gatewayTxnId}` },
      input.paymentId,
    ]
  );

  return {
    payment: rows[0],
    checkoutUrl: `https://payments.nextstep.local/checkout/${gatewayTxnId}`,
    gatewayTxnId,
  };
};

export const handleWebhook = async (input: PaymentWebhookInput) => {
  const { rows: payments } = await pool.query(
    `SELECT *
     FROM payments
     WHERE gateway_txn_id = $1`,
    [input.gatewayTxnId]
  );

  if (payments.length === 0) {
    throw new AppError(404, 'Payment not found for provided transaction ID');
  }

  const nextStatus = input.status;
  const completedAt = nextStatus === 'completed' ? new Date() : null;

  const { rows } = await pool.query(
    `UPDATE payments
     SET
       status = $1,
       gateway_response = COALESCE($2, gateway_response),
       completed_at = COALESCE($3, completed_at)
     WHERE id = $4
     RETURNING *`,
    [nextStatus, input.gatewayResponse ?? null, completedAt, payments[0].id]
  );

  if (nextStatus === 'completed') {
    await createNotificationsBulk([
      {
        userId: payments[0].payer_id,
        title: 'Payment completed',
        message: `Your payment of ${payments[0].amount} ${payments[0].currency} has been completed successfully.`,
        type: 'payment_completed',
        entity: 'payment',
        entityId: payments[0].id,
      },
      {
        userId: payments[0].payee_id,
        title: 'Payment received',
        message: `You received ${payments[0].amount} ${payments[0].currency}.`,
        type: 'payment_completed',
        entity: 'payment',
        entityId: payments[0].id,
      },
    ]);
  }

  return rows[0];
};

export const listPaymentsForUser = async (userId: string) => {
  const { rows } = await pool.query(
    `SELECT
       p.*,
       payer.email AS payer_email,
       payee.email AS payee_email,
       fp.title AS project_title,
       m.title AS milestone_title
     FROM payments p
     INNER JOIN users payer ON payer.id = p.payer_id
     INNER JOIN users payee ON payee.id = p.payee_id
     INNER JOIN freelance_projects fp ON fp.id = p.project_id
     LEFT JOIN milestones m ON m.id = p.milestone_id
     WHERE p.payer_id = $1 OR p.payee_id = $1
     ORDER BY p.initiated_at DESC`,
    [userId]
  );

  return rows;
};

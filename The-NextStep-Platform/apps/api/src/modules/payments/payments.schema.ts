import { z } from 'zod';

export const initiatePaymentSchema = z.object({
  paymentId: z.string().uuid(),
  gateway: z.enum(['stripe', 'payhere', 'paypal']),
});

export const paymentWebhookSchema = z.object({
  gatewayTxnId: z.string().trim().min(6),
  status: z.enum(['processing', 'completed', 'failed', 'refunded']),
  gatewayResponse: z.record(z.string(), z.unknown()).optional(),
});

export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
export type PaymentWebhookInput = z.infer<typeof paymentWebhookSchema>;

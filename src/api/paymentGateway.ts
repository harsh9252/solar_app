/**
 * Payment Gateway Adapter (src/api/paymentGateway.ts).
 *
 * Single integration point for all payment gateway operations:
 * - Dev gateway (default): direct API call -> POST /payments/milestone/:id/pay (instant server success)
 * - Real Razorpay / Cashfree note: Native SDKs do not run inside Expo Go (requires EAS dev build).
 *   Payment must ONLY be considered verified/paid by the backend via server webhook — never trust
 *   client-side SDK success callbacks.
 *
 * Idempotency rule:
 * - Call createPaymentKey() when the confirm sheet opens.
 * - Reuse that exact same key on retry if a request fails.
 */

import {
  MilestonePayResult,
  MilestoneProofResult,
  payMilestone as apiPayMilestone,
  payPlatformFee as apiPayPlatformFee,
  PlatformFeeResult,
  PlatformFeeType,
  submitMilestoneProof as apiSubmitMilestoneProof,
} from './payments';
import { PickedFile } from './upload';
import { IDEMPOTENCY_HEADER, newKey } from '../utils/idempotency';

export type GatewayMode = 'dev' | 'razorpay' | 'cashfree';

export interface PayMilestoneAdapterOptions {
  file?: PickedFile | null;
  idempotencyKey: string;
  mode?: GatewayMode;
}

export interface SubmitOfflineProofOptions {
  file: PickedFile;
  idempotencyKey?: string;
  referenceNumber?: string;
  note?: string;
}

export interface PayFeeAdapterOptions {
  idempotencyKey: string;
  mode?: GatewayMode;
}

export function createPaymentKey(): string {
  return newKey();
}

/**
 * Adapter: payMilestone(id, { file, idempotencyKey }) -> POST /payments/milestone/:id/pay
 */
export async function payMilestone(
  milestoneId: string,
  options: PayMilestoneAdapterOptions,
): Promise<MilestonePayResult> {
  const { file = null, idempotencyKey } = options;
  return apiPayMilestone(milestoneId, {
    idempotencyKey,
    file,
  });
}

/**
 * Adapter: submitOfflineProof(id, { file, idempotencyKey, ... }) -> POST /payments/milestone/:id/proof
 */
export async function submitOfflineProof(
  milestoneId: string,
  options: SubmitOfflineProofOptions,
): Promise<MilestoneProofResult> {
  return apiSubmitMilestoneProof(milestoneId, options.file, {
    idempotencyKey: options.idempotencyKey,
    referenceNumber: options.referenceNumber,
    note: options.note,
  });
}

/**
 * Adapter: payFee({ feeType, requirementId, referenceId, amount }, { idempotencyKey }) -> POST /payments/fee
 */
export async function payFee(
  payload: {
    feeType: PlatformFeeType;
    requirementId?: string;
    referenceId?: string;
    amount?: string | number | null;
  },
  options: PayFeeAdapterOptions,
): Promise<PlatformFeeResult> {
  return apiPayPlatformFee(payload, options.idempotencyKey);
}

export const paymentGateway = {
  createPaymentKey,
  payMilestone,
  submitOfflineProof,
  payFee,
  IDEMPOTENCY_HEADER,
};

export default paymentGateway;

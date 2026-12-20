/**
 * Payments API service (/payments/*) — Customer and Vendor (Phase R11).
 *
 * Covers:
 * 1. GET  /payments/mine                         — Customer/Vendor payment history
 * 2. GET  /payments/project/:code                — Project payment schedule + paid/pending/upcoming
 * 3. POST /payments/milestone/:id/pay            — Customer online pay (dev instant; multipart optional 'file' + Idempotency-Key)
 * 4. POST /payments/milestone/:id/proof          — Customer offline bank transfer proof (multipart 'file')
 * 5. POST /payments/schedules/:scheduleId/pay    — Legacy schedule pay (use milestone pay)
 * 6. POST /payments/fee                          — Platform fee (bid_unlock, capacity, etc.)
 * 7. GET  /payments/invoices                     — Customer/Vendor invoices (with GST breakup)
 * 8. GET  /payments/invoices/:id/pdf             — Protected invoice PDF download + share
 * 9. GET  /payments/vendor/summary               — Vendor wallet balances, fee deductions & settlements
 * 10. POST /payments/vendor/settlements/:id/confirm — Vendor confirm settlement receipt
 *
 * Money rule: Never perform floating-point math on money. Keep amounts as server strings/values
 * and format strictly with formatINR() for display.
 */

import { get, getPaged, PagedResult, post } from './client';
import { ApiError, defaultMessageForStatus, isApiError } from './errors';
import { downloadFile, DownloadResult, fileUrl } from './files';
import { getPage, getSettings } from './public';
import { buildFormData, PickedFile, validateFile } from './upload';
import { formatINR } from '../utils/format';
import { IDEMPOTENCY_HEADER, newKey } from '../utils/idempotency';

export const PAYMENT_PROOF_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const PAYMENT_PROOF_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
];

export type PaymentStatus =
  | 'pending'
  | 'proof_submitted'
  | 'verified'
  | 'paid'
  | 'failed'
  | 'refunded'
  | string;

export type SettlementStatus =
  | 'pending'
  | 'processing'
  | 'released'
  | 'confirmed'
  | 'completed'
  | 'paid'
  | string;

export type PlatformFeeType =
  | 'bid_unlock'
  | 'capacity'
  | 'capacity_estimation'
  | 'general'
  | string;

export type MoneyValue = string | number | null;

export interface PaymentHistoryEntry {
  id: string;
  type: 'milestone' | 'fee' | 'invoice' | 'settlement' | string;
  title: string;
  description: string | null;
  projectCode: string | null;
  milestoneId: string | null;
  milestoneTitle: string | null;
  amount: MoneyValue;
  formattedAmount: string;
  status: PaymentStatus;
  paymentMethod: string | null;
  reference: string | null;
  transactionId: string | null;
  proofUrl: string | null;
  invoiceId: string | null;
  paidAt: string | null;
  createdAt: string | null;
  date: string | null;
}

export interface ProjectPaymentMilestone {
  id: string;
  milestoneId: string;
  scheduleId: string | null;
  title: string;
  description: string | null;
  percentage: string | null;
  amount: MoneyValue;
  formattedAmount: string;
  paidAmount: MoneyValue;
  formattedPaidAmount: string;
  pendingAmount: MoneyValue;
  formattedPendingAmount: string;
  status: PaymentStatus;
  milestoneStatus: string | null;
  dueDate: string | null;
  paidAt: string | null;
  proofUrl: string | null;
  invoiceId: string | null;
  transactionId: string | null;
  canPay: boolean;
}

export interface BankTransferDetails {
  accountName: string | null;
  accountNumber: string | null;
  ifscCode: string | null;
  bankName: string | null;
  branch: string | null;
  upiId: string | null;
  instructions: string | null;
}

export interface InvoiceItem {
  id: string;
  number: string;
  projectCode: string | null;
  title: string | null;
  amount: MoneyValue;
  formattedAmount: string;
  subtotal: MoneyValue;
  formattedSubtotal: string | null;
  cgst: MoneyValue;
  formattedCgst: string | null;
  sgst: MoneyValue;
  formattedSgst: string | null;
  igst: MoneyValue;
  formattedIgst: string | null;
  gstAmount: MoneyValue;
  formattedGstAmount: string | null;
  gstRate: string | null;
  status: PaymentStatus;
  issuedAt: string | null;
  dueDate: string | null;
  paidAt: string | null;
  pdfUrl: string | null;
}

export interface ProjectPayments {
  projectCode: string;
  totalAmount: MoneyValue;
  formattedTotalAmount: string;
  paidAmount: MoneyValue;
  formattedPaidAmount: string;
  pendingAmount: MoneyValue;
  formattedPendingAmount: string;
  upcomingAmount: MoneyValue;
  formattedUpcomingAmount: string;
  status: PaymentStatus;
  milestones: ProjectPaymentMilestone[];
  invoices: InvoiceItem[];
  bankDetails: BankTransferDetails | null;
}

export interface VendorSettlementItem {
  id: string;
  projectCode: string | null;
  milestoneTitle: string | null;
  settlementDate: string | null;
  confirmedAt: string | null;
  grossAmount: MoneyValue;
  formattedGrossAmount: string;
  feeAmount: MoneyValue;
  formattedFeeAmount: string;
  netAmount: MoneyValue;
  formattedNetAmount: string;
  status: SettlementStatus;
  reference: string | null;
  canConfirm: boolean;
}

export interface VendorSummary {
  id: string;
  pendingBalance: MoneyValue;
  formattedPendingBalance: string;
  availableBalance: MoneyValue;
  formattedAvailableBalance: string;
  grossEarnings: MoneyValue;
  formattedGrossEarnings: string;
  totalFeesDeducted: MoneyValue;
  formattedTotalFeesDeducted: string;
  netEarnings: MoneyValue;
  formattedNetEarnings: string;
  totalSettlements: number;
  settlementList: VendorSettlementItem[];
  lastSettlementAt: string | null;
}

export interface MilestonePayResult {
  success: boolean;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  invoiceId?: string;
  receiptUrl?: string;
  message?: string;
}

export interface MilestoneProofResult {
  success: boolean;
  status: PaymentStatus;
  proofUrl?: string;
  message?: string;
}

export interface PlatformFeeResult {
  success: boolean;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  invoiceId?: string;
  amount?: MoneyValue;
  formattedAmount?: string;
  message?: string;
}

export interface ConfirmSettlementResult {
  success: boolean;
  status: SettlementStatus;
  confirmedAt?: string | null;
  message?: string;
}

// === Internal Normalizers ===

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function strVal(
  sources: Array<Record<string, unknown>>,
  ...keys: string[]
): string | null {
  for (const src of sources) {
    for (const key of keys) {
      const val = src[key];
      if (typeof val === 'string' && val.trim() !== '') {
        return val.trim();
      }
    }
  }
  return null;
}

function moneyVal(
  sources: Array<Record<string, unknown>>,
  ...keys: string[]
): MoneyValue {
  for (const src of sources) {
    for (const key of keys) {
      const val = src[key];
      if (typeof val === 'number' && Number.isFinite(val)) {
        return val;
      }
      if (typeof val === 'string' && val.trim() !== '') {
        return val.trim();
      }
    }
  }
  return null;
}

function resolvePaymentFileUrl(
  rawUrl: string | null,
  folder: 'payments' | 'invoices' = 'payments',
): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }
  if (rawUrl.startsWith('/')) {
    return rawUrl;
  }
  return fileUrl(folder, rawUrl);
}

function normalizePaymentStatus(raw: string | null): PaymentStatus {
  if (!raw) return 'pending';
  return raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function normalizeBankDetails(raw: unknown): BankTransferDetails | null {
  const obj = asRecord(raw);
  if (Object.keys(obj).length === 0) return null;
  const accountName = strVal(
    [obj],
    'accountName',
    'account_name',
    'accountHolderName',
    'account_holder_name',
    'beneficiaryName',
    'beneficiary_name',
  );
  const accountNumber = strVal(
    [obj],
    'accountNumber',
    'account_number',
    'accNo',
    'acc_no',
  );
  const ifscCode = strVal([obj], 'ifscCode', 'ifsc_code', 'ifsc');
  const bankName = strVal([obj], 'bankName', 'bank_name');
  const branch = strVal([obj], 'branch', 'branchName', 'branch_name');
  const upiId = strVal([obj], 'upiId', 'upi_id', 'vpa');
  const instructions = strVal(
    [obj],
    'instructions',
    'note',
    'description',
    'content',
    'body',
  );

  if (
    !accountName &&
    !accountNumber &&
    !ifscCode &&
    !bankName &&
    !upiId &&
    !instructions
  ) {
    return null;
  }

  return {
    accountName,
    accountNumber,
    ifscCode,
    bankName,
    branch,
    upiId,
    instructions,
  };
}

export function normalizePaymentHistoryEntry(raw: unknown, idx = 0): PaymentHistoryEntry {
  const obj = asRecord(raw);
  const milestoneObj = asRecord(obj.milestone);
  const projectObj = asRecord(obj.project);

  const amount = moneyVal([obj], 'amount', 'totalAmount', 'total_amount', 'netAmount', 'net_amount');
  const status = normalizePaymentStatus(
    strVal([obj], 'status', 'paymentStatus', 'payment_status'),
  );
  const projectCode = strVal(
    [obj, projectObj],
    'projectCode',
    'project_code',
    'code',
  );
  const milestoneTitle = strVal(
    [obj, milestoneObj],
    'milestoneTitle',
    'milestone_title',
    'title',
  );
  const description = strVal([obj], 'description', 'note', 'remarks', 'feeType', 'fee_type');
  const paidAt = strVal([obj], 'paidAt', 'paid_at', 'verifiedAt', 'verified_at');
  const createdAt = strVal([obj], 'createdAt', 'created_at', 'date');
  const date = paidAt || createdAt;
  const rawType = (strVal([obj], 'type', 'paymentType', 'payment_type') || 'milestone').toLowerCase();

  return {
    id: strVal([obj], 'id', '_id', 'paymentId', 'payment_id') || `pay-${idx + 1}`,
    type: rawType,
    title:
      strVal([obj], 'title', 'label') ||
      milestoneTitle ||
      description ||
      (rawType === 'fee' ? 'Platform Fee' : 'Milestone Payment'),
    description,
    projectCode,
    milestoneId: strVal([obj, milestoneObj], 'milestoneId', 'milestone_id', 'id'),
    milestoneTitle,
    amount,
    formattedAmount:
      strVal([obj], 'formattedAmount', 'formatted_amount') ||
      (amount !== null ? formatINR(amount) : '—'),
    status,
    paymentMethod: strVal([obj], 'paymentMethod', 'payment_method', 'method', 'mode'),
    reference: strVal([obj], 'reference', 'referenceId', 'reference_id', 'utrNumber', 'utr_number'),
    transactionId: strVal([obj], 'transactionId', 'transaction_id', 'txnId', 'txn_id'),
    proofUrl: resolvePaymentFileUrl(
      strVal([obj], 'proofUrl', 'proof_url', 'fileUrl', 'file_url'),
      'payments',
    ),
    invoiceId: strVal([obj], 'invoiceId', 'invoice_id'),
    paidAt,
    createdAt,
    date,
  };
}

export function normalizeInvoiceItem(raw: unknown, idx = 0): InvoiceItem {
  const obj = asRecord(raw);
  const taxObj = asRecord(obj.taxBreakup ?? obj.tax_breakup ?? obj.gstBreakup ?? obj.gst_breakup);
  const projectObj = asRecord(obj.project);

  const amount = moneyVal(
    [obj],
    'totalAmount',
    'total_amount',
    'amount',
    'grandTotal',
    'grand_total',
  );
  const subtotal = moneyVal([obj, taxObj], 'subtotal', 'sub_total', 'baseAmount', 'base_amount');
  const cgst = moneyVal([obj, taxObj], 'cgst', 'cgstAmount', 'cgst_amount');
  const sgst = moneyVal([obj, taxObj], 'sgst', 'sgstAmount', 'sgst_amount');
  const igst = moneyVal([obj, taxObj], 'igst', 'igstAmount', 'igst_amount');
  const gstAmount = moneyVal([obj, taxObj], 'gstAmount', 'gst_amount', 'taxAmount', 'tax_amount', 'gst');

  const rawRate = moneyVal([obj, taxObj], 'gstRate', 'gst_rate', 'taxRate', 'tax_rate');
  const gstRate =
    rawRate !== null
      ? String(rawRate).includes('%')
        ? String(rawRate)
        : `${rawRate}%`
      : null;

  const id = strVal([obj], 'id', '_id', 'invoiceId', 'invoice_id') || `inv-${idx + 1}`;
  const rawPdf = strVal([obj], 'pdfUrl', 'pdf_url', 'downloadUrl', 'download_url', 'fileUrl', 'file_url');

  return {
    id,
    number:
      strVal([obj], 'number', 'invoiceNumber', 'invoice_number', 'invoiceNo', 'invoice_no') ||
      `INV-${id}`,
    projectCode: strVal([obj, projectObj], 'projectCode', 'project_code', 'code'),
    title: strVal([obj], 'title', 'description', 'milestoneTitle', 'milestone_title'),
    amount,
    formattedAmount:
      strVal([obj], 'formattedAmount', 'formatted_total_amount') ||
      (amount !== null ? formatINR(amount) : '—'),
    subtotal,
    formattedSubtotal: subtotal !== null ? formatINR(subtotal) : null,
    cgst,
    formattedCgst: cgst !== null ? formatINR(cgst) : null,
    sgst,
    formattedSgst: sgst !== null ? formatINR(sgst) : null,
    igst,
    formattedIgst: igst !== null ? formatINR(igst) : null,
    gstAmount,
    formattedGstAmount: gstAmount !== null ? formatINR(gstAmount) : null,
    gstRate,
    status: normalizePaymentStatus(strVal([obj], 'status', 'paymentStatus', 'payment_status')),
    issuedAt: strVal([obj], 'issuedAt', 'issued_at', 'invoiceDate', 'invoice_date', 'createdAt', 'created_at'),
    dueDate: strVal([obj], 'dueDate', 'due_date'),
    paidAt: strVal([obj], 'paidAt', 'paid_at'),
    pdfUrl: rawPdf ? resolvePaymentFileUrl(rawPdf, 'invoices') : `/payments/invoices/${encodeURIComponent(id)}/pdf`,
  };
}

function normalizeProjectPaymentMilestone(raw: unknown, idx = 0): ProjectPaymentMilestone {
  const obj = asRecord(raw);
  const id = strVal([obj], 'id', '_id', 'milestoneId', 'milestone_id', 'scheduleId', 'schedule_id') || `ms-${idx + 1}`;
  const milestoneId = strVal([obj], 'milestoneId', 'milestone_id', 'id', '_id') || id;
  const scheduleId = strVal([obj], 'scheduleId', 'schedule_id');
  const amount = moneyVal([obj], 'amount', 'dueAmount', 'due_amount', 'totalAmount', 'total_amount');
  const paidAmount = moneyVal([obj], 'paidAmount', 'paid_amount');
  const pendingAmount = moneyVal([obj], 'pendingAmount', 'pending_amount');
  const status = normalizePaymentStatus(
    strVal([obj], 'paymentStatus', 'payment_status', 'status'),
  );
  const rawPct = moneyVal([obj], 'percentage', 'percent', 'sharePercent', 'share_percent');
  const percentage =
    rawPct !== null
      ? String(rawPct).includes('%')
        ? String(rawPct)
        : `${rawPct}%`
      : null;

  const isSettled =
    status === 'paid' ||
    status === 'verified' ||
    status === 'proof_submitted' ||
    status === 'completed';

  return {
    id,
    milestoneId,
    scheduleId,
    title:
      strVal([obj], 'title', 'name', 'milestoneTitle', 'milestone_title', 'label') ||
      `Milestone ${idx + 1}`,
    description: strVal([obj], 'description', 'subtitle', 'note'),
    percentage,
    amount,
    formattedAmount:
      strVal([obj], 'formattedAmount', 'formatted_amount') ||
      (amount !== null ? formatINR(amount) : '—'),
    paidAmount,
    formattedPaidAmount:
      paidAmount !== null ? formatINR(paidAmount) : formatINR(0),
    pendingAmount,
    formattedPendingAmount:
      pendingAmount !== null ? formatINR(pendingAmount) : formatINR(0),
    status,
    milestoneStatus: strVal([obj], 'milestoneStatus', 'milestone_status', 'stageStatus'),
    dueDate: strVal([obj], 'dueDate', 'due_date', 'scheduledDate', 'scheduled_date'),
    paidAt: strVal([obj], 'paidAt', 'paid_at'),
    proofUrl: resolvePaymentFileUrl(
      strVal([obj], 'proofUrl', 'proof_url', 'receiptUrl', 'receipt_url'),
      'payments',
    ),
    invoiceId: strVal([obj], 'invoiceId', 'invoice_id'),
    transactionId: strVal([obj], 'transactionId', 'transaction_id'),
    canPay:
      typeof obj.canPay === 'boolean'
        ? obj.canPay
        : typeof obj.can_pay === 'boolean'
          ? obj.can_pay
          : !isSettled,
  };
}

function normalizeProjectPayments(raw: unknown, fallbackCode: string): ProjectPayments {
  const root = asRecord(raw);
  const obj =
    root.project && typeof root.project === 'object' && !Array.isArray(root.project)
      ? asRecord(root.project)
      : root;
  const summaryObj = asRecord(root.summary ?? obj.summary);

  const rawMilestones = Array.isArray(root.milestones)
    ? root.milestones
    : Array.isArray(root.schedule)
      ? root.schedule
      : Array.isArray(root.paymentSchedule)
        ? root.paymentSchedule
        : Array.isArray(root.payment_schedule)
          ? root.payment_schedule
          : Array.isArray(obj.milestones)
            ? obj.milestones
            : Array.isArray(obj.schedule)
              ? obj.schedule
              : [];

  const rawInvoices = Array.isArray(root.invoices)
    ? root.invoices
    : Array.isArray(obj.invoices)
      ? obj.invoices
      : [];

  const totalAmount = moneyVal(
    [root, obj, summaryObj],
    'totalAmount',
    'total_amount',
    'projectPrice',
    'project_price',
    'agreedPrice',
    'agreed_price',
  );
  const paidAmount = moneyVal([root, obj, summaryObj], 'paidAmount', 'paid_amount');
  const pendingAmount = moneyVal([root, obj, summaryObj], 'pendingAmount', 'pending_amount');
  const upcomingAmount = moneyVal([root, obj, summaryObj], 'upcomingAmount', 'upcoming_amount');

  return {
    projectCode:
      strVal([root, obj], 'projectCode', 'project_code', 'code') || fallbackCode,
    totalAmount,
    formattedTotalAmount:
      strVal([root, obj, summaryObj], 'formattedTotalAmount') ||
      (totalAmount !== null ? formatINR(totalAmount) : '—'),
    paidAmount,
    formattedPaidAmount:
      strVal([root, obj, summaryObj], 'formattedPaidAmount') ||
      formatINR(paidAmount ?? 0),
    pendingAmount,
    formattedPendingAmount:
      strVal([root, obj, summaryObj], 'formattedPendingAmount') ||
      formatINR(pendingAmount ?? 0),
    upcomingAmount,
    formattedUpcomingAmount:
      strVal([root, obj, summaryObj], 'formattedUpcomingAmount') ||
      formatINR(upcomingAmount ?? 0),
    status: normalizePaymentStatus(strVal([root, obj, summaryObj], 'status')),
    milestones: rawMilestones.map((m, i) => normalizeProjectPaymentMilestone(m, i)),
    invoices: rawInvoices.map((inv, i) => normalizeInvoiceItem(inv, i)),
    bankDetails: normalizeBankDetails(
      root.bankDetails ?? root.bank_details ?? obj.bankDetails ?? obj.bank_details,
    ),
  };
}

function normalizeVendorSettlement(raw: unknown, idx = 0): VendorSettlementItem {
  const obj = asRecord(raw);
  const projectObj = asRecord(obj.project);
  const milestoneObj = asRecord(obj.milestone);

  const grossAmount = moneyVal(
    [obj],
    'grossAmount',
    'gross_amount',
    'gross',
    'amount',
    'totalAmount',
    'total_amount',
  );
  const feeAmount = moneyVal(
    [obj],
    'feeAmount',
    'fee_amount',
    'platformFee',
    'platform_fee',
    'fee',
    'feeDeducted',
    'fee_deducted',
  );
  const netAmount = moneyVal(
    [obj],
    'netAmount',
    'net_amount',
    'net',
    'payoutAmount',
    'payout_amount',
    'settledAmount',
    'settled_amount',
  );

  const status = normalizePaymentStatus(
    strVal([obj], 'status', 'settlementStatus', 'settlement_status'),
  );
  const confirmedAt = strVal([obj], 'confirmedAt', 'confirmed_at');
  const alreadyConfirmed =
    status === 'confirmed' ||
    status === 'completed' ||
    Boolean(confirmedAt);

  const explicitCanConfirm =
    typeof obj.canConfirm === 'boolean'
      ? obj.canConfirm
      : typeof obj.can_confirm === 'boolean'
        ? obj.can_confirm
        : null;

  const canConfirm =
    explicitCanConfirm !== null
      ? explicitCanConfirm
      : !alreadyConfirmed &&
        (status === 'released' || status === 'paid' || status === 'settled');

  return {
    id: strVal([obj], 'id', '_id', 'settlementId', 'settlement_id') || `settle-${idx + 1}`,
    projectCode: strVal([obj, projectObj], 'projectCode', 'project_code', 'code'),
    milestoneTitle: strVal([obj, milestoneObj], 'milestoneTitle', 'milestone_title', 'title'),
    settlementDate: strVal(
      [obj],
      'settlementDate',
      'settlement_date',
      'releasedAt',
      'released_at',
      'paidAt',
      'paid_at',
      'createdAt',
      'created_at',
    ),
    confirmedAt,
    grossAmount,
    formattedGrossAmount:
      strVal([obj], 'formattedGrossAmount') ||
      (grossAmount !== null ? formatINR(grossAmount) : '—'),
    feeAmount,
    formattedFeeAmount:
      strVal([obj], 'formattedFeeAmount') ||
      (feeAmount !== null ? formatINR(feeAmount) : formatINR(0)),
    netAmount,
    formattedNetAmount:
      strVal([obj], 'formattedNetAmount') ||
      (netAmount !== null ? formatINR(netAmount) : '—'),
    status,
    reference: strVal([obj], 'reference', 'utrNumber', 'utr_number', 'transactionId', 'transaction_id'),
    canConfirm,
  };
}

function normalizeVendorSummary(raw: unknown): VendorSummary {
  const root = asRecord(raw);
  const walletObj = asRecord(root.wallet ?? root.balance ?? root.balances);

  const pendingBalance = moneyVal(
    [root, walletObj],
    'pendingBalance',
    'pending_balance',
    'pending',
    'pendingAmount',
    'pending_amount',
  );
  const availableBalance = moneyVal(
    [root, walletObj],
    'availableBalance',
    'available_balance',
    'available',
    'withdrawableBalance',
    'withdrawable_balance',
    'walletBalance',
    'wallet_balance',
  );
  const grossEarnings = moneyVal(
    [root, walletObj],
    'grossEarnings',
    'gross_earnings',
    'totalRevenue',
    'total_revenue',
    'totalGross',
    'total_gross',
  );
  const totalFeesDeducted = moneyVal(
    [root, walletObj],
    'totalFeesDeducted',
    'total_fees_deducted',
    'platformFeesDeducted',
    'platform_fees_deducted',
    'totalFee',
    'total_fee',
  );
  const netEarnings = moneyVal(
    [root, walletObj],
    'netEarnings',
    'net_earnings',
    'netRevenue',
    'net_revenue',
    'settledTotal',
    'settled_total',
  );

  const rawSettlements = Array.isArray(root.settlementList)
    ? root.settlementList
    : Array.isArray(root.settlements)
      ? root.settlements
      : Array.isArray(root.settlement_list)
        ? root.settlement_list
        : [];

  const settlementList = rawSettlements.map((s, i) =>
    normalizeVendorSettlement(s, i),
  );

  const totalSettlementsNum = Number(
    root.totalSettlements ?? root.total_settlements ?? settlementList.length,
  );

  return {
    id: strVal([root, walletObj], 'id', 'vendorId', 'vendor_id') || 'vendor-wallet',
    pendingBalance,
    formattedPendingBalance:
      strVal([root, walletObj], 'formattedPendingBalance') ||
      formatINR(pendingBalance ?? 0),
    availableBalance,
    formattedAvailableBalance:
      strVal([root, walletObj], 'formattedAvailableBalance') ||
      formatINR(availableBalance ?? 0),
    grossEarnings,
    formattedGrossEarnings:
      strVal([root, walletObj], 'formattedGrossEarnings') ||
      formatINR(grossEarnings ?? availableBalance ?? 0),
    totalFeesDeducted,
    formattedTotalFeesDeducted:
      strVal([root, walletObj], 'formattedTotalFeesDeducted') ||
      formatINR(totalFeesDeducted ?? 0),
    netEarnings,
    formattedNetEarnings:
      strVal([root, walletObj], 'formattedNetEarnings') ||
      formatINR(netEarnings ?? availableBalance ?? 0),
    totalSettlements: Number.isFinite(totalSettlementsNum)
      ? totalSettlementsNum
      : settlementList.length,
    settlementList,
    lastSettlementAt: strVal([root], 'lastSettlementAt', 'last_settlement_at'),
  };
}

// === Validation & Error Helpers ===

export function validatePaymentProofFile(file: PickedFile): void {
  const res = validateFile(file, {
    maxSizeBytes: PAYMENT_PROOF_MAX_BYTES,
    allowedTypes: PAYMENT_PROOF_MIME_TYPES,
  });
  if (!res.valid) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: res.error || 'Please attach a valid image or PDF (max 10 MB).',
      details: { file: res.error || 'Invalid file' },
    });
  }
}

export function getPaymentErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    if (err.status === 403) {
      return err.message || 'Not found / no access';
    }
    return err.message || defaultMessageForStatus(err.status);
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Payment request failed. Please try again.';
}

// === API Functions ===

export interface PaymentHistoryQuery {
  status?: PaymentStatus;
  type?: string;
  page?: number;
  limit?: number;
}

/**
 * 1. GET /payments/mine — Customer/Vendor payment history.
 */
export async function getMyPayments(
  params: PaymentHistoryQuery = {},
  signal?: AbortSignal,
): Promise<PagedResult<PaymentHistoryEntry>> {
  const query: Record<string, string | number | boolean> = {};
  if (params.status) query.status = params.status;
  if (params.type) query.type = params.type;
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;

  const res = await getPaged<unknown>('/payments/mine', {
    query,
    auth: true,
    signal,
  });

  return {
    items: res.items.map((item, i) => normalizePaymentHistoryEntry(item, i)),
    meta: res.meta,
  };
}

/**
 * 2. GET /payments/project/:code — Project payment schedule (paid/pending/upcoming + dates).
 */
export async function getProjectPayments(
  code: string,
  signal?: AbortSignal,
): Promise<ProjectPayments> {
  const raw = await get<unknown>(
    `/payments/project/${encodeURIComponent(code)}`,
    { auth: true, signal },
  );
  return normalizeProjectPayments(raw, code);
}

/**
 * 3. POST /payments/milestone/:id/pay — Customer online pay (dev gateway instant).
 * Supports optional multipart 'file' proof and sends Idempotency-Key.
 */
export async function payMilestone(
  milestoneId: string,
  options: {
    idempotencyKey?: string;
    file?: PickedFile | null;
  } = {},
): Promise<MilestonePayResult> {
  const key = options.idempotencyKey || newKey();
  if (options.file) {
    validatePaymentProofFile(options.file);
  }

  const formData = options.file
    ? buildFormData({}, { file: options.file })
    : undefined;

  const raw = await post<unknown>(
    `/payments/milestone/${encodeURIComponent(milestoneId)}/pay`,
    options.file ? undefined : {},
    {
      ...(formData ? { formData } : {}),
      auth: true,
      idempotencyKey: key,
      headers: { [IDEMPOTENCY_HEADER]: key },
    },
  );

  const obj = asRecord(raw);
  const paymentObj = asRecord(obj.payment ?? obj.milestone);
  return {
    success: obj.success !== false,
    paymentStatus: normalizePaymentStatus(
      strVal([obj, paymentObj], 'paymentStatus', 'payment_status', 'status') || 'paid',
    ),
    transactionId:
      strVal([obj, paymentObj], 'transactionId', 'transaction_id', 'txnId', 'txn_id') ??
      undefined,
    invoiceId: strVal([obj, paymentObj], 'invoiceId', 'invoice_id') ?? undefined,
    receiptUrl:
      resolvePaymentFileUrl(
        strVal([obj, paymentObj], 'receiptUrl', 'receipt_url'),
        'payments',
      ) ?? undefined,
    message: strVal([obj], 'message') ?? undefined,
  };
}

/**
 * 4. POST /payments/milestone/:id/proof — Customer offline bank transfer proof.
 * Multipart 'file' (image/PDF <= 10MB). Server updates status -> proof_submitted.
 */
export async function submitMilestoneProof(
  milestoneId: string,
  file: PickedFile,
  options: {
    idempotencyKey?: string;
    referenceNumber?: string;
    note?: string;
  } = {},
): Promise<MilestoneProofResult> {
  validatePaymentProofFile(file);

  const fields: Record<string, string> = {};
  if (options.referenceNumber?.trim()) {
    fields.referenceNumber = options.referenceNumber.trim();
  }
  if (options.note?.trim()) {
    fields.note = options.note.trim();
  }

  const formData = buildFormData(fields, { file });
  const key = options.idempotencyKey || newKey();

  const raw = await post<unknown>(
    `/payments/milestone/${encodeURIComponent(milestoneId)}/proof`,
    undefined,
    {
      formData,
      auth: true,
      idempotencyKey: key,
      headers: { [IDEMPOTENCY_HEADER]: key },
    },
  );

  const obj = asRecord(raw);
  const paymentObj = asRecord(obj.payment ?? obj.milestone);
  return {
    success: obj.success !== false,
    status: normalizePaymentStatus(
      strVal([obj, paymentObj], 'status', 'paymentStatus', 'payment_status') ||
        'proof_submitted',
    ),
    proofUrl:
      resolvePaymentFileUrl(
        strVal([obj, paymentObj], 'proofUrl', 'proof_url', 'fileUrl', 'file_url'),
        'payments',
      ) ?? undefined,
    message: strVal([obj], 'message') ?? undefined,
  };
}

/** Alias retained for compatibility. */
export const payMilestoneProof = submitMilestoneProof;

/**
 * 5. POST /payments/schedules/:scheduleId/pay — Legacy schedule pay.
 */
export async function payLegacySchedule(
  scheduleId: string,
  idempotencyKey: string = newKey(),
): Promise<MilestonePayResult> {
  const raw = await post<unknown>(
    `/payments/schedules/${encodeURIComponent(scheduleId)}/pay`,
    {},
    {
      auth: true,
      idempotencyKey,
      headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
    },
  );
  const obj = asRecord(raw);
  return {
    success: obj.success !== false,
    paymentStatus: normalizePaymentStatus(
      strVal([obj], 'paymentStatus', 'payment_status', 'status') || 'paid',
    ),
    transactionId:
      strVal([obj], 'transactionId', 'transaction_id') ?? undefined,
    message: strVal([obj], 'message') ?? undefined,
  };
}

/**
 * 6. POST /payments/fee — Platform fee (non-project: bid_unlock, capacity, etc.).
 */
export async function payPlatformFee(
  payload: {
    feeType: PlatformFeeType;
    requirementId?: string;
    referenceId?: string;
    amount?: string | number | null;
  },
  idempotencyKey: string = newKey(),
): Promise<PlatformFeeResult> {
  const body: Record<string, unknown> = {
    fee_type: payload.feeType,
    feeType: payload.feeType,
  };
  if (payload.requirementId) body.requirementId = payload.requirementId;
  if (payload.referenceId) body.referenceId = payload.referenceId;
  if (payload.amount !== undefined && payload.amount !== null) {
    body.amount = payload.amount;
  }

  const raw = await post<unknown>('/payments/fee', body, {
    auth: true,
    idempotencyKey,
    headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
  });

  const obj = asRecord(raw);
  const amt = moneyVal([obj], 'amount');
  return {
    success: obj.success !== false,
    paymentStatus: normalizePaymentStatus(
      strVal([obj], 'paymentStatus', 'payment_status', 'status') || 'paid',
    ),
    transactionId: strVal([obj], 'transactionId', 'transaction_id') ?? undefined,
    invoiceId: strVal([obj], 'invoiceId', 'invoice_id') ?? undefined,
    amount: amt,
    formattedAmount: amt !== null ? formatINR(amt) : undefined,
    message: strVal([obj], 'message') ?? undefined,
  };
}

export interface InvoicesQuery {
  status?: PaymentStatus;
  projectCode?: string;
  page?: number;
  limit?: number;
}

/**
 * 7. GET /payments/invoices — Customer/Vendor invoices list.
 */
export async function getInvoices(
  params: InvoicesQuery = {},
  signal?: AbortSignal,
): Promise<PagedResult<InvoiceItem>> {
  const query: Record<string, string | number | boolean> = {};
  if (params.status) query.status = params.status;
  if (params.projectCode) query.projectCode = params.projectCode;
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;

  const res = await getPaged<unknown>('/payments/invoices', {
    query,
    auth: true,
    signal,
  });

  return {
    items: res.items.map((item, i) => normalizeInvoiceItem(item, i)),
    meta: res.meta,
  };
}

/**
 * 8. GET /payments/invoices/:id/pdf — Download & optionally share invoice PDF.
 * Uses Authorization header via downloadFile() — never puts tokens in the URL.
 */
export function downloadInvoicePdf(
  invoiceId: string,
  options: {
    invoiceNumber?: string;
    share?: boolean;
    pdfUrl?: string | null;
  } = {},
): Promise<DownloadResult> {
  const path =
    options.pdfUrl ||
    `/payments/invoices/${encodeURIComponent(invoiceId)}/pdf`;
  const cleanNum = (options.invoiceNumber || `invoice_${invoiceId}`).replace(
    /[^a-zA-Z0-9._-]/g,
    '_',
  );
  const filename = cleanNum.toLowerCase().endsWith('.pdf')
    ? cleanNum
    : `${cleanNum}.pdf`;

  return downloadFile(path, filename, {
    filename,
    share: options.share ?? true,
  });
}

/**
 * 9. GET /payments/vendor/summary — Vendor wallet balance, settlements, fee deductions.
 */
export async function getVendorSummary(
  signal?: AbortSignal,
): Promise<VendorSummary> {
  const raw = await get<unknown>('/payments/vendor/summary', {
    auth: true,
    signal,
  });
  return normalizeVendorSummary(raw);
}

/**
 * 10. POST /payments/vendor/settlements/:id/confirm — Vendor confirm settlement receipt.
 */
export async function confirmVendorSettlement(
  settlementId: string,
  idempotencyKey: string = newKey(),
): Promise<ConfirmSettlementResult> {
  const raw = await post<unknown>(
    `/payments/vendor/settlements/${encodeURIComponent(settlementId)}/confirm`,
    {},
    {
      auth: true,
      idempotencyKey,
      headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
    },
  );
  const obj = asRecord(raw);
  const settlementObj = asRecord(obj.settlement);
  return {
    success: obj.success !== false,
    status: normalizePaymentStatus(
      strVal([obj, settlementObj], 'status', 'settlementStatus', 'settlement_status') ||
        'confirmed',
    ),
    confirmedAt: strVal([obj, settlementObj], 'confirmedAt', 'confirmed_at'),
    message: strVal([obj], 'message') ?? undefined,
  };
}

/**
 * Fetches server-configured bank transfer details for offline payments
 * from public settings or public bank-details page (never hardcoded).
 */
export async function getBankTransferDetails(): Promise<BankTransferDetails | null> {
  try {
    const settings = await getSettings();
    const fromSettings = normalizeBankDetails(
      settings.bank_details ??
        settings.bankDetails ??
        settings.bank_transfer ??
        settings.bankTransfer ??
        {
          accountName: settings.bank_account_name ?? settings.bankAccountName,
          accountNumber: settings.bank_account_number ?? settings.bankAccountNumber,
          ifscCode: settings.bank_ifsc ?? settings.bankIfsc,
          bankName: settings.bank_name ?? settings.bankName,
          upiId: settings.upi_id ?? settings.upiId,
          instructions: settings.bank_transfer_instructions ?? settings.bankTransferInstructions,
        },
    );
    if (fromSettings) return fromSettings;
  } catch {
    // Fallback to public page below
  }

  try {
    const page = await getPage('bank-details');
    const instructions =
      (typeof page.content === 'string' && page.content.trim()) ||
      (typeof page.body === 'string' && page.body.trim()) ||
      null;
    const fromPage = normalizeBankDetails({
      ...(page as Record<string, unknown>),
      instructions,
    });
    if (fromPage) return fromPage;
  } catch {
    // Optional public page may not exist
  }

  return null;
}

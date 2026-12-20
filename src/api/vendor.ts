/**
 * Vendor API service (/vendor/*) routed through the shared apiClient.
 *
 * Covers Phase R5 (onboarding, KYC, bank accounts, profile, service areas,
 * brands, language) and preserves Phase R13 dispute functions.
 */

import { del, get, getPaged, PagedResult, patch, post, put } from './client';
import { ApiError, isApiError } from './errors';
import { buildFormData, PickedFile, validateFile } from './upload';

// === Validation Constants ===
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export const KYC_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const KYC_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
];

// === Domain Types ===

export type VendorBusinessType =
  | 'dealer'
  | 'distributor'
  | 'installer'
  | 'epc';

export type VendorUiBusinessType = VendorBusinessType | 'manufacturer';

export type VendorKycStatus =
  | 'draft'
  | 'submitted'
  | 'approved'
  | 'rejected'
  | string;

export type VendorKycDocType =
  | 'gst'
  | 'pan'
  | 'business_proof'
  | 'logo'
  | 'certification'
  | 'project_image'
  | 'security_cheque'
  | 'other';

export interface VendorCompanyPayload {
  companyName: string;
  gstNumber: string;
  panNumber?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  experience?: number | string;
  contactEmail: string;
  mobileNumber?: string;
}

export interface VendorBankPayload {
  accountNumber: string;
  accountHolderName: string;
  ifscCode: string;
  bankName: string;
}

export interface VendorBankAccount {
  id: string;
  last4: string;
  maskedAccountNumber: string;
  holderName: string;
  ifsc: string;
  bankName: string;
  isPrimary: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorKycDocument {
  id: string;
  type: VendorKycDocType | string;
  name: string;
  url?: string;
  mimeType?: string;
  size?: number | null;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | string;
  rejectionReason?: string | null;
  createdAt?: string;
}

export interface VendorStatusHistoryItem {
  status: string;
  reason?: string | null;
  at?: string;
  by?: string;
}

export interface VendorStatusData {
  kycStatus: VendorKycStatus;
  businessType?: VendorBusinessType | null;
  hasBusinessType?: boolean;
  hasCompanyDetails?: boolean;
  hasSystems?: boolean;
  hasBankDetails?: boolean;
  suspended?: boolean;
  rejectionReason?: string | null;
  documentRejections: Record<string, string>;
  documents: VendorKycDocument[];
  missingDocuments?: string[];
  incompleteStep?: string | null;
  history: VendorStatusHistoryItem[];
  raw?: Record<string, unknown>;
}

export interface VendorProfile {
  id?: string;
  userId?: string;
  businessType?: VendorBusinessType | null;
  companyName?: string | null;
  gstNumber?: string | null;
  panNumber?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  experience?: number | string | null;
  contactEmail?: string | null;
  mobileNumber?: string | null;
  logoUrl?: string | null;
  systems?: string[];
  gallery?: Array<{ id?: string; url: string; name?: string }>;
  rating?: number | null;
  reviewsCount?: number | null;
  kycStatus?: VendorKycStatus | null;
  language?: string | null;
  [key: string]: unknown;
}

export interface VendorProfileUpdatePayload {
  companyName?: string;
  bio?: string;
  experience?: number | string;
  systems?: string[];
  gallery?: string[];
  logoUrl?: string;
  [key: string]: unknown;
}

export interface VendorServiceCity {
  state: string;
  city: string;
}

export interface VendorServiceAreas {
  states: string[];
  cities: VendorServiceCity[];
  pincodes?: string[];
  radiusKm?: number | null;
}

export interface VendorBrands {
  panels: string[];
  inverters: string[];
  cables: string[];
  batteries: string[];
  [key: string]: string[];
}

// === Internal Normalizers ===

function strVal(
  sources: Array<Record<string, unknown>>,
  ...keys: string[]
): string | undefined {
  for (const src of sources) {
    for (const key of keys) {
      const val = src[key];
      if (typeof val === 'string' && val.trim()) {
        return val.trim();
      }
    }
  }
  return undefined;
}

export function normalizeBusinessType(
  type: VendorUiBusinessType,
): VendorBusinessType {
  if (type === 'manufacturer') return 'installer';
  return type;
}

export function maskAccountNumber(last4OrNumber?: string | null): string {
  const digits = String(last4OrNumber ?? '').replace(/\D/g, '');
  const tail = digits.slice(-4);
  if (!tail) return '••••••••';
  return `•••• •••• ${tail}`;
}

function normalizeBankAccount(raw: unknown): VendorBankAccount {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const last4Raw = strVal([obj], 'last4', 'accountLast4', 'account_last4');
  const maskedRaw = strVal(
    [obj],
    'maskedAccountNumber',
    'masked_account_number',
    'accountNumberMasked',
    'accountNumber',
    'account_number',
  );
  const last4 =
    last4Raw?.slice(-4) ??
    maskedRaw?.replace(/\D/g, '').slice(-4) ??
    '';

  const maskedAccountNumber =
    maskedRaw && /[X*•]/i.test(maskedRaw)
      ? maskedRaw
      : maskAccountNumber(last4);

  return {
    id: String(obj.id ?? obj.bankAccountId ?? obj.bank_account_id ?? ''),
    last4,
    maskedAccountNumber,
    holderName:
      strVal(
        [obj],
        'holderName',
        'holder_name',
        'accountHolderName',
        'account_holder_name',
      ) ?? '',
    ifsc: (strVal([obj], 'ifsc', 'ifscCode', 'ifsc_code') ?? '').toUpperCase(),
    bankName: strVal([obj], 'bankName', 'bank_name') ?? '',
    isPrimary: Boolean(obj.isPrimary ?? obj.is_primary),
    createdAt: strVal([obj], 'createdAt', 'created_at'),
    updatedAt: strVal([obj], 'updatedAt', 'updated_at'),
  };
}

function normalizeKycDocument(raw: unknown): VendorKycDocument {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const docType = strVal([obj], 'type', 'docType', 'doc_type', 'documentType') ?? 'other';
  const rawName = strVal([obj], 'name', 'fileName', 'file_name', 'originalName');
  const url = strVal([obj], 'url', 'fileUrl', 'file_url', 'path');
  const name =
    rawName ??
    (url ? url.split('/').pop() : undefined) ??
    `${docType.toUpperCase()} Document`;

  return {
    id: String(obj.id ?? obj.documentId ?? obj.document_id ?? ''),
    type: docType,
    name,
    url,
    mimeType: strVal([obj], 'mimeType', 'mime_type', 'contentType'),
    size: typeof obj.size === 'number' ? obj.size : null,
    status: (strVal([obj], 'status') ?? 'draft').toLowerCase(),
    rejectionReason:
      strVal([obj], 'rejectionReason', 'rejection_reason', 'reason') ?? null,
    createdAt: strVal([obj], 'createdAt', 'created_at'),
  };
}

export function normalizeVendorStatus(raw: unknown): VendorStatusData {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const vendorObj =
    obj.vendor && typeof obj.vendor === 'object'
      ? (obj.vendor as Record<string, unknown>)
      : {};
  const sources = [obj, vendorObj];

  const kycRaw = (
    strVal(sources, 'kycStatus', 'kyc_status', 'status') ?? 'draft'
  ).toLowerCase();

  const docsRaw = Array.isArray(obj.documents)
    ? obj.documents
    : Array.isArray(obj.kycDocuments)
      ? obj.kycDocuments
      : Array.isArray(obj.kyc_documents)
        ? obj.kyc_documents
        : [];
  const documents = docsRaw.map(normalizeKycDocument);

  const documentRejections: Record<string, string> = {};
  const rejMapRaw =
    obj.documentRejections ?? obj.document_rejections ?? obj.docRejections;
  if (rejMapRaw && typeof rejMapRaw === 'object' && !Array.isArray(rejMapRaw)) {
    for (const [k, v] of Object.entries(rejMapRaw as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) {
        documentRejections[k] = v.trim();
      }
    }
  }
  for (const doc of documents) {
    if (doc.status === 'rejected' && doc.rejectionReason) {
      if (!documentRejections[doc.type]) {
        documentRejections[doc.type] = doc.rejectionReason;
      }
      if (doc.id && !documentRejections[doc.id]) {
        documentRejections[doc.id] = doc.rejectionReason;
      }
    }
  }

  const historyRaw = Array.isArray(obj.history) ? obj.history : [];
  const history: VendorStatusHistoryItem[] = historyRaw
    .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
    .map(h => ({
      status: String(h.status ?? ''),
      reason: typeof h.reason === 'string' ? h.reason : null,
      at: strVal([h], 'at', 'createdAt', 'created_at'),
      by: strVal([h], 'by', 'updatedBy', 'updated_by'),
    }));

  const stepsObj =
    obj.steps && typeof obj.steps === 'object'
      ? (obj.steps as Record<string, unknown>)
      : {};

  const businessType = strVal(sources, 'businessType', 'business_type') as
    | VendorBusinessType
    | undefined;

  const hasBusinessType =
    typeof obj.hasBusinessType === 'boolean'
      ? obj.hasBusinessType
      : typeof stepsObj.businessType === 'boolean'
        ? stepsObj.businessType
        : Boolean(businessType);

  const hasCompanyDetails =
    typeof obj.hasCompanyDetails === 'boolean'
      ? obj.hasCompanyDetails
      : typeof stepsObj.company === 'boolean'
        ? stepsObj.company
        : Boolean(strVal(sources, 'companyName', 'company_name', 'gstNumber', 'gst_number'));

  const hasSystems =
    typeof obj.hasSystems === 'boolean'
      ? obj.hasSystems
      : typeof stepsObj.systems === 'boolean'
        ? stepsObj.systems
        : Array.isArray(obj.systems) && obj.systems.length > 0;

  const hasBankDetails =
    typeof obj.hasBankDetails === 'boolean'
      ? obj.hasBankDetails
      : typeof stepsObj.bank === 'boolean'
        ? stepsObj.bank
        : Boolean(obj.bankAccount ?? obj.bank_account ?? obj.hasBank);

  const missingDocuments = Array.isArray(obj.missingDocuments)
    ? obj.missingDocuments.filter((x): x is string => typeof x === 'string')
    : Array.isArray(obj.missing_documents)
      ? obj.missing_documents.filter((x): x is string => typeof x === 'string')
      : undefined;

  return {
    kycStatus: kycRaw,
    businessType: businessType ?? null,
    hasBusinessType,
    hasCompanyDetails,
    hasSystems,
    hasBankDetails,
    suspended: Boolean(obj.suspended ?? vendorObj.suspended),
    rejectionReason:
      strVal(sources, 'rejectionReason', 'rejection_reason', 'reason') ?? null,
    documentRejections,
    documents,
    missingDocuments,
    incompleteStep:
      strVal(sources, 'incompleteStep', 'incomplete_step', 'nextStep', 'next_step') ??
      null,
    history,
    raw: obj,
  };
}

function normalizeVendorProfile(raw: unknown): VendorProfile {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const nested =
    obj.profile && typeof obj.profile === 'object'
      ? (obj.profile as Record<string, unknown>)
      : obj.vendor && typeof obj.vendor === 'object'
        ? (obj.vendor as Record<string, unknown>)
        : {};
  const sources = [obj, nested];

  const systemsRaw = obj.systems ?? nested.systems ?? obj.services;
  const systems = Array.isArray(systemsRaw)
    ? systemsRaw.filter((s): s is string => typeof s === 'string')
    : undefined;

  const galleryRaw = obj.gallery ?? nested.gallery ?? obj.projectImages;
  const gallery = Array.isArray(galleryRaw)
    ? galleryRaw
        .map(item => {
          if (typeof item === 'string') return { url: item };
          if (item && typeof item === 'object') {
            const rec = item as Record<string, unknown>;
            const url = strVal([rec], 'url', 'fileUrl', 'path');
            if (!url) return null;
            return {
              id: strVal([rec], 'id'),
              url,
              name: strVal([rec], 'name', 'fileName'),
            };
          }
          return null;
        })
        .filter((x): x is { id?: string; url: string; name?: string } => Boolean(x))
    : undefined;

  return {
    ...nested,
    ...obj,
    id: strVal(sources, 'id', 'vendorId', 'vendor_id'),
    userId: strVal(sources, 'userId', 'user_id'),
    businessType: strVal(sources, 'businessType', 'business_type') as
      | VendorBusinessType
      | undefined,
    companyName: strVal(sources, 'companyName', 'company_name', 'businessName'),
    gstNumber: strVal(sources, 'gstNumber', 'gst_number', 'gst'),
    panNumber: strVal(sources, 'panNumber', 'pan_number', 'pan'),
    address: strVal(sources, 'address', 'businessAddress', 'business_address'),
    city: strVal(sources, 'city'),
    state: strVal(sources, 'state'),
    pincode: strVal(sources, 'pincode'),
    experience:
      (obj.experience ?? nested.experience ?? obj.experienceYears ?? nested.experience_years) as
        | number
        | string
        | undefined,
    contactEmail: strVal(sources, 'contactEmail', 'contact_email', 'email', 'businessEmail'),
    mobileNumber: strVal(sources, 'mobileNumber', 'mobile_number', 'phone'),
    logoUrl: strVal(sources, 'logoUrl', 'logo_url', 'logo'),
    systems,
    gallery,
    rating: typeof obj.rating === 'number' ? obj.rating : typeof nested.rating === 'number' ? nested.rating : null,
    reviewsCount:
      typeof obj.reviewsCount === 'number'
        ? obj.reviewsCount
        : typeof obj.reviews_count === 'number'
          ? (obj.reviews_count as number)
          : null,
    kycStatus: strVal(sources, 'kycStatus', 'kyc_status'),
    language: strVal(sources, 'language'),
  };
}

// === Profile & Status Cache ===

let cachedStatus: VendorStatusData | null = null;
let cachedProfile: VendorProfile | null = null;

export function clearVendorCache(): void {
  cachedStatus = null;
  cachedProfile = null;
}

export function getCachedVendorStatus(): VendorStatusData | null {
  return cachedStatus;
}

export function getCachedVendorProfile(): VendorProfile | null {
  return cachedProfile;
}

// === Error Message Mapper ===

export function getVendorErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.code === 'NETWORK_ERROR' || err.status === 0) {
      return 'No internet connection. Please try again.';
    }
    if (err.status === 403) {
      const lower = (err.message || '').toLowerCase();
      if (lower.includes('pending') || lower.includes('kyc') || lower.includes('approv')) {
        return err.message;
      }
      return 'Your vendor account is suspended. Contact support.';
    }
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    return err.message || 'Something went wrong. Please try again.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

// === Onboarding Step Resolver ===

export type VendorOnboardingScreen =
  | 'role'
  | 'companyBusinessDetails'
  | 'selectSystems'
  | 'business'
  | 'bankAccount'
  | 'companyProfile'
  | 'submitted'
  | 'vendorKycDocuments'
  | 'vendorDashboard';

/**
 * Determines the first incomplete onboarding step from GET /vendor/status.
 */
export function resolveVendorOnboardingStep(
  status: VendorStatusData,
): VendorOnboardingScreen {
  if (status.kycStatus === 'approved' || status.kycStatus === 'submitted') {
    return 'vendorDashboard';
  }
  if (status.kycStatus === 'rejected') {
    return 'business';
  }

  const stepHint = status.incompleteStep?.toLowerCase();
  if (stepHint) {
    if (stepHint.includes('business_type') || stepHint === 'role') return 'role';
    if (stepHint.includes('company') && !stepHint.includes('profile')) {
      return 'companyBusinessDetails';
    }
    if (stepHint.includes('system')) return 'selectSystems';
    if (stepHint.includes('kyc') || stepHint.includes('doc')) return 'business';
    if (stepHint.includes('bank')) return 'bankAccount';
    if (stepHint.includes('profile') || stepHint.includes('submit')) {
      return 'companyProfile';
    }
  }

  if (!status.hasBusinessType) return 'role';
  if (!status.hasCompanyDetails) return 'companyBusinessDetails';

  const hasGst = status.documents.some(d => d.type === 'gst');
  const hasPan = status.documents.some(d => d.type === 'pan');
  if (!hasGst || !hasPan) return 'business';

  if (!status.hasBankDetails) return 'bankAccount';
  return 'companyProfile';
}

// === Phase R5 API Endpoints ===

// 1. PUT /vendor/business-type
export async function setBusinessType(
  type: VendorUiBusinessType,
): Promise<{ businessType: VendorBusinessType }> {
  const normalized = normalizeBusinessType(type);
  const res = await put<{ businessType?: VendorBusinessType; type?: VendorBusinessType }>(
    '/vendor/business-type',
    { type: normalized },
  );
  const resolved = res?.businessType ?? res?.type ?? normalized;
  if (cachedStatus) {
    cachedStatus = { ...cachedStatus, businessType: resolved, hasBusinessType: true };
  }
  return { businessType: resolved };
}

// 2. PUT /vendor/company
export async function updateCompany(
  payload: VendorCompanyPayload,
): Promise<VendorProfile> {
  const cleanGst = payload.gstNumber.trim().toUpperCase();
  const derivedPan =
    payload.panNumber?.trim().toUpperCase() ||
    (GSTIN_REGEX.test(cleanGst) ? cleanGst.slice(2, 12) : undefined);

  const body: Record<string, unknown> = {
    companyName: payload.companyName.trim(),
    gstNumber: cleanGst,
    ...(derivedPan ? { panNumber: derivedPan } : {}),
    address: payload.address.trim(),
    city: payload.city.trim(),
    state: payload.state.trim(),
    pincode: payload.pincode.trim(),
    contactEmail: payload.contactEmail.trim(),
    ...(payload.mobileNumber?.trim()
      ? { mobileNumber: payload.mobileNumber.trim() }
      : {}),
    ...(payload.experience !== undefined && payload.experience !== ''
      ? { experience: payload.experience }
      : {}),
  };

  const res = await put<unknown>('/vendor/company', body);
  const profile = normalizeVendorProfile(res);
  cachedProfile = { ...(cachedProfile ?? {}), ...profile };
  if (cachedStatus) {
    cachedStatus = { ...cachedStatus, hasCompanyDetails: true };
  }
  return profile;
}

// 3. PUT /vendor/bank (Onboarding primary bank — server masks account number, returns last4)
export async function updateOnboardingBank(
  payload: VendorBankPayload,
): Promise<VendorBankAccount> {
  const ifsc = payload.ifscCode.trim().toUpperCase();
  if (!IFSC_REGEX.test(ifsc)) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
      details: {
        ifscCode: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
        ifsc: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
      },
    });
  }

  // Never log payload.accountNumber
  const res = await put<unknown>('/vendor/bank', {
    accountNumber: payload.accountNumber.trim(),
    accountHolderName: payload.accountHolderName.trim(),
    ifscCode: ifsc,
    bankName: payload.bankName.trim(),
  });
  if (cachedStatus) {
    cachedStatus = { ...cachedStatus, hasBankDetails: true };
  }
  return normalizeBankAccount(res);
}

// 4. GET /vendor/bank-accounts (masked list)
export async function getBankAccounts(
  signal?: AbortSignal,
): Promise<VendorBankAccount[]> {
  const res = await get<unknown>('/vendor/bank-accounts', { signal });
  const list = Array.isArray(res)
    ? res
    : res && typeof res === 'object'
      ? ((res as Record<string, unknown>).accounts ??
          (res as Record<string, unknown>).bankAccounts ??
          (res as Record<string, unknown>).items ??
          [])
      : [];
  return Array.isArray(list) ? list.map(normalizeBankAccount) : [];
}

// 5. POST /vendor/bank-accounts
export async function addBankAccount(
  payload: VendorBankPayload,
): Promise<VendorBankAccount> {
  const ifsc = payload.ifscCode.trim().toUpperCase();
  if (!IFSC_REGEX.test(ifsc)) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
      details: {
        ifsc: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
        ifscCode: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
      },
    });
  }

  // Never log payload.accountNumber
  const res = await post<unknown>('/vendor/bank-accounts', {
    accountNumber: payload.accountNumber.trim(),
    accountHolderName: payload.accountHolderName.trim(),
    ifscCode: ifsc,
    bankName: payload.bankName.trim(),
  });
  return normalizeBankAccount(res);
}

// 6. PUT /vendor/bank-accounts/:id
export async function updateBankAccount(
  id: string,
  payload: Partial<VendorBankPayload>,
): Promise<VendorBankAccount> {
  const body: Record<string, unknown> = {};
  if (payload.accountNumber !== undefined) {
    body.accountNumber = payload.accountNumber.trim();
  }
  if (payload.accountHolderName !== undefined) {
    body.accountHolderName = payload.accountHolderName.trim();
  }
  if (payload.ifscCode !== undefined) {
    const ifsc = payload.ifscCode.trim().toUpperCase();
    if (!IFSC_REGEX.test(ifsc)) {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
        details: {
          ifsc: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
          ifscCode: 'Enter a valid 11-character IFSC code (e.g. HDFC0001354).',
        },
      });
    }
    body.ifscCode = ifsc;
  }
  if (payload.bankName !== undefined) {
    body.bankName = payload.bankName.trim();
  }

  const res = await put<unknown>(
    `/vendor/bank-accounts/${encodeURIComponent(id)}`,
    body,
  );
  return normalizeBankAccount(res);
}

// 7. PATCH /vendor/bank-accounts/:id/primary
export async function setPrimaryBankAccount(
  id: string,
): Promise<VendorBankAccount> {
  const res = await patch<unknown>(
    `/vendor/bank-accounts/${encodeURIComponent(id)}/primary`,
    {},
  );
  return normalizeBankAccount(res);
}

// 8. DELETE /vendor/bank-accounts/:id
export function deleteBankAccount(id: string): Promise<void> {
  return del<void>(`/vendor/bank-accounts/${encodeURIComponent(id)}`);
}

// 9. POST /vendor/kyc/documents (multipart 'file' + 'type'; pdf/jpg/png max 10MB)
export async function uploadKycDocument(
  type: VendorKycDocType,
  file: PickedFile,
): Promise<VendorKycDocument> {
  const validation = validateFile(file, {
    maxSizeBytes: KYC_MAX_BYTES,
    allowedTypes: KYC_ALLOWED_MIME_TYPES,
  });
  if (!validation.valid) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: validation.error || 'Only PDF, JPG, PNG files up to 10MB are allowed.',
      details: {
        [type]: validation.error || 'Only PDF, JPG, PNG files up to 10MB are allowed.',
      },
    });
  }

  const formData = buildFormData({ type }, { file });
  const res = await post<unknown>('/vendor/kyc/documents', undefined, {
    formData,
  });
  const doc = normalizeKycDocument(res);
  return {
    ...doc,
    type: doc.type || type,
    name: doc.name || file.name,
    size: doc.size ?? file.size ?? null,
  };
}

// 10. DELETE /vendor/kyc/documents/:id (draft/rejected only)
export function deleteKycDocument(id: string): Promise<void> {
  return del<void>(`/vendor/kyc/documents/${encodeURIComponent(id)}`);
}

// 11. POST /vendor/kyc/submit (422 if mandatory docs missing; also used to resubmit)
export async function submitKyc(): Promise<VendorStatusData> {
  const res = await post<unknown>('/vendor/kyc/submit', {});
  const normalized = normalizeVendorStatus(res);
  if (!res || (typeof res === 'object' && !('kycStatus' in res) && !('kyc_status' in res) && !('status' in res))) {
    normalized.kycStatus = 'submitted';
  }
  cachedStatus = normalized;
  return normalized;
}

// 12. GET /vendor/status
export async function getVendorStatus(
  signal?: AbortSignal,
): Promise<VendorStatusData> {
  const res = await get<unknown>('/vendor/status', { signal });
  const normalized = normalizeVendorStatus(res);
  cachedStatus = normalized;
  return normalized;
}

// 13. GET /vendor/profile
export async function getVendorProfile(
  signal?: AbortSignal,
): Promise<VendorProfile> {
  const res = await get<unknown>('/vendor/profile', { signal });
  const profile = normalizeVendorProfile(res);
  cachedProfile = profile;
  return profile;
}

// 14. PUT /vendor/profile
export async function updateVendorProfile(
  payload: VendorProfileUpdatePayload,
): Promise<VendorProfile> {
  const res = await put<unknown>('/vendor/profile', payload);
  const profile = normalizeVendorProfile(res);
  cachedProfile = { ...(cachedProfile ?? {}), ...profile };
  return cachedProfile;
}

// 15. GET /vendor/service-areas
export async function getServiceAreas(
  signal?: AbortSignal,
): Promise<VendorServiceAreas> {
  const res = await get<unknown>('/vendor/service-areas', { signal });
  const obj = (res && typeof res === 'object' ? res : {}) as Record<
    string,
    unknown
  >;
  const states = Array.isArray(obj.states)
    ? obj.states.filter((s): s is string => typeof s === 'string')
    : [];
  const citiesRaw = Array.isArray(obj.cities) ? obj.cities : [];
  const cities: VendorServiceCity[] = citiesRaw
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
    .map(c => ({
      state: String(c.state ?? ''),
      city: String(c.city ?? c.name ?? ''),
    }))
    .filter(c => Boolean(c.city));
  const pincodes = Array.isArray(obj.pincodes)
    ? obj.pincodes.filter((p): p is string => typeof p === 'string')
    : undefined;
  const radiusKm =
    typeof obj.radiusKm === 'number'
      ? obj.radiusKm
      : typeof obj.radius_km === 'number'
        ? (obj.radius_km as number)
        : undefined;
  return { states, cities, pincodes, radiusKm };
}

// 16. PUT /vendor/service-areas
export async function updateServiceAreas(
  payload: VendorServiceAreas,
): Promise<VendorServiceAreas> {
  const res = await put<unknown>('/vendor/service-areas', payload);
  const obj = (res && typeof res === 'object' ? res : {}) as Record<
    string,
    unknown
  >;
  return {
    states: Array.isArray(obj.states)
      ? (obj.states as string[])
      : payload.states,
    cities: Array.isArray(obj.cities)
      ? (obj.cities as VendorServiceCity[])
      : payload.cities,
    pincodes: Array.isArray(obj.pincodes)
      ? (obj.pincodes as string[])
      : payload.pincodes,
    radiusKm:
      typeof obj.radiusKm === 'number' ? obj.radiusKm : payload.radiusKm,
  };
}

// 17. GET /vendor/brands
export async function getBrands(signal?: AbortSignal): Promise<VendorBrands> {
  const res = await get<unknown>('/vendor/brands', { signal });
  const obj = (res && typeof res === 'object' ? res : {}) as Record<
    string,
    unknown
  >;
  const source =
    obj.brands && typeof obj.brands === 'object' && !Array.isArray(obj.brands)
      ? (obj.brands as Record<string, unknown>)
      : obj;

  const toStrArray = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

  return {
    panels: toStrArray(source.panels ?? source.panel),
    inverters: toStrArray(source.inverters ?? source.inverter),
    cables: toStrArray(source.cables ?? source.cable),
    batteries: toStrArray(source.batteries ?? source.battery),
  };
}

// 18. PUT /vendor/brands
export async function updateBrands(
  payload: Partial<VendorBrands>,
): Promise<VendorBrands> {
  const res = await put<unknown>('/vendor/brands', payload);
  const obj = (res && typeof res === 'object' ? res : {}) as Record<
    string,
    unknown
  >;
  const toStrArray = (v: unknown, fallback: string[] = []): string[] =>
    Array.isArray(v)
      ? v.filter((x): x is string => typeof x === 'string')
      : fallback;
  return {
    panels: toStrArray(obj.panels, payload.panels),
    inverters: toStrArray(obj.inverters, payload.inverters),
    cables: toStrArray(obj.cables, payload.cables),
    batteries: toStrArray(obj.batteries, payload.batteries),
  };
}

// 19. PUT /vendor/language
export async function updateVendorLanguage(
  language: string,
): Promise<{ language: string }> {
  const res = await put<{ language?: string }>('/vendor/language', {
    language,
  });
  if (cachedProfile) {
    cachedProfile = { ...cachedProfile, language: res?.language ?? language };
  }
  return { language: res?.language ?? language };
}

// 20. GET /vendor/saved-opportunities
// Canonical endpoint for Vendor saved opportunities list (POST/DELETE alias ignored).
export function getSavedOpportunitiesRaw(
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<PagedResult<Record<string, unknown>>> {
  return getPaged<Record<string, unknown>>('/vendor/saved-opportunities', {
    query: { page, limit },
    auth: true,
    signal,
  });
}

// === Dispute functions for Vendor (Phase R13) ===

/**
 * GET /vendor/disputes - Vendor disputes list.
 */
export function getVendorDisputes(): Promise<{
  success: boolean;
  disputes: any[];
  meta?: any;
}> {
  return get('/vendor/disputes', { auth: true });
}

/**
 * POST /vendor/disputes/:id/resolve - Vendor resolve dispute.
 */
export function resolveVendorDispute(
  disputeId: string,
): Promise<{
  success: boolean;
  dispute?: any;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(
    `/vendor/disputes/${encodeURIComponent(disputeId)}/resolve`,
    {},
    { auth: true },
  );
}

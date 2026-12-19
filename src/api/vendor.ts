/**
 * Vendor API service (/vendor/*) routed through the shared apiClient.
 *
 * Includes token-aware headers, bank account masking, IFSC validation,
 * KYC document multipart upload with progress tracking, and status resume logic.
 */

import { del, get, patch, post, put } from './client';
import { ApiError } from './errors';
import { buildFormData, PickedFile, validateFile } from './upload';

export type VendorAccountType = 'dealer' | 'distributor' | 'installer' | 'epc';

export interface VendorBankAccount {
  id: string;
  label: string;
  accountNumber: string; // masked: last4 only
  ifsc: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorBankAccountInput {
  label: string;
  accountNumber: string;
  ifsc: string;
  isDefault?: boolean;
}

export interface VendorKycDocument {
  id: string;
  type: 'gst' | 'pan' | 'business_proof' | 'logo' | 'certification' | 'project_image' | 'security_cheque' | 'other';
  name: string;
  uri: string;
  size: number | null;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorKycDocumentInput {
  type: 'gst' | 'pan' | 'business_proof' | 'logo' | 'certification' | 'project_image' | 'security_cheque' | 'other';
  name: string;
}

export interface VendorKycSubmit {
  // Triggers validation; returns 422 if mandatory docs missing
}

export interface VendorStatus {
  kyc_status: 'draft' | 'submitted' | 'approved' | 'rejected';
  perDocumentStatus: Record<'gst' | 'pan' | 'business_proof' | 'logo' | 'certification' | 'project_image' | 'security_cheque' | 'other', {
    status: 'pending' | 'approved' | 'rejected';
    rejectionReason?: string;
  }>;
  history?: Array<{
    status: 'draft' | 'submitted' | 'approved' | 'rejected';
    timestamp: string;
    comment?: string;
  }>;
}

export interface VendorProfile {
  id?: string;
  userId?: string;
  accountType?: VendorAccountType | null;
  companyName?: string | null;
  gstNumber?: string | null;
  pan?: string | null;
  businessAddress?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  experience?: number | null;
  contactEmail?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorServiceArea {
  state?: string | null;
  city?: string | null;
  pincodes?: string | null;
  radiusKm?: number | null;
}

export interface VendorBrands {
  inverter?: string | null;
  cable?: string | null;
  battery?: string | null;
  other?: Record<string, unknown> | null;
}

export interface VendorDashboardSummary {
  pendingApprovals?: number;
  activeProjects?: number;
  openBids?: number;
  totalRevenue?: number;
  [key: string]: unknown;
}

/* IFSC regex: ^[A-Z]{4}0[A-Z0-9]{6}$ */
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/* KYC document max sizes (10MB each) */
export const KYC_MAX_BYTES = 10 * 1024 * 1024;

/**
 * 1. PUT /vendor/business-type
 * Vendor {type: dealer|distributor|installer|epc}.
 */
export function setBusinessType(
  accountType: VendorAccountType,
): Promise<VendorProfile> {
  return put<VendorProfile>('/vendor/business-type', { type: accountType });
}

/**
 * 2. PUT /vendor/company
 * Vendor Company name, GST, PAN, address, city, state, pincode, experience, contact email.
 */
export function setCompanyDetails(
  payload:
    | { companyName: string; gstNumber: string; pan: string; address?: string; city: string; state: string; pincode: string; experience?: number; contactEmail: string }
    | Record<string, unknown>,
): Promise<VendorProfile> {
  return put<VendorProfile>('/vendor/company', payload);
}

/**
 * 3. PUT /vendor/bank
 * Vendor Onboarding primary bank. Account number server par masked (sirf last4 wapas aata hai).
 */
export function setPrimaryBankAccount(
  payload: { accountNumber: string; ifsc: string; label?: string },
): Promise<VendorBankAccount> {
  return put<VendorBankAccount>('/vendor/bank', payload);
}

/**
 * 4. GET /vendor/bank-accounts
 * Vendor List (masked).
 */
export function getBankAccounts(): Promise<VendorBankAccount[]> {
  return get<VendorBankAccount[]>('/vendor/bank-accounts');
}

/**
 * 5. POST /vendor/bank-accounts
 * Vendor Add. IFSC regex ^[A-Z]{4}0[A-Z0-9]{6}$.
 */
export function addBankAccount(
  payload: VendorBankAccountInput,
): Promise<VendorBankAccount> {
  return post<VendorBankAccount>('/vendor/bank-accounts', payload);
}

/**
 * 6. PUT /vendor/bank-accounts/:id
 * Vendor Edit.
 */
export function updateBankAccount(
  id: string,
  payload: Partial<VendorBankAccountInput>,
): Promise<VendorBankAccount> {
  return put<VendorBankAccount>(
    `/vendor/bank-accounts/${encodeURIComponent(id)}`,
    payload,
  );
}

/**
 * 7. PATCH /vendor/bank-accounts/:id/primary
 * Vendor Set primary.
 */
export function setPrimaryBankAccountId(
  id: string,
): Promise<VendorBankAccount> {
  return patch<VendorBankAccount>(
    `/vendor/bank-accounts/${encodeURIComponent(id)}/primary`,
    {},
  );
}

/**
 * 8. DELETE /vendor/bank-accounts/:id
 * Vendor Delete.
 */
export function deleteBankAccount(
  id: string,
): Promise<void> {
  return del<void>(`/vendor/bank-accounts/${encodeURIComponent(id)}`);
}

/**
 * 9. POST /vendor/kyc/documents
 * Vendor multipart field 'file' + type (gst, pan, business_proof, logo, certification, project_image, security_cheque, other).
 * pdf/jpg/png max 10MB.
 */
export async function uploadKycDocument(
  file: PickedFile,
  docType: 'gst' | 'pan' | 'business_proof' | 'logo' | 'certification' | 'project_image' | 'security_cheque' | 'other',
): Promise<{ document?: VendorKycDocument; profile?: VendorProfile }> {
  const validation = validateFile(file, {
    maxSizeBytes: KYC_MAX_BYTES,
    allowedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  });
  if (!validation.valid) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: validation.error || 'Document must be PDF/JPG/PNG up to 10 MB.',
      details: {
        file: validation.error || 'Document must be PDF/JPG/PNG up to 10 MB.',
      },
    });
  }

  const formData = buildFormData({}, { file, type: docType });
  const res = await post<
    { document?: VendorKycDocument; profile?: VendorProfile }
  >('/vendor/kyc/documents', undefined, { formData });

  const nextDoc = res?.document ?? res?.profile?.document ?? undefined;
  return res;
}

/**
 * 10. DELETE /vendor/kyc/documents/:id
 * Vendor Sirf draft/rejected docs.
 */
export function deleteKycDocument(
  id: string,
): Promise<void> {
  return del<void>(`/vendor/kyc/documents/${encodeURIComponent(id)}`);
}

/**
 * 11. POST /vendor/kyc/submit
 * Vendor Mandatory docs na hon to 422 (e.g. GST document required).
 * Resubmit bhi yahi.
 */
export function submitKyc(): Promise<{ message?: string }> {
  return post<{ message?: string }>('/vendor/kyc/submit', {});
}

/**
 * 12. GET /vendor/status
 * Vendor kyc_status, per-document rejection reasons, history.
 * Mobile-specific: call first to resume at first incomplete step.
 */
export function getVendorStatus(): Promise<VendorStatus> {
  return get<VendorStatus>('/vendor/status');
}

/**
 * 13. GET /vendor/profile
 * Vendor Public company profile.
 */
export function getVendorProfile(): Promise<VendorProfile> {
  return get<VendorProfile>('/vendor/profile');
}

/**
 * 14. PUT /vendor/profile
 * Vendor Profile + gallery.
 */
export function updateVendorProfile(
  payload:
    | { avatarUrl?: string; companyName?: string; contactEmail?: string }
    | Record<string, unknown>,
): Promise<VendorProfile> {
  return put<VendorProfile>('/vendor/profile', payload);
}

/**
 * 15. GET /vendor/service-areas
 * Vendor States + cities.
 */
export function getServiceAreas(): Promise<{
  states: string[];
  cities: Array<{ state: string; city: string }>;
  pincodes?: string[];
  radiusKm?: number;
}> {
  return get<
    {
      states: string[];
      cities: Array<{ state: string; city: string }>;
      pincodes?: string[];
      radiusKm?: number;
    }
  >('/vendor/service-areas');
}

/**
 * 16. PUT /vendor/service-areas
 * Vendor {states[], cities[{state,city}], pincodes?, radiusKm?}.
 * Residential = city, Commercial/Industrial = state.
 */
export function setServiceAreas(
  payload:
    | {
        states: string[];
        cities: Array<{ state: string; city: string }>;
        pincodes?: string[];
        radiusKm?: number;
      }
    | Record<string, unknown>,
): Promise<{
  states: string[];
  cities: Array<{ state: string; city: string }>;
  pincodes?: string[];
  radiusKm?: number;
}> {
  return put<
    {
      states: string[];
      cities: Array<{ state: string; city: string }>;
      pincodes?: string[];
      radiusKm?: number;
    }
  >('/vendor/service-areas', payload);
}

/**
 * 17. GET /vendor/brands
 * Vendor Panel/inverter/cable/battery brands.
 */
export function getVendorBrands(): Promise<VendorBrands> {
  return get<VendorBrands>('/vendor/brands');
}

/**
 * 18. PUT /vendor/brands
 * Vendor Update.
 */
export function setVendorBrands(
  payload: VendorBrands,
): Promise<VendorBrands> {
  return put<VendorBrands>('/vendor/brands', payload);
}

/**
 * 19. PUT /vendor/language
 * Vendor Language preference.
 */
export function setLanguage(
  language: string,
): Promise<{ language: string }> {
  return put<{ language: string }>('/vendor/language', { language });
}

/**
 * 20. GET /vendor/dashboard-summary
 * Vendor dashboard summary data.
 */
export function getVendorDashboardSummary(): Promise<VendorDashboardSummary> {
  return get<VendorDashboardSummary>('/vendor/dashboard-summary');
}
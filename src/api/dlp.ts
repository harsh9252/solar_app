/**
 * DLP API service (/dlp/*) — Defect Liability Period requests and management.
 *
 * Covers: DLP records, requests, vendor review/respond/resolve, customer confirm/reject.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, patch } from './client';
import { buildFormData, PickedFile } from './upload';
import { ApiError } from './errors';

export type DlpStatus = 'open' | 'in_progress' | 'resolved' | 'escalated' | 'genuine' | 'fraud';

export interface DlpRecord {
  id: string;
  projectCode: string;
  status: DlpStatus;
  daysLeft?: number;
  raisedDate: string;
  vendorResponseDeadline?: string;
  vendorReviewedAt?: string;
  customerResolved?: boolean;
  customerRejected?: {
    reason: string;
    rejectedAt: string;
  };
  vendorNotes?: string;
}

export interface DlpRequest {
  id: string;
  projectCode: string;
  status: 'new' | 'progress' | 'resolved';
  issue: string;
  timeLeft?: string;
  reviewedAt?: string;
}

export interface DlpVendorResponse {
  status: 'in_progress' | 'resolved';
  note: string;
  files?: PickedFile[];
  photos?: PickedFile[];
}

export interface DlpCustomerResolution {
  resolved: boolean;
  reason?: string;
}

export interface DlpRecordListItem {
  id: string;
  projectCode: string;
  status: DlpStatus;
  daysLeft?: number;
  raisedDate: string;
}

export interface DlpRequestListItem {
  id: string;
  projectCode: string;
  status: 'new' | 'progress' | 'resolved';
  issue: string;
  timeLeft?: string;
}

// === 1. GET /dlp/records ===
// Customer USE. DLP validity, days left per completed project.
// Alias: /dlp/projects

export function getDlpRecords(): Promise<{
  success: boolean;
  records: DlpRecordListItem[];
  meta?: any;
}> {
  return get('/dlp/records', { auth: true });
}

// === 2. GET /dlp/requests ===
// Customer/Vendor My DLP requests.

export function getDlpRequests(): Promise<{
  success: boolean;
  requests: DlpRequestListItem[];
  meta?: any;
}> {
  return get('/dlp/requests', { auth: true });
}

// === 3. GET /dlp/requests/:id ===
// Customer/Vendor Detail.

export function getDlpRequestDetail(
  requestId: string,
): Promise<{
  success: boolean;
  request?: DlpRequest;
  error?: { code: string; message: string; details: unknown };
}> {
  return get(`/dlp/requests/${encodeURIComponent(requestId)}`, { auth: true });
}

// === 4. POST /dlp/requests ===
// Customer multipart: projectCode, description, files[]/attachments[]/photos[]. Only inside DLP window (12 months).

export function raiseDlpRequest(
  options: {
    projectCode: string;
    description: string;
    files?: PickedFile[];
    attachments?: PickedFile[];
    photos?: PickedFile[];
  },
): Promise<{
  success: boolean;
  request?: DlpRequest;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({
    projectCode: options.projectCode,
    description: options.description,
  }, { files: options.files, attachments: options.attachments, photos: options.photos });
  return post<{
    success: boolean;
    request?: DlpRequest;
    error?: { code: string; message: string; details: unknown };
  }>(
    '/dlp/requests',
    undefined,
    { formData, auth: true },
  );
}

// === 5. PATCH /dlp/requests/:id/review ===
// Vendor Vendor acknowledges/reviews.

export function reviewDlpRequest(
  requestId: string,
): Promise<{
  success: boolean;
  request?: DlpRequest;
  error?: { code: string; message: string; details: unknown };
}> {
  return patch(`/dlp/requests/${encodeURIComponent(requestId)}/review`, {}, { auth: true });
}

// === 6. POST /dlp/requests/:id/respond ===
// Vendor {status:in_progress|resolved, note} + files/photos.
// Deadline = dlp_vendor_response_hours from settings.

export function respondDlpRequest(
  requestId: string,
  options: {
    status: 'in_progress' | 'resolved';
    note: string;
    files?: PickedFile[];
    photos?: PickedFile[];
  },
): Promise<{
  success: boolean;
  request?: DlpRequest;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({}, { files: options.files, photos: options.photos });
  return post<{
    success: boolean;
    request?: DlpRequest;
    error?: { code: string; message: string; details: unknown };
  }>(
    `/dlp/requests/${encodeURIComponent(requestId)}/respond`,
    undefined,
    { formData, auth: true },
  );
}

// === 7. POST /dlp/requests/:id/resolve ===
// Vendor multipart files/photos (max 10).

export function resolveDlpRequest(
  requestId: string,
): Promise<{
  success: boolean;
  request?: DlpRequest;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/dlp/requests/${encodeURIComponent(requestId)}/resolve`, {}, { auth: true });
}

// === 8. POST /dlp/requests/:id/confirm ===
// Customer Resolution accept.

export function confirmDlpResolution(
  requestId: string,
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  return post<{
    success: boolean;
    error?: { code: string; message: string; details: unknown };
  }>(
    `/dlp/requests/${encodeURIComponent(requestId)}/confirm`,
    {},
    { auth: true },
  );
}

// === 9. POST /dlp/requests/:id/reject-resolution ===
// Customer Reject (reason).

export function rejectDlpResolution(
  requestId: string,
  reason: string,
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  return post<{
    success: boolean;
    error?: { code: string; message: string; details: unknown };
  }>(
    `/dlp/requests/${encodeURIComponent(requestId)}/reject-resolution`,
    { reason },
    { auth: true },
  );
}

export type { 
  DlpStatus, 
  DlpRecord, 
  DlpRequest, 
  DlpVendorResponse, 
  DlpCustomerResolution, 
  DlpRecordListItem, 
  DlpRequestListItem, 
  RaiseDlpRequestOptions,
  DlpVendorResponse,
  DlpCustomerResolution
};

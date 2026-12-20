/**
 * Completion API service (/completion/*) — Project completion & OTP flow.
 *
 * Covers: completion requests, OTP verification, withhold, and status checks.
 * Server-side access control applies (vendor can request, customer verifies).
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, put, del } from './client';
import { buildFormData, PickedFile } from './upload';
import { ApiError } from './errors';
import { getSettings } from './public';

export type CompletionStatus =
  | 'pending_request'
  | 'otp_pending'
  | 'completed'
  | 'withheld'
  | 'issue_raised';

export interface CompletionRequest {
  code: string;
  note?: string;
  photos?: PickedFile[];
  documents?: PickedFile[];
  files?: PickedFile[];
}

export interface CompletionOTP {
  otp: string;
  attempts: number;
  maxAttempts: number;
  isLocked: boolean;
  cooldownSeconds?: number;
}

export interface CompletionDetail {
  code: string;
  status: CompletionStatus;
  otp?: CompletionOTP;
  photos: Array<{ id: string; name: string; url: string; uploader: 'customer' | 'vendor' }>;
  documents: Array<{ id: string; name: string; type: string; url: string; uploader: 'customer' | 'vendor' }>;
  dlpStarted: boolean;
  vendorNote?: string;
}

export interface Review {
  id: string;
  projectCode: string;
  overallRating: number;
  vendorRating: number;
  installationQuality: number;
  professionalism: number;
  timelineRating: number;
  platformRating: number;
  comment: string;
  photos: string[];
  createdAt: string;
  vendorReply?: string;
}

export interface ReviewSubmission {
  projectCode: string;
  overallRating: number;
  vendorRating: number;
  installationQuality: number;
  professionalism: number;
  timelineRating: number;
  platformRating: number;
  comment: string;
  photos: PickedFile[];
}

export interface VendorReview {
  id: string;
  projectCode: string;
  overallRating: number;
  vendorRating: number;
  installationQuality: number;
  professionalism: number;
  timelineRating: number;
  platformRating: number;
  comment: string;
  createdAt: string;
}

type CompletionCode = string;

// === 1. POST /completion/:code/request ===
// Vendor multipart: photos[], documents[], files[] + note.

export function requestCompletion(
  code: CompletionCode,
  note: string,
  photos?: PickedFile[],
  documents?: PickedFile[],
  files?: PickedFile[],
): Promise<{ success: boolean; completion: CompletionDetail }> {
  const formData = buildFormData({ note }, { photos, documents, files });
  return post<{ success: boolean; completion: CompletionDetail }>(
    `/completion/${encodeURIComponent(code)}/request`,
    undefined,
    { formData, auth: true },
  );
}

// === 2. POST /completion/:code/resend ===
// Vendor Resend OTP (cooldown).

export function resendOTP(code: CompletionCode): Promise<{ success: boolean; otp: CompletionOTP }> {
  return post<{ success: boolean; otp: CompletionOTP }>(
    `/completion/${encodeURIComponent(code)}/resend`,
    {},
    { auth: true },
  );
}

// === 3. POST /completion/:code/verify ===
// Vendor {otp}. Max attempts lock. Success: project completed + DLP starts.

export function verifyOTP(
  code: CompletionCode,
  otp: string,
): Promise<{ success: boolean; completion: CompletionOTP; projectCompleted: boolean }> {
  return post<{ success: boolean; completion: CompletionOTP; projectCompleted: boolean }>(
    `/completion/${encodeURIComponent(code)}/verify`,
    { otp },
    { auth: true },
  );
}

// === 4. POST /completion/:code/withhold ===
// Customer {reason}. Project open rehta hai, issue raise option.

export function withholdCompletion(
  code: CompletionCode,
  reason: string,
): Promise<{ success: boolean; completion: CompletionOTP; issueRaised: boolean }> {
  return post<{ success: boolean; completion: CompletionOTP; issueRaised: boolean }>(
    `/completion/${encodeURIComponent(code)}/withhold`,
    { reason },
    { auth: true },
  );
}

// === 5. GET /completion/:code ===
// Customer/Vend Completion photos, docs, OTP status.

export function getCompletionDetail(code: CompletionCode): Promise<CompletionDetail> {
  return get<CompletionDetail>(`/completion/${encodeURIComponent(code)}`, {
    auth: true,
  });
}

// === 6. GET /reviews/vendor/:vendorId ===
// Optional Vendor reviews & ratings.

export function getVendorReviews(vendorId: string): Promise<{
  averageRating: number;
  totalReviews: number;
  reviews: Array<Review>;
}> {
  return get<{
    averageRating: number;
    totalReviews: number;
    reviews: Array<Review>;
  }>(`/reviews/vendor/${encodeURIComponent(vendorId)}`, {
    auth: true,
  });
}

// === 7. GET /reviews/mine ===
// Customer My reviews.

export function getMyReviews(): Promise<{
  averageRating: number;
  totalReviews: number;
  reviews: Array<Review>;
}> {
  return get<{
    averageRating: number;
    totalReviews: number;
    reviews: Array<Review>;
  }>(`/reviews/mine`, {
    auth: true,
  });
}

// === 8. GET /reviews/project/:code ===
// Any auth Project review.

export function getProjectReview(code: string): Promise<Review | null> {
  return get<Review>(`/reviews/project/${encodeURIComponent(code)}`, {
    auth: true,
  });
}

// === 9. POST /reviews ===
// Customer multipart: projectCode, overall, vendorRating,
// installationQuality, professionalism, timeline,
// platformRating, comment, photos[] (max 5). Only after completed, once.

export function submitReview(
  submission: Submission,
): Promise<Review> {
  return post<Review>('/reviews', submission, { auth: true });
}

type Submission = {
  projectCode: string;
  overallRating: number;
  vendorRating: number;
  installationQuality: number;
  professionalism: number;
  timelineRating: number;
  platformRating: number;
  comment: string;
  photos: PickedFile[];
};

// === 10. PUT /reviews/:id ===
// Customer Edit within edit window.

export function editReview(
  reviewId: string,
  overallRating: number,
): Promise<Review> {
  return put<Review>(`/reviews/${encodeURIComponent(reviewId)}`, {
    overallRating,
  }, { auth: true });
}

// === 10. POST /reviews/:id/reply ===
// Vendor (approved) One reply.

export function replyReview(
  reviewId: string,
  reply: string,
): Promise<Review> {
  return post<Review>(`/reviews/${encodeURIComponent(reviewId)}/reply`, { reply }, { auth: true });
}

// === 11. POST /vendor/reviews ===
// Vendor Vendor's own reviews list.

export function getVendorOwnReviews(): Promise<{
  averageRating: number;
  totalReviews: number;
  reviews: Array<Review>;
}> {
  return get<{
    averageRating: number;
    totalReviews: number;
    reviews: Array<Review>;
  }>(`/vendor/reviews`, { auth: true });
}
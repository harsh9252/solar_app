/**
 * Reviews API service (/reviews/*) — Customer and Vendor reviews.
 *
 * Covers: project reviews, vendor reviews, replies, and edit window.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, put, del } from './client';
import { ApiError } from './errors';

export type Review = {
  id: string;
  projectCode?: string;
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

export type VendorReview = {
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
};

export type CustomerReview = {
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
};

export interface ReviewSubmission {
  projectCode: string;
  overallRating: number;
  vendorRating: number;
  installationQuality: number;
  professionalism: number;
  timelineRating: number;
  platformRating: number;
  comment: string;
  photos: string[];
}

export interface ReviewQuery {
  projectCode?: string;
}

// === 1. GET /reviews/vendor/:vendorId ===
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

// === 2. GET /reviews/mine ===
// Customer My reviews.

export function getMyReviews(): Promise<{
  averageRating: number;
  totalReviews: number;
  reviews: Array<CustomerReview>;
}> {
  return get<{
    averageRating: number;
    totalReviews: number;
    reviews: Array<CustomerReview>;
  }>(`/reviews/mine`, {
    auth: true,
  });
}

// === 3. GET /reviews/project/:code ===
// Any auth Project review.

export function getProjectReview(code: string): Promise<CustomerReview | null> {
  return get<CustomerReview>(`/reviews/project/${encodeURIComponent(code)}`, {
    auth: true,
  });
}

// === 3. POST /reviews ===
// Customer multipart: projectCode, overall, vendorRating,
// installationQuality, professionalism, timeline,
// platformRating, comment, photos[] (max 5). Only after completed, once.

export function submitReview(
  submission: Submission,
): Promise<CustomerReview> {
  return post<CustomerReview>('/reviews', submission, { auth: true });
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
  photos: string[];
}

// === 3. PUT /reviews/:id ===
// Customer Edit within edit window.

export function editReview(
  reviewId: string,
  overallRating: number,
): Promise<CustomerReview> {
  return put<CustomerReview>(`/reviews/${encodeURIComponent(reviewId)}`, {
    overallRating,
  }, { auth: true });
}

// === 4. POST /reviews/:id/reply ===
// Vendor (approved) One reply.

export function replyReview(
  reviewId: string,
  reply: string,
): Promise<CustomerReview> {
  return post<CustomerReview>(`/reviews/${encodeURIComponent(reviewId)}/reply`, { reply }, { auth: true });
}

// === 5. POST /vendor/reviews ===
// Vendor Vendor's own reviews list.

export function getVendorOwnReviews(): Promise<{
  averageRating: number;
  totalReviews: number;
  reviews: Array<VendorReview>;
}> {
  return get<{
    averageRating: number;
    totalReviews: number;
    reviews: Array<VendorReview>;
  }>(`/vendor/reviews`, { auth: true });
}
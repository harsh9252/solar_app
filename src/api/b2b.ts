/**
 * B2B API service (/b2b/*) — Business-to-Business marketplace.
 *
 * Covers: vendor profile, listings, requirements, bids, orders, and reports.
 * Access control: Vendor+KYC approved users only. Customer role receives 403.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, put, del } from './client';
import { buildFormData, PickedFile } from './upload';
import { ApiError } from './errors';

export type B2BMode = 'dealer' | 'distributor' | 'manufacturer';

export interface B2BProfile {
  id: string;
  userId: string;
  businessName: string;
  businessType: 'dealer' | 'distributor' | 'manufacturer';
  kycStatus: 'pending' | 'approved' | 'rejected';
  storeFilter: string; // Store ID for store-scoped employees
  eligibility: {
    canList: boolean;
    canPlaceBids: boolean;
    canFinalize: boolean;
  };
}

export interface B2BListing {
  id: string;
  vendorId: string;
  title: string;
  description: string;
  imageUrl?: string;
  status: 'active' | 'expired';
  createdAt: string;
  expiresAt: string;
  category: string;
  mode: B2BMode;
}

export interface B2BListingForm {
  title: string;
  description: string;
  image?: PickedFile;
}

export interface B2BRequirement {
  id: string;
  product: string;
  area: string;
  mode: B2BMode;
  status: 'pending' | 'saved' | 'bidding' | 'finalized';
  dealerId: string;
  distributorId?: string;
  manufacturerId?: string;
  bids: B2BBid[];
  saved: boolean;
}

export interface B2BBid {
  id: string;
  userId: string;
  amount: number;
  files: PickedFile[];
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface B2BOrder {
  id: string;
  requirementId: string;
  buyerId: string;
  sellerId: string;
  status: 'pending' | 'paying' | 'paid' | 'disputed' | 'cancelled';
  totalAmount: number;
  createdAt: string;
  paidAt?: string;
}

export interface B2BReport {
  id: string;
  type: 'issue' | 'dispute' | 'feedback';
  title: string;
  description: string;
  reporterId: string;
  relatedId: string; // requirementId, bidId, orderId
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface B2BModeSwitch {
  mode: B2BMode | null;
  eligible: boolean;
}

// === 1. GET /b2b/profile ===
// Vendor+KYC B2B profile; toggle sirf verified business users.

export function getB2BProfile(): Promise<{
  success: boolean;
  profile?: B2BProfile;
  error?: { code: string; message: string; details: unknown };
}> {
  return get('/b2b/profile', { auth: true });
}

// === 2. GET /b2b/listings ===
// Vendor+KYC Open board: Available / Wanted posts.

export function getB2BListings(
  status?: 'available' | 'wanted',
): Promise<{
  success: boolean;
  listings: B2BListing[];
  meta?: any;
}> {
  const params: any = {};
  if (status) params.status = status;
  return get('/b2b/listings', { auth: true, params });
}

// === 3. POST /b2b/listings ===
// Vendor+KYC multipart 'image'. Auto-expire 7 days (setting).

export function createB2BListing(
  form: B2BListingForm,
): Promise<{
  success: boolean;
  listing?: B2BListing;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({ title: form.title, description: form.description }, { image: form.image });
  return post('/b2b/listings', undefined, { formData, auth: true });
}

// === 4. PUT /b2b/listings/:id ===
// Vendor+KYC multipart 'image'.

export function updateB2BListing(
  listingId: string,
  form: B2BListingForm,
): Promise<{
  success: boolean;
  listing?: B2BListing;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({ title: form.title, description: form.description }, { image: form.image });
  return put(`/b2b/listings/${encodeURIComponent(listingId)}`, undefined, { formData, auth: true });
}

// === 5. DELETE /b2b/listings/:id ===
// Vendor+KYC Poster delete anytime.

export function deleteB2BListing(
  listingId: string,
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  return del(`/b2b/listings/${encodeURIComponent(listingId)}`, { auth: true });
}

// === 6. GET /b2b/requirements ===
// Vendor+KYC Opportunities by product + area.

export function getB2BRequirements(): Promise<{
  success: boolean;
  requirements: B2BRequirement[];
  meta?: any;
}> {
  return get('/b2b/requirements', { auth: true });
}

// === 7. POST /b2b/requirements ===
// Vendor+KYC multipart files (max 10). Dealer->Distributor,
// Distributor->Manufacturer only.

export function createB2BRequirement(
  requirement: B2BRequirement,
): Promise<{
  success: boolean;
  requirement?: B2BRequirement;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData(
    { product: requirement.product, area: requirement.area, mode: requirement.mode },
    { files: requirement.files }
  );
  return post('/b2b/requirements', undefined, { formData, auth: true });
}

// === 8. GET /b2b/requirements/:id ===
// Vendor+KYC Detail.

export function getB2BRequirement(
  requirementId: string,
): Promise<{
  success: boolean;
  requirement?: B2BRequirement;
  error?: { code: string; message: string; details: unknown };
}> {
  return get(`/b2b/requirements/${encodeURIComponent(requirementId)}`, { auth: true });
}

// === 9. POST /b2b/requirements/:id/save ===
// Vendor+KYC Save.

export function saveB2BRequirement(
  requirementId: string,
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/b2b/requirements/${encodeURIComponent(requirementId)}/save`, {}, { auth: true });
}

// === 10. DELETE /b2b/requirements/:id/save ===
// Vendor+KYC Unsave.

export function unsaveB2BRequirement(
  requirementId: string,
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  return del(`/b2b/requirements/${encodeURIComponent(requirementId)}/save`, { auth: true });
}

// === 11. POST /b2b/requirements/:id/bids ===
// Vendor+KYC Submit bid, files max 10.

export function submitB2BBid(
  requirementId: string,
  bid: B2BBid,
): Promise<{
  success: boolean;
  bid?: B2BBid;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({ amount: String(bid.amount) }, { files: bid.files });
  return post(`/b2b/requirements/${encodeURIComponent(requirementId)}/bids`, undefined, { formData, auth: true });
}

// === 12. POST /b2b/requirements/:id/finalize ===
// Vendor+KYC Buyer finalizes -> order.

export function finalizeB2BRequirement(
  requirementId: string,
): Promise<{
  success: boolean;
  order?: B2BOrder;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/b2b/requirements/${encodeURIComponent(requirementId)}/finalize`, {}, { auth: true });
}

// === 13. PUT /b2b/bids/:id ===
// Vendor+KYC Update bid, files max 10.

export function updateB2BBid(
  bidId: string,
  bid: B2BBid,
): Promise<{
  success: boolean;
  bid?: B2BBid;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({ amount: String(bid.amount) }, { files: bid.files });
  return put(`/b2b/bids/${encodeURIComponent(bidId)}`, undefined, { formData, auth: true });
}

// === 13. DELETE /b2b/bids/:id ===
// Vendor+KYC Delete bid.

export function deleteB2BBid(
  bidId: string,
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  return del(`/b2b/bids/${encodeURIComponent(bidId)}`, { auth: true });
}

// === 14. GET /b2b/orders ===
// Vendor+KYC Orders.

export function getB2BOrders(): Promise<{
  success: boolean;
  orders: B2BOrder[];
  meta?: any;
}> {
  return get('/b2b/orders', { auth: true });
}

// === 15. POST /b2b/orders/:id/pay ===
// Vendor+KYC Pay order.

export function payB2BOrder(
  orderId: string,
): Promise<{
  success: boolean;
  order?: B2BOrder;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/b2b/orders/${encodeURIComponent(orderId)}/pay`, {}, { auth: true });
}

// === 16. POST /b2b/orders/:id/dispute ===
// Vendor+KYC files max 5.

export function disputeB2BOrder(
  orderId: string,
  files?: PickedFile[],
): Promise<{
  success: boolean;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({}, { files });
  return post(`/b2b/orders/${encodeURIComponent(orderId)}/dispute`, undefined, { formData, auth: true });
}

// === 17. POST /b2b/reports ===
// Vendor+KYC Report B2B issue.

export function createB2BReport(
  report: B2BReport,
): Promise<{
  success: boolean;
  report?: B2BReport;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({ type: report.type, title: report.title, description: report.description }, {});
  return post('/b2b/reports', undefined, { formData, auth: true });
}

export type { 
  B2BMode, 
  B2BProfile, 
  B2BListing, 
  B2BListingForm, 
  B2BRequirement, 
  B2BBid, 
  B2BOrder, 
  B2BReport 
};

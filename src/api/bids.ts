/**
 * Bids API service (/bids/*) — Customer & Vendor sides.
 *
 * Customer side (R8): requirement bids list, unlock, detail (masked), shortlist,
 * reject, info-request, and finalize.
 * Vendor side (R7): opportunities feed, detail, save/unsave, report, saved list,
 * bid create/edit/withdraw, my bids, info-request reply, deadline & 422/409 helpers.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, put, del, getPaged, PagedResult } from './client';
import { buildFormData, PickedFile, validateFile } from './upload';
import { ApiError, fieldErrors, isApiError } from './errors';
import { fileUrl } from './files';
import { getSettings } from './public';
import { getSavedOpportunitiesRaw } from './vendor';
import { formatINR } from '../utils/format';
import { IDEMPOTENCY_HEADER, newKey } from '../utils/idempotency';

export type BidStatus =
  | 'pending_verification'
  | 'live'
  | 'rejected'
  | 'won'
  | 'lost'
  | 'withdrawn';

export interface BidItem {
  id: string;
  requirementId: string;
  vendorName: string;
  monogram: string;
  price: string; // masked: shown as '₹X,XXX' or masked placeholder
  warranty?: {
    panel?: string;
    inverter?: string;
    workmanship?: string;
  };
  installTimelineDays?: number;
  panelBrand?: string;
  inverterBrand?: string;
  cableBrand?: string;
  batteryBrand?: string | null;
  specs?: string;
  financingAssist?: boolean;
  items?: string[]; // JSON string of selected components
  documents?: string[]; // uploaded file URIs (masked visibility)
  status: BidStatus;
  createdAt: string;
  updatedAt: string;
}

export type CustomerBidSort = 'price' | 'rating' | 'timeline' | 'experience';

export interface CustomerBidItem {
  id: string;
  requirementId: string;
  vendorId: string;
  rank: number | null;
  masked: boolean;
  shortlisted: boolean;
  rejected: boolean;
  vendorName: string;
  monogram: string;
  rating: number | null;
  reviewsCount: number | null;
  completedProjects: number | null;
  experienceYears: number | null;
  totalPrice: number | string | null;
  formattedPrice: string | null;
  subsidyEstimate: number | string | null;
  formattedSubsidy: string | null;
  paymentTerms: string | null;
  warranty: VendorBidWarranty | string | null;
  warrantyLabel: string | null;
  installTimelineDays: number | null;
  installTimeLabel: string | null;
  panelBrand: string | null;
  inverterBrand: string | null;
  cableBrand: string | null;
  batteryBrand: string | null;
  specs: string | null;
  financingAssist: boolean | null;
  items: Array<Record<string, unknown> | string>;
  documents: VendorOpportunityFile[];
  isAmc: boolean;
  monthlyPayment: string | null;
  fullPayment: string | null;
  totalVisits: string | number | null;
  coverage: string | null;
  status: BidStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CustomerRequirementBidsResponse {
  bids: CustomerBidItem[];
  unlocked: boolean;
  totalCount: number;
  maskedCount: number;
  biddingDeadline: string | null;
  requirementStatus: string | null;
  requirementTitle: string | null;
  requirementCode: string | null;
}

export interface CustomerVendorProfile {
  vendorId: string;
  vendorName: string;
  monogram: string;
  rating: number | null;
  reviewsCount: number;
  completedProjects: number | null;
  experienceYears: number | null;
  city: string | null;
  state: string | null;
  location: string | null;
  financingAssist: boolean | null;
  certifications: string[];
  serviceLocations: string[];
  galleryImages: string[];
  verified: boolean;
  phone?: string | null;
  address?: string | null;
}

export interface CustomerVendorReview {
  id: string;
  authorName: string;
  initials: string;
  rating: number;
  comment: string;
  createdAt: string | null;
  projectCode?: string | null;
  vendorReply?: string | null;
}

export interface CustomerVendorReviewsResult {
  averageRating: number | null;
  totalReviews: number;
  reviews: CustomerVendorReview[];
}

function makeMonogram(name: string, fallback = 'V'): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatInstallDuration(days: number | null): string | null {
  if (days === null || days <= 0) return null;
  if (days >= 7 && days % 7 === 0) {
    const weeks = days / 7;
    return `${weeks} week${weeks === 1 ? '' : 's'} install`;
  }
  return `${days} day${days === 1 ? '' : 's'} install`;
}

function formatWarrantySummary(
  warranty: VendorBidWarranty | string | null,
  warrantyYears?: string | number | null,
): string | null {
  if (warranty && typeof warranty === 'object') {
    const val = warranty.panel ?? warranty.inverter ?? warranty.workmanship;
    if (val) {
      const s = String(val).trim();
      return /warranty/i.test(s) ? s : `${s} warranty`;
    }
  }
  if (typeof warranty === 'string' && warranty.trim()) {
    const s = warranty.trim();
    return /warranty/i.test(s) ? s : `${s} warranty`;
  }
  if (warrantyYears !== undefined && warrantyYears !== null && String(warrantyYears).trim()) {
    const s = String(warrantyYears).trim();
    return /yr|year/i.test(s) ? `${s} warranty` : `${s}yr warranty`;
  }
  return null;
}

function normalizeCustomerBid(raw: unknown): CustomerBidItem {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const vendorObj =
    obj.vendor && typeof obj.vendor === 'object'
      ? (obj.vendor as Record<string, unknown>)
      : {};
  const rank = numVal([obj], 'rank', 'position');

  const rawPrice =
    obj.totalPrice ??
    obj.total_price ??
    obj.price ??
    obj.amount ??
    null;

  const panelBrand = strVal([obj], 'panelBrand', 'panel_brand', 'panel') ?? null;
  const inverterBrand =
    strVal([obj], 'inverterBrand', 'inverter_brand', 'inverter') ?? null;
  const cableBrand = strVal([obj], 'cableBrand', 'cable_brand', 'cable') ?? null;
  const batteryBrand =
    strVal([obj], 'batteryBrand', 'battery_brand', 'battery') ?? null;

  const explicitMasked =
    obj.masked === true ||
    obj.isMasked === true ||
    obj.is_masked === true ||
    obj.locked === true ||
    obj.isLocked === true ||
    obj.is_locked === true;

  const isMonthlyAmcPrice =
    obj.monthlyPayment !== undefined || obj.monthly_payment !== undefined;
  const priceAbsent =
    (rawPrice === null || rawPrice === undefined || rawPrice === '') &&
    !isMonthlyAmcPrice;

  // Never unmask or infer hidden fields; treat missing price+brands or server masked flag as masked.
  const masked = Boolean(
    explicitMasked || (priceAbsent && !panelBrand && !inverterBrand && !cableBrand),
  );

  const serverVendorName = strVal(
    [obj, vendorObj],
    'vendorName',
    'vendor_name',
    'companyName',
    'company_name',
    'maskedName',
    'masked_name',
    'name',
  );
  const vendorName =
    serverVendorName ?? (masked ? `Vendor #${rank ?? ''}`.trim() : 'Solar Vendor');
  const monogram =
    strVal([obj, vendorObj], 'monogram') ?? makeMonogram(vendorName, 'ZB');

  const status = obj.status
    ? normalizeBidStatus(strVal([obj], 'status'))
    : 'live';

  if (masked) {
    return {
      id: String(obj.id ?? obj.bidId ?? obj.bid_id ?? `masked-${rank ?? 0}`),
      requirementId: String(obj.requirementId ?? obj.requirement_id ?? ''),
      vendorId: String(obj.vendorId ?? obj.vendor_id ?? vendorObj.id ?? ''),
      rank,
      masked: true,
      shortlisted: Boolean(obj.shortlisted ?? obj.isShortlisted ?? obj.is_shortlisted),
      rejected: status === 'rejected' || Boolean(obj.rejected ?? obj.isRejected),
      vendorName,
      monogram: makeMonogram(vendorName, '#'),
      rating: numVal([obj, vendorObj], 'rating', 'averageRating', 'avgRating'),
      reviewsCount: numVal([obj, vendorObj], 'reviewsCount', 'reviews_count', 'totalReviews'),
      completedProjects: numVal(
        [obj, vendorObj],
        'completedProjects',
        'completed_projects',
      ),
      experienceYears: numVal(
        [obj, vendorObj],
        'experienceYears',
        'experience_years',
      ),
      totalPrice: null,
      formattedPrice: null,
      subsidyEstimate: null,
      formattedSubsidy: null,
      paymentTerms: null,
      warranty: null,
      warrantyLabel: null,
      installTimelineDays: null,
      installTimeLabel: null,
      panelBrand: null,
      inverterBrand: null,
      cableBrand: null,
      batteryBrand: null,
      specs: null,
      financingAssist: null,
      items: [],
      documents: [],
      isAmc: detectIsAmc([obj], []),
      monthlyPayment: null,
      fullPayment: null,
      totalVisits: null,
      coverage: null,
      status,
      createdAt: strVal([obj], 'createdAt', 'created_at') ?? null,
      updatedAt: strVal([obj], 'updatedAt', 'updated_at') ?? null,
    };
  }

  let warrantyObj: VendorBidWarranty | string | null = null;
  const rawWarranty = obj.warranty;
  if (typeof rawWarranty === 'string') {
    try {
      const parsed = JSON.parse(rawWarranty);
      warrantyObj =
        parsed && typeof parsed === 'object'
          ? (parsed as VendorBidWarranty)
          : rawWarranty;
    } catch {
      warrantyObj = rawWarranty;
    }
  } else if (rawWarranty && typeof rawWarranty === 'object') {
    const w = rawWarranty as Record<string, unknown>;
    warrantyObj = {
      panel: w.panel !== undefined ? String(w.panel) : undefined,
      inverter: w.inverter !== undefined ? String(w.inverter) : undefined,
      workmanship:
        w.workmanship !== undefined ? String(w.workmanship) : undefined,
    };
  }

  const installTimelineDays = numVal(
    [obj],
    'installTimelineDays',
    'install_timeline_days',
    'timelineDays',
  );
  const subsidyRaw =
    (obj.subsidyEstimate ?? obj.subsidy_estimate ?? null) as
      | number
      | string
      | null;
  const isAmc = detectIsAmc([obj], []);
  const monthlyNum = numVal([obj], 'monthlyPayment', 'monthly_payment');
  const fullNum = numVal([obj], 'fullPayment', 'full_payment');

  const formattedPrice =
    isAmc && monthlyNum !== null
      ? `${formatINR(monthlyNum)}/mo`
      : rawPrice !== null && rawPrice !== undefined && rawPrice !== ''
        ? formatINR(rawPrice as number | string)
        : null;

  let items: Array<Record<string, unknown> | string> = [];
  if (Array.isArray(obj.items)) {
    items = obj.items as Array<Record<string, unknown> | string>;
  } else if (typeof obj.items === 'string' && obj.items.trim()) {
    try {
      const parsed = JSON.parse(obj.items);
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      items = [obj.items];
    }
  }

  return {
    id: String(obj.id ?? obj.bidId ?? obj.bid_id ?? ''),
    requirementId: String(obj.requirementId ?? obj.requirement_id ?? ''),
    vendorId: String(obj.vendorId ?? obj.vendor_id ?? vendorObj.id ?? ''),
    rank,
    masked: false,
    shortlisted: Boolean(obj.shortlisted ?? obj.isShortlisted ?? obj.is_shortlisted),
    rejected: status === 'rejected' || Boolean(obj.rejected ?? obj.isRejected),
    vendorName,
    monogram,
    rating: numVal([obj, vendorObj], 'rating', 'averageRating', 'avgRating'),
    reviewsCount: numVal([obj, vendorObj], 'reviewsCount', 'reviews_count', 'totalReviews'),
    completedProjects: numVal(
      [obj, vendorObj],
      'completedProjects',
      'completed_projects',
    ),
    experienceYears: numVal(
      [obj, vendorObj],
      'experienceYears',
      'experience_years',
    ),
    totalPrice: rawPrice as number | string | null,
    formattedPrice,
    subsidyEstimate: subsidyRaw,
    formattedSubsidy:
      subsidyRaw !== null && subsidyRaw !== undefined && subsidyRaw !== ''
        ? `~${formatINR(subsidyRaw)} subsidy est.`
        : null,
    paymentTerms: strVal([obj], 'paymentTerms', 'payment_terms') ?? null,
    warranty: warrantyObj,
    warrantyLabel: formatWarrantySummary(
      warrantyObj,
      strVal([obj], 'warrantyYears', 'warranty_years'),
    ),
    installTimelineDays,
    installTimeLabel: formatInstallDuration(installTimelineDays),
    panelBrand,
    inverterBrand,
    cableBrand,
    batteryBrand,
    specs: strVal([obj], 'specs', 'specifications') ?? null,
    financingAssist:
      obj.financingAssist !== undefined ||
      obj.financing_assist !== undefined ||
      obj.emiAvailable !== undefined
        ? Boolean(
            obj.financingAssist ?? obj.financing_assist ?? obj.emiAvailable,
          )
        : null,
    items,
    documents: normalizeOpportunityFiles(obj.documents ?? obj.files, 'bids'),
    isAmc,
    monthlyPayment:
      monthlyNum !== null
        ? formatINR(monthlyNum)
        : strVal([obj], 'monthlyPayment') ?? null,
    fullPayment:
      fullNum !== null
        ? formatINR(fullNum)
        : strVal([obj], 'fullPayment') ?? null,
    totalVisits:
      (obj.totalVisits ?? obj.total_visits ?? null) as string | number | null,
    coverage: strVal([obj], 'coverage') ?? null,
    status,
    createdAt: strVal([obj], 'createdAt', 'created_at') ?? null,
    updatedAt: strVal([obj], 'updatedAt', 'updated_at') ?? null,
  };
}

export function canFinalizeRequirementStatus(status?: string | null): boolean {
  if (!status) return true;
  const s = status.trim().toLowerCase();
  if (s === 'open_for_bidding' || s === 'bidding_closed') {
    return true;
  }
  if (s === 'finalized' || s === 'cancelled' || s === 'rejected') {
    return false;
  }
  return true;
}

// === Customer side (R8) ===

// 1. GET /bids/requirement/:requirementId
export async function getRequirementBids(
  requirementId: string,
  sortBy?: CustomerBidSort,
  signal?: AbortSignal,
): Promise<CustomerRequirementBidsResponse> {
  const query: Record<string, string | number | boolean> = {};
  if (sortBy) {
    query.sort = sortBy;
  }
  const raw = await get<unknown>(
    `/bids/requirement/${encodeURIComponent(requirementId)}`,
    {
      query,
      auth: true,
      signal,
    },
  );

  const obj =
    raw && !Array.isArray(raw) && typeof raw === 'object'
      ? (raw as Record<string, unknown>)
      : {};
  const reqObj =
    obj.requirement && typeof obj.requirement === 'object'
      ? (obj.requirement as Record<string, unknown>)
      : {};

  const rawList = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.bids)
      ? obj.bids
      : Array.isArray(obj.items)
        ? obj.items
        : [];

  // Only render LIVE bids to customers (never pending_verification / rejected / withdrawn)
  const bids = rawList
    .map(normalizeCustomerBid)
    .filter(
      b =>
        b.status === 'live' &&
        !b.rejected,
    );

  const maskedCount =
    numVal([obj], 'maskedCount', 'masked_count') ??
    bids.filter(b => b.masked).length;
  const unlocked =
    typeof obj.unlocked === 'boolean'
      ? obj.unlocked
      : typeof obj.isUnlocked === 'boolean'
        ? obj.isUnlocked
        : maskedCount === 0;

  return {
    bids,
    unlocked,
    totalCount: numVal([obj], 'totalCount', 'total_count', 'total') ?? bids.length,
    maskedCount,
    biddingDeadline:
      strVal(
        [obj, reqObj],
        'biddingDeadline',
        'bidding_deadline',
        'deadline',
        'deadlineAt',
      ) ?? null,
    requirementStatus:
      strVal([obj, reqObj], 'requirementStatus', 'requirement_status', 'status') ??
      null,
    requirementTitle:
      strVal([obj, reqObj], 'requirementTitle', 'requirement_title', 'title') ??
      null,
    requirementCode:
      strVal([obj, reqObj], 'requirementCode', 'requirement_code', 'code') ??
      null,
  };
}

// 2. POST /bids/requirement/:requirementId/unlock
export async function unlockBids(
  requirementId: string,
  idempotencyKey: string = newKey(),
): Promise<{ unlocked: boolean; message?: string }> {
  const res = await post<Record<string, unknown>>(
    `/bids/requirement/${encodeURIComponent(requirementId)}/unlock`,
    {},
    {
      auth: true,
      idempotencyKey,
      headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
    },
  );
  return {
    unlocked: res?.unlocked !== false,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// 3. GET /bids/vendor/:vendorId/profile
export async function getVendorProfile(
  vendorId: string,
  signal?: AbortSignal,
): Promise<CustomerVendorProfile> {
  const raw = await get<unknown>(
    `/bids/vendor/${encodeURIComponent(vendorId)}/profile`,
    { auth: true, signal },
  );
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const vendorName =
    strVal([obj], 'vendorName', 'vendor_name', 'companyName', 'company_name', 'name') ??
    'Verified Vendor';
  const city = strVal([obj], 'city') ?? null;
  const state = strVal([obj], 'state') ?? null;
  const location =
    strVal([obj], 'location') ??
    ([city, state].filter(Boolean).join(', ') || null);

  const certifications = Array.isArray(obj.certifications)
    ? obj.certifications.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : [];
  const serviceLocations = Array.isArray(obj.serviceLocations ?? obj.service_locations ?? obj.cities)
    ? ((obj.serviceLocations ?? obj.service_locations ?? obj.cities) as unknown[]).filter(
        (x): x is string => typeof x === 'string' && x.trim().length > 0,
      )
    : [];
  const galleryImages = Array.isArray(obj.galleryImages ?? obj.gallery_images ?? obj.photos)
    ? ((obj.galleryImages ?? obj.gallery_images ?? obj.photos) as unknown[])
        .map(item => {
          if (typeof item === 'string') return resolveProtectedFileUrl(item);
          if (item && typeof item === 'object') {
            const rec = item as Record<string, unknown>;
            const u = strVal([rec], 'url', 'fileUrl', 'path');
            const f = strVal([rec], 'filename', 'name');
            return u ? resolveProtectedFileUrl(u, f) : '';
          }
          return '';
        })
        .filter(Boolean)
    : [];

  return {
    vendorId: String(obj.vendorId ?? obj.vendor_id ?? obj.id ?? vendorId),
    vendorName,
    monogram: strVal([obj], 'monogram') ?? makeMonogram(vendorName, 'ZB'),
    rating: numVal([obj], 'rating', 'averageRating', 'avgRating'),
    reviewsCount: numVal([obj], 'reviewsCount', 'reviews_count', 'totalReviews') ?? 0,
    completedProjects: numVal([obj], 'completedProjects', 'completed_projects'),
    experienceYears: numVal([obj], 'experienceYears', 'experience_years'),
    city,
    state,
    location,
    financingAssist:
      typeof obj.financingAssist === 'boolean'
        ? obj.financingAssist
        : typeof obj.financing_assist === 'boolean'
          ? obj.financing_assist
          : null,
    certifications,
    serviceLocations,
    galleryImages,
    verified: obj.verified !== false,
    phone: strVal([obj], 'phone') ?? null,
    address: strVal([obj], 'address') ?? null,
  };
}

// 4. POST /bids/:id/shortlist
export async function shortlistBid(
  bidId: string,
): Promise<{ shortlisted: boolean; message?: string }> {
  const res = await post<Record<string, unknown>>(
    `/bids/${encodeURIComponent(bidId)}/shortlist`,
    {},
    { auth: true },
  );
  return {
    shortlisted: true,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// 5. DELETE /bids/:id/shortlist
export async function unshortlistBid(
  bidId: string,
): Promise<{ shortlisted: boolean; message?: string }> {
  const res = await del<Record<string, unknown>>(
    `/bids/${encodeURIComponent(bidId)}/shortlist`,
    { auth: true },
  );
  return {
    shortlisted: false,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// 6. POST /bids/:id/reject
export async function rejectBid(
  bidId: string,
  reason?: string,
): Promise<{ rejected: boolean; message?: string }> {
  const res = await post<Record<string, unknown>>(
    `/bids/${encodeURIComponent(bidId)}/reject`,
    reason?.trim() ? { reason: reason.trim() } : {},
    { auth: true },
  );
  return {
    rejected: true,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// 7. POST /bids/:id/request-info
export async function requestInfo(
  bidId: string,
  message: string,
): Promise<{ sent: boolean; message?: string }> {
  const trimmed = message.trim();
  if (!trimmed) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please enter a message for the vendor.',
      details: { message: 'Please enter a message for the vendor.' },
    });
  }
  const res = await post<Record<string, unknown>>(
    `/bids/${encodeURIComponent(bidId)}/request-info`,
    { message: trimmed },
    { auth: true },
  );
  return {
    sent: true,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// 8. POST /bids/:id/finalize
export async function finalizeBid(
  bidId: string,
  idempotencyKey: string = newKey(),
): Promise<{ projectCode: string; message?: string; raw?: Record<string, unknown> }> {
  const res = await post<Record<string, unknown>>(
    `/bids/${encodeURIComponent(bidId)}/finalize`,
    {},
    {
      auth: true,
      idempotencyKey,
      headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
    },
  );
  const projectObj =
    res?.project && typeof res.project === 'object'
      ? (res.project as Record<string, unknown>)
      : {};
  const projectCode =
    strVal([res ?? {}, projectObj], 'projectCode', 'project_code', 'code') ?? '';
  return {
    projectCode,
    message: typeof res?.message === 'string' ? res.message : undefined,
    raw: res,
  };
}

// 9. GET /reviews/vendor/:vendorId
export async function getVendorReviews(
  vendorId: string,
  signal?: AbortSignal,
): Promise<CustomerVendorReviewsResult> {
  const raw = await get<unknown>(
    `/reviews/vendor/${encodeURIComponent(vendorId)}`,
    {
      auth: true,
      signal,
    },
  );
  const obj = (raw && typeof raw === 'object' && !Array.isArray(raw)
    ? raw
    : {}) as Record<string, unknown>;
  const rawList = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.reviews)
      ? obj.reviews
      : Array.isArray(obj.items)
        ? obj.items
        : [];

  const reviews: CustomerVendorReview[] = rawList
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
    .map((r, idx) => {
      const authorName =
        strVal([r], 'customerName', 'authorName', 'reviewerName', 'name') ??
        'Verified Customer';
      return {
        id: String(r.id ?? `rev-${idx}`),
        authorName,
        initials: makeMonogram(authorName, 'VC'),
        rating: numVal([r], 'overallRating', 'overall', 'rating', 'vendorRating') ?? 0,
        comment: strVal([r], 'comment', 'review', 'text') ?? '',
        createdAt: strVal([r], 'createdAt', 'created_at') ?? null,
        projectCode: strVal([r], 'projectCode', 'project_code') ?? null,
        vendorReply: strVal([r], 'vendorReply', 'vendor_reply') ?? null,
      };
    });

  return {
    averageRating: numVal([obj], 'averageRating', 'average_rating', 'rating'),
    totalReviews:
      numVal([obj], 'totalReviews', 'total_reviews', 'count') ?? reviews.length,
    reviews,
  };
}

// 10. GET settings for bid_unlock_fee
export function getBidUnlockFee(): Promise<number | null> {
  return getSettings().then(settings => {
    return (
      settings.bid_unlock_fee ??
      settings.bidUnlockFee ??
      settings.unlockFee ??
      null
    );
  });
}

// ============================================================================
// === Vendor side (Phase R7) ===
// ============================================================================

export const BID_FILE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const BID_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export interface VendorOpportunityFile {
  id: string;
  name: string;
  type: string;
  mimeType?: string;
  category: 'photo' | 'document';
  url: string;
  size?: number | null;
}

export interface VendorInfoRequest {
  id: string;
  bidId?: string;
  question: string;
  reply?: string | null;
  repliedAt?: string | null;
  createdAt?: string | null;
  status: 'pending' | 'replied' | string;
}

export interface VendorBidWarranty {
  panel?: string;
  inverter?: string;
  workmanship?: string;
}

export interface VendorBid {
  id: string;
  requirementId: string;
  requirementCode?: string | null;
  projectCode?: string | null;
  title: string;
  subtitle: string;
  category: 'new_jobs' | 'amc';
  status: BidStatus;
  rejectionReason?: string | null;
  totalPrice: number | string | null;
  formattedPrice: string;
  subsidyEstimate?: number | string | null;
  paymentTerms?: string | null;
  warranty?: VendorBidWarranty | string | null;
  warrantyYears?: string;
  installTimelineDays?: number | null;
  installWeeks?: string;
  panelBrand?: string | null;
  inverterBrand?: string | null;
  cableBrand?: string | null;
  batteryBrand?: string | null;
  specs?: string | null;
  financingAssist: boolean;
  items: Array<Record<string, unknown> | string>;
  documents: VendorOpportunityFile[];
  biddingDeadline?: string | null;
  bidsCount?: number;
  saved?: boolean;
  timeBadge: string;
  // AMC specific fields
  monthlyPayment?: string | null;
  fullPayment?: string | null;
  totalVisits?: string | number | null;
  coverage?: string | null;
  contractDurationMonths?: number | null;
  infoRequests: VendorInfoRequest[];
  createdAt?: string | null;
  updatedAt?: string | null;
  raw?: Record<string, unknown>;
}

export interface VendorOpportunity {
  id: string;
  requirementId: string;
  code?: string | null;
  title: string;
  subtitle: string;
  propertyType: string;
  solutionTypes: string[];
  category: 'new_jobs' | 'amc';
  capacityKnown: boolean;
  capacityKw: number | null;
  city: string;
  state: string;
  area?: string | null;
  pincode?: string | null;
  bidsCount: number;
  saved: boolean;
  biddingDeadline?: string | null;
  requiresBattery: boolean;
  contractDurationMonths?: number | null;
  timeBadge: string;
  existingBidId?: string | null;
  myBid?: VendorBid | null;
  projectCode?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  raw?: Record<string, unknown>;
}

export interface VendorOpportunityDetail extends VendorOpportunity {
  timeline?: string | null;
  financingRequired?: boolean | null;
  purchaseModel?: string | null;
  notes?: string | null;
  postedByLabel?: string | null;
  memberSince?: string | null;
  files: VendorOpportunityFile[];
  infoRequests: VendorInfoRequest[];
}

export interface VendorOpportunityFilter {
  city?: string;
  type?: string;
  capacity?: string | number;
  category?: 'new_jobs' | 'amc';
  search?: string;
}

export interface CreateBidInput {
  requirementId: string;
  totalPrice: number | string;
  paymentTerms: string;
  warranty: VendorBidWarranty | string;
  installTimelineDays: number;
  panelBrand?: string;
  inverterBrand?: string;
  cableBrand?: string;
  batteryBrand?: string;
  specs: string;
  financingAssist: boolean;
  items: Array<Record<string, unknown> | string>;
  documents?: PickedFile[];
  subsidyEstimate?: number | string;
  biddingDeadline?: string | null;
  // AMC optional fields
  isAmc?: boolean;
  monthlyPayment?: number | string;
  fullPayment?: number | string;
  totalVisits?: number | string;
  coverage?: string;
  contractDurationMonths?: number;
}

export type UpdateBidInput = Partial<CreateBidInput> & {
  biddingDeadline?: string | null;
};

export interface ReportOpportunityInput {
  reason: string;
  description?: string;
}

export interface DeadlineInfo {
  hasDeadline: boolean;
  isExpired: boolean;
  remainingMs: number;
  label: string;
}

export interface BidStatusChip {
  status: BidStatus;
  label: string;
  color: string;
  backgroundColor: string;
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

function numVal(
  sources: Array<Record<string, unknown>>,
  ...keys: string[]
): number | null {
  for (const src of sources) {
    for (const key of keys) {
      const val = src[key];
      if (typeof val === 'number' && !Number.isNaN(val)) {
        return val;
      }
      if (typeof val === 'string' && val.trim()) {
        const cleaned = Number(val.replace(/,/g, ''));
        if (!Number.isNaN(cleaned)) return cleaned;
      }
    }
  }
  return null;
}

function resolveProtectedFileUrl(rawUrl?: string, filename?: string): string {
  const candidate = (rawUrl || filename || '').trim();
  if (!candidate) return '';
  if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
    return candidate;
  }
  const clean = candidate.replace(/^\/+/, '');
  if (clean.startsWith('files/')) {
    const parts = clean.split('/');
    if (parts.length >= 3) {
      return fileUrl(parts[1], parts.slice(2).join('/'));
    }
  }
  if (clean.includes('/')) {
    const parts = clean.split('/');
    return fileUrl(parts[0], parts.slice(1).join('/'));
  }
  return fileUrl('requirements', clean);
}

function isBillFile(rec: Record<string, unknown>): boolean {
  const cat = String(
    rec.category ?? rec.type ?? rec.docType ?? rec.documentType ?? '',
  ).toLowerCase();
  return cat.includes('bill') || cat === 'electricity_bill';
}

function normalizeOpportunityFiles(
  rawFiles: unknown,
  defaultFolder = 'requirements',
): VendorOpportunityFile[] {
  if (!Array.isArray(rawFiles)) return [];
  const result: VendorOpportunityFile[] = [];

  for (let i = 0; i < rawFiles.length; i++) {
    const entry = rawFiles[i];
    if (typeof entry === 'string') {
      if (entry.toLowerCase().includes('bill')) continue;
      const url = resolveProtectedFileUrl(entry);
      const name = entry.split('/').pop() || `Document_${i + 1}`;
      result.push({
        id: `file-${i}`,
        name,
        type: name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
        category: name.toLowerCase().endsWith('.pdf') ? 'document' : 'photo',
        url,
      });
      continue;
    }

    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    if (isBillFile(rec)) continue; // Never expose electricity bills to vendors

    const rawUrl = strVal([rec], 'url', 'fileUrl', 'file_url', 'path');
    const filename = strVal([rec], 'filename', 'fileName', 'file_name', 'name', 'originalName');
    const url = rawUrl
      ? resolveProtectedFileUrl(rawUrl, filename)
      : filename
        ? fileUrl(defaultFolder, filename)
        : '';
    if (!url && !filename) continue;

    const mimeType = strVal([rec], 'mimeType', 'mime_type', 'contentType');
    const name = filename ?? url.split('/').pop() ?? `Document_${i + 1}`;
    const isPdf =
      mimeType === 'application/pdf' || name.toLowerCase().endsWith('.pdf');

    result.push({
      id: String(rec.id ?? rec.fileId ?? `file-${i}`),
      name,
      type: mimeType || (isPdf ? 'application/pdf' : 'image/jpeg'),
      mimeType,
      category: isPdf ? 'document' : 'photo',
      url,
      size: typeof rec.size === 'number' ? rec.size : null,
    });
  }

  return result;
}

export function formatRelativeTimeBadge(dateStr?: string | null): string {
  if (!dateStr) return 'Today';
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return 'Today';
  const diffMs = Math.max(0, Date.now() - parsed);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return '1 Day Ago';
  return `${days} Days Ago`;
}

export function normalizeBidStatus(rawStatus?: string | null): BidStatus {
  const s = (rawStatus ?? 'pending_verification')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  switch (s) {
    case 'pending_verification':
    case 'pending':
    case 'under_review':
    case 'approval_pending':
      return 'pending_verification';
    case 'live':
    case 'approved':
    case 'active':
      return 'live';
    case 'rejected':
      return 'rejected';
    case 'won':
    case 'accepted':
    case 'finalized':
      return 'won';
    case 'lost':
      return 'lost';
    case 'withdrawn':
    case 'deleted':
    case 'cancelled':
      return 'withdrawn';
    default:
      return 'pending_verification';
  }
}

export function getBidStatusChip(status?: string | null): BidStatusChip {
  const normalized = normalizeBidStatus(status);
  switch (normalized) {
    case 'pending_verification':
      return {
        status: normalized,
        label: 'PENDING VERIFICATION',
        color: '#D9822B',
        backgroundColor: '#FFF9E6',
      };
    case 'live':
      return {
        status: normalized,
        label: 'LIVE',
        color: '#007E3E',
        backgroundColor: '#E8F5E9',
      };
    case 'rejected':
      return {
        status: normalized,
        label: 'REJECTED',
        color: '#B91C1C',
        backgroundColor: '#FEE2E2',
      };
    case 'won':
      return {
        status: normalized,
        label: 'BID WON',
        color: '#FFFFFF',
        backgroundColor: '#1B7A3D',
      };
    case 'lost':
      return {
        status: normalized,
        label: 'BID LOST',
        color: '#787A76',
        backgroundColor: '#F4F5F2',
      };
    case 'withdrawn':
      return {
        status: normalized,
        label: 'WITHDRAWN',
        color: '#6B7280',
        backgroundColor: '#F3F4F6',
      };
  }
}

export function getDeadlineInfo(
  deadline?: string | null,
  nowMs: number = Date.now(),
): DeadlineInfo {
  if (!deadline) {
    return {
      hasDeadline: false,
      isExpired: false,
      remainingMs: Number.POSITIVE_INFINITY,
      label: '',
    };
  }
  const targetMs = Date.parse(deadline);
  if (Number.isNaN(targetMs)) {
    return {
      hasDeadline: false,
      isExpired: false,
      remainingMs: Number.POSITIVE_INFINITY,
      label: '',
    };
  }

  const remainingMs = targetMs - nowMs;
  if (remainingMs <= 0) {
    return {
      hasDeadline: true,
      isExpired: true,
      remainingMs: 0,
      label: 'Bidding deadline passed',
    };
  }

  const totalMinutes = Math.floor(remainingMs / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  let label = '';
  if (days > 0) {
    label = `${days}d ${hours}h left`;
  } else if (hours > 0) {
    label = `${hours}h ${mins}m left`;
  } else {
    label = `${Math.max(1, mins)}m left`;
  }

  return {
    hasDeadline: true,
    isExpired: false,
    remainingMs,
    label,
  };
}

function normalizeInfoRequests(raw: unknown): VendorInfoRequest[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const reply = strVal([item], 'reply', 'replyMessage', 'reply_message', 'answer') ?? null;
      return {
        id: String(item.id ?? item.infoRequestId ?? item.info_request_id ?? `ir-${idx}`),
        bidId: strVal([item], 'bidId', 'bid_id'),
        question:
          strVal([item], 'question', 'message', 'query', 'text') ??
          'Customer requested additional details.',
        reply,
        repliedAt: strVal([item], 'repliedAt', 'replied_at') ?? null,
        createdAt: strVal([item], 'createdAt', 'created_at') ?? null,
        status: (
          strVal([item], 'status') ?? (reply ? 'replied' : 'pending')
        ).toLowerCase(),
      };
    });
}

function detectIsAmc(sources: Array<Record<string, unknown>>, solutionTypes: string[]): boolean {
  const cat = strVal(sources, 'category', 'requirementType', 'requirement_type', 'serviceType', 'type')?.toLowerCase();
  if (cat && (cat === 'amc' || cat.includes('amc') || cat.includes('maintenance'))) {
    return true;
  }
  if (sources.some(s => s.isAmc === true || s.is_amc === true)) {
    return true;
  }
  if (solutionTypes.some(st => st.toLowerCase().includes('amc'))) {
    return true;
  }
  return false;
}

function detectRequiresBattery(
  sources: Array<Record<string, unknown>>,
  solutionTypes: string[],
): boolean {
  if (sources.some(s => s.requiresBattery === true || s.requires_battery === true || s.hasBattery === true)) {
    return true;
  }
  return solutionTypes.some(st => {
    const lower = st.toLowerCase();
    return lower.includes('battery');
  });
}

function parseSolutionTypes(sources: Array<Record<string, unknown>>): string[] {
  for (const src of sources) {
    const val = src.solutionTypes ?? src.solution_types;
    if (Array.isArray(val)) {
      return val.filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
    }
    if (typeof val === 'string' && val.trim()) {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) {
          return parsed.filter((x): x is string => typeof x === 'string');
        }
      } catch {
        return val
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
      }
    }
  }
  return [];
}

function capitalizeWord(str?: string | null): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function buildSubtitle(params: {
  capacityKw: number | null;
  propertyType: string;
  city: string;
  isAmc: boolean;
  contractDurationMonths: number | null;
}): string {
  const parts: string[] = [];
  if (params.capacityKw && params.capacityKw > 0) {
    parts.push(`${params.capacityKw} kW`);
  }
  if (params.propertyType) {
    parts.push(capitalizeWord(params.propertyType));
  }
  if (params.city) {
    parts.push(params.city);
  }
  if (params.isAmc) {
    const months = params.contractDurationMonths ?? 12;
    parts.push(`${months} Months`);
  }
  return parts.join(' • ') || 'Solar Opportunity';
}

function extractWarrantyYearsDisplay(warranty: unknown): string {
  if (typeof warranty === 'number') return String(warranty);
  if (typeof warranty === 'string') {
    const match = warranty.match(/\d+/);
    return match ? match[0] : warranty;
  }
  if (warranty && typeof warranty === 'object') {
    const rec = warranty as Record<string, unknown>;
    const candidate = rec.panel ?? rec.inverter ?? rec.workmanship;
    if (candidate !== undefined && candidate !== null) {
      const match = String(candidate).match(/\d+/);
      return match ? match[0] : String(candidate);
    }
  }
  return '';
}

export function normalizeVendorBid(raw: unknown): VendorBid {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const reqObj =
    obj.requirement && typeof obj.requirement === 'object'
      ? (obj.requirement as Record<string, unknown>)
      : {};
  const projectObj =
    obj.project && typeof obj.project === 'object'
      ? (obj.project as Record<string, unknown>)
      : {};
  const sources = [obj, reqObj];

  const solutionTypes = parseSolutionTypes(sources);
  const isAmc = detectIsAmc(sources, solutionTypes);
  const capacityKw = numVal(sources, 'capacityKw', 'capacity_kw');
  const propertyType = strVal(sources, 'propertyType', 'property_type') ?? 'Residential';
  const city = strVal(sources, 'city') ?? '';
  const contractDurationMonths =
    numVal(sources, 'contractDurationMonths', 'contract_duration_months', 'durationMonths') ??
    (isAmc ? 12 : null);

  const totalPrice =
    (obj.totalPrice ?? obj.total_price ?? obj.price ?? obj.amount ?? null) as
      | number
      | string
      | null;

  let warrantyObj: VendorBidWarranty | string | null = null;
  const rawWarranty = obj.warranty;
  if (typeof rawWarranty === 'string') {
    try {
      const parsed = JSON.parse(rawWarranty);
      if (parsed && typeof parsed === 'object') {
        warrantyObj = parsed as VendorBidWarranty;
      } else {
        warrantyObj = rawWarranty;
      }
    } catch {
      warrantyObj = rawWarranty;
    }
  } else if (rawWarranty && typeof rawWarranty === 'object') {
    const w = rawWarranty as Record<string, unknown>;
    warrantyObj = {
      panel: w.panel !== undefined ? String(w.panel) : undefined,
      inverter: w.inverter !== undefined ? String(w.inverter) : undefined,
      workmanship: w.workmanship !== undefined ? String(w.workmanship) : undefined,
    };
  }

  const installTimelineDays = numVal(
    [obj],
    'installTimelineDays',
    'install_timeline_days',
    'timelineDays',
  );
  const installWeeks =
    installTimelineDays && installTimelineDays > 0
      ? String(Math.max(1, Math.round(installTimelineDays / 7)))
      : '';

  let items: Array<Record<string, unknown> | string> = [];
  if (Array.isArray(obj.items)) {
    items = obj.items as Array<Record<string, unknown> | string>;
  } else if (typeof obj.items === 'string' && obj.items.trim()) {
    try {
      const parsed = JSON.parse(obj.items);
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      items = [obj.items];
    }
  }

  const createdAt = strVal([obj], 'createdAt', 'created_at') ?? null;
  const title =
    strVal(sources, 'title', 'requirementTitle', 'requirement_title') ??
    (capacityKw ? `Solar Array - ${capacityKw} kW` : 'Solar Project');
  const subtitle =
    strVal([obj], 'subtitle') ??
    buildSubtitle({
      capacityKw,
      propertyType,
      city,
      isAmc,
      contractDurationMonths,
    });

  const monthlyNum = numVal([obj], 'monthlyPayment', 'monthly_payment');
  const fullNum = numVal([obj], 'fullPayment', 'full_payment');

  const projectCode =
    strVal([obj, projectObj, reqObj], 'projectCode', 'project_code') ??
    (typeof projectObj.code === 'string' ? projectObj.code : null);

  return {
    id: String(obj.id ?? obj.bidId ?? obj.bid_id ?? ''),
    requirementId: String(
      obj.requirementId ?? obj.requirement_id ?? reqObj.id ?? '',
    ),
    requirementCode: strVal(sources, 'requirementCode', 'requirement_code', 'code') ?? null,
    projectCode,
    title,
    subtitle,
    category: isAmc ? 'amc' : 'new_jobs',
    status: normalizeBidStatus(strVal([obj], 'status')),
    rejectionReason:
      strVal([obj], 'rejectionReason', 'rejection_reason', 'adminReason', 'reason') ??
      null,
    totalPrice,
    formattedPrice:
      totalPrice !== null && totalPrice !== undefined
        ? formatINR(totalPrice)
        : 'Rs. 0',
    subsidyEstimate:
      (obj.subsidyEstimate ?? obj.subsidy_estimate ?? null) as
        | number
        | string
        | null,
    paymentTerms: strVal([obj], 'paymentTerms', 'payment_terms') ?? null,
    warranty: warrantyObj,
    warrantyYears: extractWarrantyYearsDisplay(warrantyObj ?? obj.warrantyYears),
    installTimelineDays,
    installWeeks,
    panelBrand: strVal([obj], 'panelBrand', 'panel_brand') ?? null,
    inverterBrand: strVal([obj], 'inverterBrand', 'inverter_brand') ?? null,
    cableBrand: strVal([obj], 'cableBrand', 'cable_brand') ?? null,
    batteryBrand: strVal([obj], 'batteryBrand', 'battery_brand') ?? null,
    specs: strVal([obj], 'specs', 'specifications') ?? null,
    financingAssist: Boolean(obj.financingAssist ?? obj.financing_assist ?? obj.emiAvailable),
    items,
    documents: normalizeOpportunityFiles(obj.documents ?? obj.files, 'bids'),
    biddingDeadline:
      strVal(sources, 'biddingDeadline', 'bidding_deadline', 'deadline', 'deadlineAt') ??
      null,
    bidsCount: numVal(sources, 'bidsCount', 'bids_count') ?? undefined,
    saved: Boolean(obj.saved ?? obj.isSaved ?? reqObj.saved ?? reqObj.isSaved),
    timeBadge: formatRelativeTimeBadge(createdAt),
    monthlyPayment: monthlyNum !== null ? formatINR(monthlyNum) : strVal([obj], 'monthlyPayment') ?? null,
    fullPayment: fullNum !== null ? formatINR(fullNum) : strVal([obj], 'fullPayment') ?? null,
    totalVisits:
      (obj.totalVisits ?? obj.total_visits ?? null) as string | number | null,
    coverage: strVal([obj], 'coverage') ?? null,
    contractDurationMonths,
    infoRequests: normalizeInfoRequests(obj.infoRequests ?? obj.info_requests),
    createdAt,
    updatedAt: strVal([obj], 'updatedAt', 'updated_at') ?? null,
    raw: obj,
  };
}

export function normalizeVendorOpportunity(raw: unknown): VendorOpportunity {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const reqObj =
    obj.requirement && typeof obj.requirement === 'object'
      ? (obj.requirement as Record<string, unknown>)
      : {};
  const sources = [obj, reqObj];

  const solutionTypes = parseSolutionTypes(sources);
  const isAmc = detectIsAmc(sources, solutionTypes);
  const capacityKw = numVal(sources, 'capacityKw', 'capacity_kw');
  const capacityKnown =
    typeof obj.capacityKnown === 'boolean'
      ? obj.capacityKnown
      : typeof reqObj.capacityKnown === 'boolean'
        ? reqObj.capacityKnown
        : capacityKw !== null && capacityKw > 0;
  const propertyType = strVal(sources, 'propertyType', 'property_type') ?? 'residential';
  const city = strVal(sources, 'city') ?? '';
  const state = strVal(sources, 'state') ?? '';
  const contractDurationMonths =
    numVal(sources, 'contractDurationMonths', 'contract_duration_months', 'durationMonths') ??
    (isAmc ? 12 : null);

  const createdAt = strVal(sources, 'createdAt', 'created_at') ?? null;

  const rawBid = obj.myBid ?? obj.my_bid ?? obj.existingBid ?? obj.existing_bid ?? obj.bid;
  const myBid =
    rawBid && typeof rawBid === 'object' ? normalizeVendorBid(rawBid) : null;
  const existingBidId =
    myBid?.id ||
    strVal([obj], 'myBidId', 'my_bid_id', 'existingBidId', 'existing_bid_id', 'bidId') ||
    null;

  const title =
    strVal(sources, 'title') ??
    (capacityKw ? `Solar Array - ${capacityKw} kW` : 'Solar Requirement');

  const subtitle =
    strVal([obj], 'subtitle') ??
    buildSubtitle({
      capacityKw,
      propertyType,
      city,
      isAmc,
      contractDurationMonths,
    });

  // Never include customerPhone, phone, mobile, electricityBills, bills
  return {
    id: String(obj.requirementId ?? obj.requirement_id ?? obj.id ?? reqObj.id ?? ''),
    requirementId: String(obj.requirementId ?? obj.requirement_id ?? obj.id ?? reqObj.id ?? ''),
    code: strVal(sources, 'code', 'requirementCode', 'requirement_code') ?? null,
    title,
    subtitle,
    propertyType,
    solutionTypes,
    category: isAmc ? 'amc' : 'new_jobs',
    capacityKnown,
    capacityKw,
    city,
    state,
    area: strVal(sources, 'area') ?? null,
    pincode: strVal(sources, 'pincode') ?? null,
    bidsCount: numVal(sources, 'bidsCount', 'bids_count') ?? 0,
    saved: Boolean(obj.saved ?? obj.isSaved ?? obj.is_saved),
    biddingDeadline:
      strVal(
        sources,
        'biddingDeadline',
        'bidding_deadline',
        'deadline',
        'deadlineAt',
        'expiresAt',
      ) ?? null,
    requiresBattery: detectRequiresBattery(sources, solutionTypes),
    contractDurationMonths,
    timeBadge: formatRelativeTimeBadge(createdAt),
    existingBidId,
    myBid,
    projectCode:
      myBid?.projectCode ??
      strVal(sources, 'projectCode', 'project_code') ??
      null,
    createdAt,
    updatedAt: strVal(sources, 'updatedAt', 'updated_at') ?? null,
    raw: obj,
  };
}

export function normalizeVendorOpportunityDetail(
  raw: unknown,
): VendorOpportunityDetail {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const reqObj =
    obj.requirement && typeof obj.requirement === 'object'
      ? (obj.requirement as Record<string, unknown>)
      : {};
  const sources = [obj, reqObj];
  const base = normalizeVendorOpportunity(obj);

  const rawFiles =
    obj.files ??
    obj.photos ??
    obj.documents ??
    reqObj.files ??
    reqObj.photos ??
    [];

  // Never extract customer phone, email, or electricity bills
  return {
    ...base,
    timeline: strVal(sources, 'timeline') ?? null,
    financingRequired:
      typeof obj.financingRequired === 'boolean'
        ? obj.financingRequired
        : typeof reqObj.financingRequired === 'boolean'
          ? reqObj.financingRequired
          : null,
    purchaseModel: strVal(sources, 'purchaseModel', 'purchase_model') ?? null,
    notes: strVal(sources, 'notes', 'additionalNotes', 'description') ?? null,
    postedByLabel:
      strVal(sources, 'postedByLabel', 'customerMaskedName', 'postedBy') ?? null,
    memberSince: strVal(sources, 'memberSince', 'member_since') ?? null,
    files: normalizeOpportunityFiles(rawFiles, 'requirements'),
    infoRequests: normalizeInfoRequests(
      obj.infoRequests ?? obj.info_requests ?? base.myBid?.infoRequests ?? [],
    ),
  };
}

// === Error & Validation Helpers ===

const BID_FIELD_MAP: Record<string, string> = {
  totalPrice: 'projectPrice',
  total_price: 'projectPrice',
  price: 'projectPrice',
  panelBrand: 'panelType',
  panel_brand: 'panelType',
  inverterBrand: 'inverterType',
  inverter_brand: 'inverterType',
  cableBrand: 'cableType',
  cable_brand: 'cableType',
  batteryBrand: 'batteryType',
  battery_brand: 'batteryType',
  warranty: 'warrantyYears',
  'warranty.panel': 'warrantyYears',
  'warranty.inverter': 'warrantyYears',
  'warranty.workmanship': 'warrantyYears',
  installTimelineDays: 'installationWeeks',
  install_timeline_days: 'installationWeeks',
  documents: 'uploadedFiles',
  'documents[]': 'uploadedFiles',
  file: 'uploadedFiles',
  paymentTerms: 'paymentTerms',
  payment_terms: 'paymentTerms',
  specs: 'specs',
  items: 'items',
  monthlyPayment: 'amcMonthlyPayment',
  monthly_payment: 'amcMonthlyPayment',
  totalVisits: 'amcTotalVisit',
  total_visits: 'amcTotalVisit',
  coverage: 'coverage',
  reason: 'reason',
  description: 'description',
};

export function mapBid422Errors(err: unknown): Record<string, string> {
  const raw = fieldErrors(err);
  const mapped: Record<string, string> = {};
  for (const [key, msg] of Object.entries(raw)) {
    mapped[key] = msg;
    const uiKey = BID_FIELD_MAP[key];
    if (uiKey && !mapped[uiKey]) {
      mapped[uiKey] = msg;
    }
  }
  return mapped;
}

export function getCustomerBidErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.code === 'NETWORK_ERROR' || err.status === 0) {
      return 'No internet connection. Please try again.';
    }
    if (err.status === 409) {
      return (
        err.message ||
        'This action conflicts with the current state. Refreshing latest status.'
      );
    }
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    if (err.status === 404) {
      return err.message || 'Bid or requirement not found.';
    }
    if (err.status === 403) {
      return err.message || 'You do not have permission to perform this action.';
    }
    return err.message || 'Something went wrong. Please try again.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

export function getBidErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.code === 'NETWORK_ERROR' || err.status === 0) {
      return 'No internet connection. Please try again.';
    }
    if (err.status === 409) {
      return (
        err.message ||
        'You have already submitted a bid for this opportunity.'
      );
    }
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    if (err.status === 403) {
      return (
        err.message ||
        'Your KYC approval is required to access opportunities and submit bids.'
      );
    }
    return err.message || 'Something went wrong. Please try again.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

// === Vendor Phase R7 API Endpoints ===

// 1. GET /bids/opportunities — Eligible, open_for_bidding rows only.
export async function getOpportunities(
  filters: VendorOpportunityFilter = {},
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<PagedResult<VendorOpportunity>> {
  const query: Record<string, string | number | boolean> = { page, limit };
  if (filters.city?.trim()) query.city = filters.city.trim();
  if (filters.type?.trim()) query.type = filters.type.trim();
  if (filters.capacity !== undefined && filters.capacity !== '') {
    query.capacity = filters.capacity;
  }
  if (filters.category) query.category = filters.category;
  if (filters.search?.trim()) query.search = filters.search.trim();

  const res = await getPaged<unknown>('/bids/opportunities', {
    query,
    auth: true,
    signal,
  });

  return {
    items: res.items.map(normalizeVendorOpportunity),
    meta: res.meta,
  };
}

// 2. GET /bids/opportunities/:id — Opportunity detail (never bills/customer phone).
export async function getOpportunityDetail(
  id: string,
  signal?: AbortSignal,
): Promise<VendorOpportunityDetail> {
  const res = await get<unknown>(
    `/bids/opportunities/${encodeURIComponent(id)}`,
    { auth: true, signal },
  );
  return normalizeVendorOpportunityDetail(res);
}

// 3. POST /bids/opportunities/:id/save — Save opportunity.
export async function saveOpportunity(
  id: string,
): Promise<{ saved: boolean }> {
  await post<unknown>(
    `/bids/opportunities/${encodeURIComponent(id)}/save`,
    {},
    { auth: true },
  );
  return { saved: true };
}

// 4. DELETE /bids/opportunities/:id/save — Unsave opportunity.
export async function unsaveOpportunity(
  id: string,
): Promise<{ saved: boolean }> {
  await del<unknown>(
    `/bids/opportunities/${encodeURIComponent(id)}/save`,
    { auth: true },
  );
  return { saved: false };
}

// 5. POST /bids/opportunities/:id/report — Report opportunity with reason.
export async function reportOpportunity(
  id: string,
  payload: ReportOpportunityInput | string,
): Promise<{ reported: boolean; message?: string }> {
  const body =
    typeof payload === 'string'
      ? { reason: payload }
      : {
          reason: payload.reason.trim(),
          ...(payload.description?.trim()
            ? { description: payload.description.trim() }
            : {}),
        };
  const res = await post<Record<string, unknown>>(
    `/bids/opportunities/${encodeURIComponent(id)}/report`,
    body,
    { auth: true },
  );
  return {
    reported: true,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// 6. GET /vendor/saved-opportunities — Canonical Saved list endpoint.
export async function getSavedOpportunities(
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<PagedResult<VendorOpportunity>> {
  const res = await getSavedOpportunitiesRaw(page, limit, signal);
  return {
    items: res.items.map(item => ({
      ...normalizeVendorOpportunity(item),
      saved: true,
    })),
    meta: res.meta,
  };
}

function buildBidFormData(payload: CreateBidInput | UpdateBidInput): FormData {
  if (payload.documents && payload.documents.length > 0) {
    for (const doc of payload.documents) {
      const check = validateFile(doc, {
        maxSizeBytes: BID_FILE_MAX_BYTES,
        allowedTypes: BID_ALLOWED_MIME_TYPES,
      });
      if (!check.valid) {
        throw new ApiError({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: check.error || 'Only PDF, JPG, PNG files up to 10MB are allowed.',
          details: { documents: check.error || 'Invalid document' },
        });
      }
    }
  }

  const fields: Record<string, string | number | boolean> = {};
  if ('requirementId' in payload && payload.requirementId) {
    fields.requirementId = payload.requirementId;
  }
  if (payload.totalPrice !== undefined && payload.totalPrice !== '') {
    fields.totalPrice = String(payload.totalPrice).replace(/,/g, '').trim();
  }
  if (payload.paymentTerms !== undefined) {
    fields.paymentTerms = payload.paymentTerms;
  }
  if (payload.warranty !== undefined) {
    fields.warranty =
      typeof payload.warranty === 'string'
        ? payload.warranty
        : JSON.stringify(payload.warranty);
  }
  if (payload.installTimelineDays !== undefined) {
    fields.installTimelineDays = Number(payload.installTimelineDays);
  }
  if (payload.panelBrand !== undefined && payload.panelBrand.trim()) {
    fields.panelBrand = payload.panelBrand.trim();
  }
  if (payload.inverterBrand !== undefined && payload.inverterBrand.trim()) {
    fields.inverterBrand = payload.inverterBrand.trim();
  }
  if (payload.cableBrand !== undefined && payload.cableBrand.trim()) {
    fields.cableBrand = payload.cableBrand.trim();
  }
  if (payload.batteryBrand !== undefined && payload.batteryBrand.trim()) {
    fields.batteryBrand = payload.batteryBrand.trim();
  }
  if (payload.specs !== undefined) {
    fields.specs = payload.specs;
  }
  if (payload.financingAssist !== undefined) {
    fields.financingAssist = Boolean(payload.financingAssist);
  }
  if (payload.items !== undefined) {
    fields.items = JSON.stringify(payload.items);
  }
  if (payload.subsidyEstimate !== undefined && payload.subsidyEstimate !== '') {
    fields.subsidyEstimate = String(payload.subsidyEstimate)
      .replace(/,/g, '')
      .trim();
  }
  if (payload.isAmc) {
    fields.isAmc = true;
  }
  if (payload.monthlyPayment !== undefined && payload.monthlyPayment !== '') {
    fields.monthlyPayment = String(payload.monthlyPayment)
      .replace(/,/g, '')
      .trim();
  }
  if (payload.fullPayment !== undefined && payload.fullPayment !== '') {
    fields.fullPayment = String(payload.fullPayment).replace(/,/g, '').trim();
  }
  if (payload.totalVisits !== undefined && payload.totalVisits !== '') {
    fields.totalVisits = String(payload.totalVisits).trim();
  }
  if (payload.coverage !== undefined && payload.coverage.trim()) {
    fields.coverage = payload.coverage.trim();
  }
  if (payload.contractDurationMonths !== undefined) {
    fields.contractDurationMonths = payload.contractDurationMonths;
  }

  return buildFormData(
    fields,
    payload.documents && payload.documents.length > 0
      ? { 'documents[]': payload.documents }
      : {},
  );
}

// 7. POST /bids — Create bid (multipart fields + documents[], before deadline).
export async function createBid(payload: CreateBidInput): Promise<VendorBid> {
  if (payload.biddingDeadline) {
    const deadline = getDeadlineInfo(payload.biddingDeadline);
    if (deadline.isExpired) {
      throw new ApiError({
        status: 400,
        code: 'DEADLINE_PASSED',
        message: 'Bidding deadline has passed for this opportunity.',
      });
    }
  }

  const formData = buildBidFormData(payload);
  const res = await post<unknown>('/bids', undefined, {
    formData,
    auth: true,
  });
  return normalizeVendorBid(res);
}

// 8. PUT /bids/:id — Edit bid until deadline; resets to pending_verification.
export async function updateBid(
  bidId: string,
  payload: UpdateBidInput,
): Promise<VendorBid> {
  if (payload.biddingDeadline) {
    const deadline = getDeadlineInfo(payload.biddingDeadline);
    if (deadline.isExpired) {
      throw new ApiError({
        status: 400,
        code: 'DEADLINE_PASSED',
        message: 'Bidding deadline has passed. You can no longer edit this bid.',
      });
    }
  }

  const formData = buildBidFormData(payload);
  const res = await put<unknown>(`/bids/${encodeURIComponent(bidId)}`, undefined, {
    formData,
    auth: true,
  });
  const normalized = normalizeVendorBid(res);
  return {
    ...normalized,
    status: normalized.status || 'pending_verification',
  };
}

// 9. DELETE /bids/:id — Withdraw bid.
export async function withdrawBid(
  bidId: string,
): Promise<{ withdrawn: boolean }> {
  await del<unknown>(`/bids/${encodeURIComponent(bidId)}`, { auth: true });
  return { withdrawn: true };
}

// 10. GET /bids/mine — Vendor's bids list (won / lost / pending / live / rejected / withdrawn).
export async function getMyBids(
  filters: { status?: string; category?: 'new_jobs' | 'amc' } = {},
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<PagedResult<VendorBid>> {
  const query: Record<string, string | number | boolean> = { page, limit };
  if (filters.status && filters.status !== 'all') {
    query.status = filters.status;
  }
  if (filters.category) {
    query.category = filters.category;
  }
  const res = await getPaged<unknown>('/bids/mine', {
    query,
    auth: true,
    signal,
  });
  return {
    items: res.items.map(normalizeVendorBid),
    meta: res.meta,
  };
}

// 11. POST /bids/info-requests/:id/reply — Reply to customer question.
export async function replyToInfoRequest(
  infoRequestId: string,
  message: string,
): Promise<VendorInfoRequest> {
  const trimmed = message.trim();
  if (!trimmed) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please enter a reply message.',
      details: { message: 'Please enter a reply message.' },
    });
  }
  const res = await post<unknown>(
    `/bids/info-requests/${encodeURIComponent(infoRequestId)}/reply`,
    { message: trimmed },
    { auth: true },
  );
  const rec = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  return {
    id: String(rec.id ?? infoRequestId),
    bidId: strVal([rec], 'bidId', 'bid_id'),
    question: strVal([rec], 'question', 'message') ?? '',
    reply: strVal([rec], 'reply', 'replyMessage') ?? trimmed,
    repliedAt: strVal([rec], 'repliedAt', 'replied_at') ?? new Date().toISOString(),
    createdAt: strVal([rec], 'createdAt', 'created_at') ?? null,
    status: 'replied',
  };
}

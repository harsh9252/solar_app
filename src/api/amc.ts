/**
 * AMC API service (/amc/*) — Annual Maintenance Contract management.
 *
 * Covers: AMC config (mode, plans), subscription management, requirements (bid-based),
 * visits scheduling/completion, and vendor assignments.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, patch } from './client';
import { buildFormData, PickedFile } from './upload';
import { ApiError } from './errors';

export type AmcMode = 'bidding' | 'plans' | 'both';

export interface AmcConfig {
  mode: AmcMode;
  plans: AmcPlan[];
}

export interface AmcPlan {
  id: string;
  name: string;
  visits: number;
  price: string;
  features: string[];
}

export interface AmcRequirement {
  id: string;
  projectCode: string;
  monthlyPrice: number;
  visitsPerYear: number;
  coverage: string;
  responseTime: string;
  partsIncluded: string[];
  terms: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AmcSubscription {
  id: string;
  projectCode: string;
  planName: string;
  status: 'active' | 'expired' | 'cancelled';
  monthlyPrice: number;
  totalAmount: number;
  visitsConsumed: number;
  totalVisits: number;
  nextVisit: string;
  visitsRemaining: number;
}

export interface AmcVisitSchedule {
  id: string;
  projectCode: string;
  scheduledDate: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  report?: AmcVisitReport;
}

export interface AmcVisitReport {
  id: string;
  reportDate: string;
  visitedBy: string;
  observations: string;
  photos: string[];
  status: 'pending' | 'completed';
}

export interface AmcAssignedContract {
  id: string;
  projectCode: string;
  planName: string;
  mode: AmcMode;
  status: 'active' | 'expired';
  monthlyPrice: number;
  totalAmount: number;
}

export interface AmcRequirementForm {
  projectCode: string;
  monthlyPrice: number;
  visitsPerYear: number;
  coverage: string;
  responseTime: string;
  partsIncluded: string[];
  terms: string;
}

// === 1. GET /amc/config ===
// Public amc_mode: bidding | plans | both.

export function getAmcConfig(): Promise<{
  success: boolean;
  config?: AmcConfig;
  error?: { code: string; message: string; details: unknown };
}> {
  return get('/amc/config', { auth: false });
}

// === 2. GET /amc/plans ===
// Public Fixed plans (Basic 4 / Standard 6 / Premium 9 visits). amc_mode plans/both par dikhao.

export function getAmcPlans(): Promise<{
  success: boolean;
  plans: AmcPlan[];
  error?: { code: string; message: string; details: unknown };
}> {
  return get('/amc/plans', { auth: false });
}

// === 3. POST /amc/subscribe ===
// Customer Subscribe to a fixed plan.

export function subscribeToPlan(
  projectCode: string,
  planId: string,
): Promise<{
  success: boolean;
  subscription?: AmcSubscription;
  error?: { code: string; message: string; details: unknown };
}> {
  return post<{
    success: boolean;
    subscription?: AmcSubscription;
    error?: { code: string; message: string; details: unknown };
  }>(
    '/amc/subscribe',
    { projectCode, planId },
    { auth: true },
  );
}

// === 4. POST /amc/requirements ===
// Customer Bid-based AMC requirement, multipart photos[], files[].

export function raiseAmcRequirement(
  options: {
    projectCode: string;
    monthlyPrice: number;
    visitsPerYear: number;
    coverage: string;
    responseTime: string;
    partsIncluded: string[];
    terms: string;
    photos?: PickedFile[];
    files?: PickedFile[];
  },
): Promise<{
  success: boolean;
  requirement?: AmcRequirement;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({
    projectCode: options.projectCode,
    monthlyPrice: String(options.monthlyPrice),
    visitsPerYear: String(options.visitsPerYear),
    coverage: options.coverage,
    responseTime: options.responseTime,
    partsIncluded: JSON.stringify(options.partsIncluded),
    terms: options.terms,
  }, { photos: options.photos, files: option.files });
  return post<{
    success: boolean;
    requirement?: AmcRequirement;
    error?: { code: string; message: string; details: unknown };
  }>(
    '/amc/requirements',
    undefined,
    { formData, auth: true },
  );
}

// === 5. GET /amc/requirements ===
// Customer My AMC requirements (bids ke liye /bids/requirement/:id reuse).

export function getMyAmcRequirements(): Promise<{
  success: boolean;
  requirements: AmcRequirement[];
  meta?: any;
}> {
  return get('/amc/requirements', { auth: true });
}

// === 6. GET /amc/subscriptions ===
// Customer My subscriptions.

export function getMySubscriptions(): Promise<{
  success: boolean;
  subscriptions: AmcSubscription[];
  meta?: any;
}> {
  return get('/amc/subscriptions', { auth: true });
}

// === 7. GET /amc/subscriptions/:id ===
// Customer/Vend Detail + visits timeline.

export function getAmcSubscriptionDetail(
  subscriptionId: string,
): Promise<{
  success: boolean;
  subscription?: AmcSubscription;
  visits?: AmcVisitSchedule[];
  error?: { code: string; message: string; details: unknown };
}> {
  return get(`/amc/subscriptions/${encodeURIComponent(subscriptionId)}`, { auth: true });
}

// === 8. POST /amc/subscriptions/:id/schedule-visit ===
// Customer multipart files/photos/report.

export function scheduleVisit(
  subscriptionId: string,
  options: {
    files?: PickedFile[];
    photos?: PickedFile[];
    report?: string;
  },
): Promise<{
  success: boolean;
  visit?: AmcVisitSchedule;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({}, { files: options.files, photos: option.photos });
  // Include report as a field
  const formDataWithReport = buildFormData(
    { report: options.report },
    { files: option.files, photos: options.photos }
  );
  return post<{
    success: boolean;
    visit?: AmcVisitSchedule;
    error?: { code: string; message: string; details: unknown };
  }>(
    `/amc/subscriptions/${encodeURIComponent(subscriptionId)}/schedule-visit`,
    undefined,
    { formData: formDataWithReport, auth: true },
  );
}

// === 9. POST /amc/subscriptions/:id/renew ===
// Customer Renew.

export function renewSubscription(
  subscriptionId: string,
): Promise<{
  success: boolean;
  subscription?: AmcSubscription;
  error?: { code: string; message: string; details: unknown };
}> {
  return post<{
    success: boolean;
    subscription?: AmcSubscription;
    error?: { code: string; message: string; details: unknown };
  }>(
    `/amc/subscriptions/${encodeURIComponent(subscriptionId)}/renew`,
    {},
    { auth: true },
  );
}

// === 10. GET /amc/assigned ===
// Vendor Assigned AMC contracts.

export function getAssignedAmcContracts(): Promise<{
  success: boolean;
  contracts: AmcAssignedContract[];
  error?: { code: string; message: string; details: unknown };
}> {
  return get('/amc/assigned', { auth: true });
}

// === 11. POST /amc/visits/:id/schedule ===
// Vendor Schedule visit.

export function vendorScheduleVisit(
  visitId: string,
): Promise<{
  success: boolean;
  visit?: AmcVisitSchedule;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/amc/visits/${encodeURIComponent(visitId)}/schedule`, {}, { auth: true });
}

// === 12. POST /amc/visits/:id/complete ===
// Vendor multipart files/photos/report.

export function vendorCompleteVisit(
  visitId: string,
  options: {
    files?: PickedFile[];
    photos?: PickedFile[];
    report: string;
  },
): Promise<{
  success: boolean;
  visit?: AmcVisitSchedule;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({ report: options.report }, { files: option.files, photos: option.photos });
  return post<{
    success: boolean;
    visit?: AmcVisitSchedule;
    error?: { code: string; message: string; details: unknown };
  }>(
    `/amc/visits/${encodeURIComponent(visitId)}/complete`,
    undefined,
    { formData, auth: true },
  );
}

export type { 
  AmcMode, 
  AmcConfig, 
  AmcPlan, 
  AmcRequirement, 
  AmcSubscription, 
  AmcVisitSchedule, 
  AmcVisitReport, 
  AmcAssignedContract, 
  AmcRequirementForm,
  getAmcConfig,
  getAmcPlans,
  subscribeToPlan,
  raiseAmcRequirement,
  getMyAmcRequirements,
  getMySubscriptions,
  getAmcSubscriptionDetail,
  scheduleVisit,
  renewSubscription,
  getAssignedAmcContracts,
  vendorScheduleVisit,
  vendorCompleteVisit
};

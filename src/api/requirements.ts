/**
 * Requirements API service (/requirements/*) routed through shared apiClient.
 *
 * Covers Phase R6: Customer requirement posting (Path A & Path B),
 * listing, detail + status history + bids count, editing, file deletion,
 * notes/replies, cancellation, duplication, and draft/422 helpers.
 */

import { del, get, getPaged, PaginationMeta, post, put } from './client';
import { ApiError, fieldErrors, isApiError } from './errors';
import { fileUrl } from './files';
import { buildFormData, PickedFile, validateFile } from './upload';

export const REQUIREMENT_DRAFT_KEY = 'zbe_req_draft';

export const MAX_REQUIREMENT_PHOTOS = 10;
export const MIN_ELECTRICITY_BILLS = 3;
export const MAX_ELECTRICITY_BILLS = 6;
export const REQUIREMENT_FILE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const REQUIREMENT_PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export const REQUIREMENT_BILL_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
];

/**
 * Single place controlling FormData multipart field keys for /requirements.
 */
export const REQUIREMENT_FORM_KEYS = {
  solutionTypes: 'solutionTypes[]',
  photos: 'photos[]',
  electricityBills: 'electricityBills[]',
} as const;

export type PropertyType = 'residential' | 'commercial' | 'industrial';

export type SolutionTypeCode =
  | 'rooftop-solar'
  | 'solar-heater'
  | 'solar-pump'
  | 'wind-turbine'
  | 'bos'
  | 'battery-storage'
  | 'solar-battery';

export type UiSystemType =
  | 'rooftop'
  | 'heater'
  | 'battery'
  | 'pump'
  | 'solarBattery'
  | 'wind'
  | 'bos';

export type PurchaseModel = 'standard' | 'resco_ppa';

export type RequirementStatus =
  | 'submitted'
  | 'needs_changes'
  | 'awaiting_estimation'
  | 'open_for_bidding'
  | 'bidding_closed'
  | 'finalized'
  | 'cancelled'
  | 'rejected'
  | string;

export const REQUIREMENT_STATUS_CHIPS: Array<{
  key: string;
  label: string;
}> = [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'needs_changes', label: 'Needs Changes' },
  { key: 'awaiting_estimation', label: 'Awaiting Estimation' },
  { key: 'open_for_bidding', label: 'Open for Bidding' },
  { key: 'bidding_closed', label: 'Bidding Closed' },
  { key: 'finalized', label: 'Finalized' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'rejected', label: 'Rejected' },
];

export const SOLUTION_TYPE_LABELS: Record<string, string> = {
  'rooftop-solar': 'Rooftop solar',
  'solar-heater': 'Solar heater',
  'solar-pump': 'Solar pump',
  'wind-turbine': 'Wind turbine',
  bos: 'BOS (balance of system)',
  'battery-storage': 'Battery storage',
  'solar-battery': 'Solar + battery storage',
};

export const UI_TO_API_SOLUTION_TYPE: Record<UiSystemType, SolutionTypeCode> = {
  rooftop: 'rooftop-solar',
  heater: 'solar-heater',
  battery: 'battery-storage',
  pump: 'solar-pump',
  solarBattery: 'solar-battery',
  wind: 'wind-turbine',
  bos: 'bos',
};

export const API_TO_UI_SOLUTION_TYPE: Record<string, UiSystemType> = {
  'rooftop-solar': 'rooftop',
  rooftop: 'rooftop',
  'solar-heater': 'heater',
  heater: 'heater',
  'battery-storage': 'battery',
  battery: 'battery',
  'solar-pump': 'pump',
  pump: 'pump',
  'solar-battery': 'solarBattery',
  solarBattery: 'solarBattery',
  'wind-turbine': 'wind',
  wind: 'wind',
  bos: 'bos',
};

export function toApiSolutionTypes(
  types: Array<string>,
): SolutionTypeCode[] {
  const result: SolutionTypeCode[] = [];
  for (const t of types) {
    const mapped =
      UI_TO_API_SOLUTION_TYPE[t as UiSystemType] ??
      (t as SolutionTypeCode);
    if (mapped && !result.includes(mapped)) {
      result.push(mapped);
    }
  }
  return result;
}

export function toUiSystemTypes(types: Array<string>): UiSystemType[] {
  const result: UiSystemType[] = [];
  for (const t of types) {
    const mapped = API_TO_UI_SOLUTION_TYPE[t];
    if (mapped && !result.includes(mapped)) {
      result.push(mapped);
    }
  }
  return result;
}

export function formatSolutionTypesLabel(types: string[]): string {
  if (!types || types.length === 0) return 'Solar Panels';
  return types
    .map(t => {
      const api = UI_TO_API_SOLUTION_TYPE[t as UiSystemType] ?? t;
      return SOLUTION_TYPE_LABELS[api] ?? t;
    })
    .join(', ');
}

export interface RequirementDraftFile extends PickedFile {
  id?: string;
  isExisting?: boolean;
  category?: 'photo' | 'electricity_bill';
}

export interface RequirementFile {
  id: string;
  name: string;
  type: string;
  mimeType?: string;
  category: 'photo' | 'electricity_bill' | 'document';
  url: string;
  filename?: string;
  size?: number | null;
  uploader?: 'customer' | 'admin' | 'vendor';
  createdAt?: string;
}

export interface RequirementStatusHistoryItem {
  status: string;
  note?: string | null;
  at?: string;
  by?: string;
}

export interface RequirementNote {
  id: string;
  text: string;
  createdAt?: string;
  createdBy?: string;
  isAdmin?: boolean;
}

export interface RequirementAdminChangeRequest {
  message: string;
  fields?: string[];
  requestedAt?: string;
  requestedBy?: string;
}

export interface RequirementSummary {
  id: string;
  code: string;
  title: string;
  propertyType: PropertyType | string;
  solutionTypes: string[];
  status: RequirementStatus;
  capacityKnown: boolean;
  capacityKw: number | null;
  suggestedCapacityKw?: number | null;
  state: string;
  city: string;
  area?: string | null;
  pincode?: string | null;
  bidsCount: number;
  feeAmount?: number | null;
  feeStatus?: string | null;
  createdAt?: string;
  updatedAt?: string;
  raw?: Record<string, unknown>;
}

export interface RequirementDetail extends RequirementSummary {
  lat?: number | null;
  lng?: number | null;
  timeline?: string | null;
  financingRequired?: boolean | null;
  purchaseModel?: PurchaseModel | string | null;
  searchRadius?: number | null;
  notesText?: string | null;
  notes: RequirementNote[];
  statusHistory: RequirementStatusHistoryItem[];
  files: RequirementFile[];
  photos: RequirementFile[];
  electricityBills: RequirementFile[];
  adminChangeRequest?: RequirementAdminChangeRequest | null;
  cancellationReason?: string | null;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
}

export interface RequirementCreateInput {
  title: string;
  propertyType: PropertyType | string;
  solutionTypes: string[];
  capacityKnown: boolean;
  capacityKw?: number | null;
  state: string;
  city: string;
  area?: string;
  pincode?: string;
  lat?: number | null;
  lng?: number | null;
  timeline?: string;
  financingRequired?: boolean;
  purchaseModel?: PurchaseModel | string;
  searchRadius?: number | null;
  notes?: string;
  photos?: PickedFile[];
  electricityBills?: PickedFile[];
}

export type RequirementUpdateInput = Partial<RequirementCreateInput>;

export type RequirementWizardStep =
  | 'postRequirement'
  | 'capacity'
  | 'projectLocation'
  | 'projectPhotos'
  | 'projectRequirements'
  | 'payFees';

export interface RequirementWizardDraft {
  mode: 'create' | 'edit';
  editingId?: string;
  editingCode?: string;
  currentStep: RequirementWizardStep;
  title: string;
  propertyType: PropertyType | null;
  systemTypes: UiSystemType[];
  capacityOption: 'known' | 'unknown';
  capacityKw: number;
  state: string;
  city: string;
  area: string;
  pincode: string;
  lat: number | null;
  lng: number | null;
  locationMode: 'current' | 'manual';
  timeline: string;
  financingRequired: boolean;
  purchaseModel: PurchaseModel;
  searchRadius: number | null;
  notes: string;
  photos: RequirementDraftFile[];
  electricityBills: RequirementDraftFile[];
  updatedAt: number;
}

export interface RequirementsListFilters {
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export interface RequirementsListResult {
  items: RequirementSummary[];
  meta: PaginationMeta;
}

export function isRequirementEditable(status?: string | null): boolean {
  if (!status) return false;
  const s = status.trim().toLowerCase();
  return s === 'submitted' || s === 'needs_changes';
}

export function isRequirementCancellable(status?: string | null): boolean {
  if (!status) return false;
  const s = status.trim().toLowerCase();
  return s !== 'finalized' && s !== 'cancelled' && s !== 'rejected';
}

export function getRequirementActionErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.status === 409 || err.status === 403) {
      return (
        err.message ||
        'This requirement is locked after approval and can no longer be edited.'
      );
    }
    return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Unable to complete the request. Please try again.';
}

const STEP1_FIELDS = new Set([
  'title',
  'propertyType',
  'property_type',
  'solutionTypes',
  'solutionTypes[]',
  'solution_types',
]);

const STEP2_FIELDS = new Set([
  'capacityKnown',
  'capacity_known',
  'capacityKw',
  'capacity_kw',
  'capacity',
]);

const STEP3_FIELDS = new Set([
  'state',
  'city',
  'area',
  'address',
  'pincode',
  'lat',
  'lng',
  'location',
]);

const STEP4_FIELDS = new Set([
  'photos',
  'photos[]',
  'electricityBills',
  'electricityBills[]',
  'electricity_bills',
  'bills',
  'notes',
]);

export interface Mapped422Result {
  targetStep: RequirementWizardStep | null;
  stepErrors: Record<string, string>;
  allFieldErrors: Record<string, string>;
  generalMessage: string;
}

/**
 * Maps 422 validation errors from POST/PUT /requirements back to the owning
 * wizard step and inline field keys.
 */
export function mapRequirement422ToStep(err: unknown): Mapped422Result {
  const rawErrors = fieldErrors(err);
  const allFieldErrors: Record<string, string> = {};
  const stepErrors: Record<string, string> = {};
  let targetStep: RequirementWizardStep | null = null;

  const setPriorityStep = (step: RequirementWizardStep) => {
    const order: RequirementWizardStep[] = [
      'postRequirement',
      'capacity',
      'projectLocation',
      'projectPhotos',
    ];
    if (!targetStep) {
      targetStep = step;
      return;
    }
    if (order.indexOf(step) < order.indexOf(targetStep)) {
      targetStep = step;
    }
  };

  for (const [rawKey, message] of Object.entries(rawErrors)) {
    const cleanKey = rawKey.replace(/\[\d*\]$/, '');
    allFieldErrors[cleanKey] = message;

    if (STEP1_FIELDS.has(rawKey) || STEP1_FIELDS.has(cleanKey)) {
      setPriorityStep('postRequirement');
      if (cleanKey === 'property_type') stepErrors.propertyType = message;
      else if (cleanKey === 'solution_types' || cleanKey === 'solutionTypes') {
        stepErrors.systemTypes = message;
      } else {
        stepErrors[cleanKey] = message;
      }
    } else if (STEP2_FIELDS.has(rawKey) || STEP2_FIELDS.has(cleanKey)) {
      setPriorityStep('capacity');
      stepErrors[cleanKey] = message;
    } else if (STEP3_FIELDS.has(rawKey) || STEP3_FIELDS.has(cleanKey)) {
      setPriorityStep('projectLocation');
      if (cleanKey === 'address') stepErrors.area = message;
      else stepErrors[cleanKey] = message;
    } else if (STEP4_FIELDS.has(rawKey) || STEP4_FIELDS.has(cleanKey)) {
      setPriorityStep('projectPhotos');
      if (
        cleanKey === 'electricity_bills' ||
        cleanKey === 'electricityBills' ||
        cleanKey === 'bills'
      ) {
        stepErrors.electricityBills = message;
      } else if (cleanKey === 'photos') {
        stepErrors.photos = message;
      } else {
        stepErrors[cleanKey] = message;
      }
    }
  }

  const generalMessage = isApiError(err)
    ? err.message
    : err instanceof Error
      ? err.message
      : 'Please check the highlighted fields.';

  // If 422 message mentions bills/photos without structured field details, route to step 4
  if (!targetStep && isApiError(err) && err.status === 422) {
    const lower = generalMessage.toLowerCase();
    if (lower.includes('bill') || lower.includes('photo')) {
      targetStep = 'projectPhotos';
      if (lower.includes('bill')) {
        stepErrors.electricityBills = generalMessage;
      } else {
        stepErrors.photos = generalMessage;
      }
    } else if (lower.includes('state') || lower.includes('city') || lower.includes('pincode')) {
      targetStep = 'projectLocation';
    } else if (lower.includes('capacity')) {
      targetStep = 'capacity';
    } else {
      targetStep = 'postRequirement';
    }
  }

  return {
    targetStep,
    stepErrors,
    allFieldErrors,
    generalMessage,
  };
}

function strVal(
  sources: Array<Record<string, unknown>>,
  ...keys: string[]
): string | undefined {
  for (const src of sources) {
    for (const key of keys) {
      const v = src[key];
      if (typeof v === 'string' && v.trim()) {
        return v.trim();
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
      const v = src[key];
      if (typeof v === 'number' && Number.isFinite(v)) {
        return v;
      }
      if (typeof v === 'string' && v.trim() !== '') {
        const parsed = Number(v);
        if (Number.isFinite(parsed)) return parsed;
      }
    }
  }
  return null;
}

function boolVal(
  sources: Array<Record<string, unknown>>,
  ...keys: string[]
): boolean | undefined {
  for (const src of sources) {
    for (const key of keys) {
      const v = src[key];
      if (typeof v === 'boolean') return v;
      if (v === 'true' || v === 1 || v === '1') return true;
      if (v === 'false' || v === 0 || v === '0') return false;
    }
  }
  return undefined;
}

function toStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()));
  }
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        return parsed.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()));
      }
    } catch {
      return val
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function resolveRequirementFileUrl(rawUrl?: string, filename?: string): string {
  if (rawUrl && (rawUrl.startsWith('http://') || rawUrl.startsWith('https://'))) {
    return rawUrl;
  }
  const cleanName =
    filename ||
    (rawUrl ? rawUrl.split('/').filter(Boolean).pop() : undefined) ||
    '';
  return cleanName ? fileUrl('requirements', cleanName) : '';
}

function normalizeFile(
  raw: unknown,
  fallbackCategory: 'photo' | 'electricity_bill' | 'document',
): RequirementFile | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    const name = raw.split('/').filter(Boolean).pop() || raw;
    return {
      id: name,
      name,
      type: fallbackCategory === 'electricity_bill' ? 'application/pdf' : 'image/jpeg',
      category: fallbackCategory,
      url: resolveRequirementFileUrl(raw, name),
      filename: name,
    };
  }
  if (typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawCategory = (
    strVal([obj], 'category', 'fileType', 'file_type', 'kind') ?? ''
  ).toLowerCase();
  const category: RequirementFile['category'] =
    rawCategory.includes('bill')
      ? 'electricity_bill'
      : rawCategory.includes('photo') || rawCategory.includes('image')
        ? 'photo'
        : fallbackCategory;

  const rawUrl = strVal([obj], 'url', 'fileUrl', 'file_url', 'path');
  const filename =
    strVal([obj], 'filename', 'fileName', 'file_name', 'storedName', 'stored_name') ??
    (rawUrl ? rawUrl.split('/').filter(Boolean).pop() : undefined);
  const name =
    strVal([obj], 'originalName', 'original_name', 'name', 'fileName', 'file_name') ??
    filename ??
    'Attachment';
  const mime =
    strVal([obj], 'mimeType', 'mime_type', 'contentType', 'type') ??
    (name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

  return {
    id: String(obj.id ?? obj.fileId ?? obj.file_id ?? filename ?? name),
    name,
    type: mime,
    mimeType: mime,
    category,
    url: resolveRequirementFileUrl(rawUrl, filename),
    filename,
    size: typeof obj.size === 'number' ? obj.size : null,
    uploader: (strVal([obj], 'uploader', 'uploadedByRole') as
      | 'customer'
      | 'admin'
      | 'vendor'
      | undefined) ?? 'customer',
    createdAt: strVal([obj], 'createdAt', 'created_at'),
  };
}

export function normalizeRequirementSummary(raw: unknown): RequirementSummary {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const loc =
    obj.location && typeof obj.location === 'object'
      ? (obj.location as Record<string, unknown>)
      : {};
  const sources = [obj, loc];

  const id = String(obj.id ?? obj.requirementId ?? obj.requirement_id ?? obj.code ?? '');
  const code =
    strVal(sources, 'code', 'projectCode', 'project_code', 'requirementCode') ??
    id;

  const rawSolutions =
    obj.solutionTypes ?? obj.solution_types ?? obj.systemTypes ?? obj.system_types;

  const bidsObj =
    obj.bids && typeof obj.bids === 'object'
      ? (obj.bids as Record<string, unknown>)
      : undefined;

  return {
    id: id || code,
    code: code || id,
    title: strVal(sources, 'title', 'name') ?? 'Solar Requirement',
    propertyType:
      (strVal(sources, 'propertyType', 'property_type') as PropertyType | undefined) ??
      'residential',
    solutionTypes: toStringArray(rawSolutions),
    status: (strVal(sources, 'status') ?? 'submitted').toLowerCase(),
    capacityKnown:
      boolVal(sources, 'capacityKnown', 'capacity_known') ??
      numVal(sources, 'capacityKw', 'capacity_kw') !== null,
    capacityKw: numVal(sources, 'capacityKw', 'capacity_kw'),
    suggestedCapacityKw: numVal(
      sources,
      'suggestedCapacityKw',
      'suggested_capacity_kw',
      'recommendedCapacityKw',
      'recommended_capacity_kw',
    ),
    state: strVal(sources, 'state') ?? '',
    city: strVal(sources, 'city') ?? '',
    area: strVal(sources, 'area', 'address', 'locality') ?? null,
    pincode: strVal(sources, 'pincode', 'postalCode', 'postal_code') ?? null,
    bidsCount:
      numVal(
        bidsObj ? [obj, bidsObj] : [obj],
        'bidsCount',
        'bids_count',
        'count',
        'totalBids',
      ) ?? 0,
    feeAmount: numVal(
      sources,
      'feeAmount',
      'fee_amount',
      'estimationFee',
      'capacityEstimationFee',
    ),
    feeStatus: strVal(sources, 'feeStatus', 'fee_status') ?? null,
    createdAt: strVal(sources, 'createdAt', 'created_at'),
    updatedAt: strVal(sources, 'updatedAt', 'updated_at'),
    raw: obj,
  };
}

export function normalizeRequirementDetail(raw: unknown): RequirementDetail {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const inner =
    obj.requirement && typeof obj.requirement === 'object'
      ? (obj.requirement as Record<string, unknown>)
      : obj;
  const loc =
    inner.location && typeof inner.location === 'object'
      ? (inner.location as Record<string, unknown>)
      : {};
  const sources = [inner, loc];

  const summary = normalizeRequirementSummary(inner);

  // Files: may arrive as photos[], electricityBills[], and/or files[]
  const collectedFiles: RequirementFile[] = [];
  const seenFileKeys = new Set<string>();
  const pushFile = (f: RequirementFile | null) => {
    if (!f) return;
    const key = `${f.id}:${f.name}:${f.category}`;
    if (seenFileKeys.has(key)) return;
    seenFileKeys.add(key);
    collectedFiles.push(f);
  };

  if (Array.isArray(inner.photos)) {
    inner.photos.forEach(item => pushFile(normalizeFile(item, 'photo')));
  }
  const billsRaw = inner.electricityBills ?? inner.electricity_bills;
  if (Array.isArray(billsRaw)) {
    billsRaw.forEach(item => pushFile(normalizeFile(item, 'electricity_bill')));
  }
  if (Array.isArray(inner.files)) {
    inner.files.forEach(item => pushFile(normalizeFile(item, 'photo')));
  }

  const photos = collectedFiles.filter(f => f.category === 'photo');
  const electricityBills = collectedFiles.filter(
    f => f.category === 'electricity_bill',
  );

  // Status history
  const historyRaw = Array.isArray(inner.statusHistory)
    ? inner.statusHistory
    : Array.isArray(inner.status_history)
      ? inner.status_history
      : Array.isArray(inner.history)
        ? inner.history
        : [];
  const statusHistory: RequirementStatusHistoryItem[] = historyRaw
    .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
    .map(h => ({
      status: String(h.status ?? h.toStatus ?? h.to_status ?? ''),
      note:
        strVal([h], 'note', 'reason', 'comment', 'message') ?? null,
      at: strVal([h], 'at', 'createdAt', 'created_at', 'timestamp'),
      by: strVal([h], 'by', 'actor', 'updatedBy', 'updated_by'),
    }))
    .filter(h => Boolean(h.status));

  // Notes list
  const notesRaw = Array.isArray(inner.notesList)
    ? inner.notesList
    : Array.isArray(inner.requirementNotes)
      ? inner.requirementNotes
      : Array.isArray(inner.notes)
        ? inner.notes
        : [];
  const notes: RequirementNote[] = notesRaw
    .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
    .map((n, idx) => ({
      id: String(n.id ?? idx),
      text: strVal([n], 'text', 'note', 'message', 'content') ?? '',
      createdAt: strVal([n], 'createdAt', 'created_at'),
      createdBy: strVal([n], 'createdBy', 'created_by', 'authorName', 'author_name'),
      isAdmin:
        Boolean(n.isAdmin ?? n.is_admin) ||
        strVal([n], 'role', 'authorRole', 'author_role')?.toLowerCase() === 'admin',
    }))
    .filter(n => Boolean(n.text));

  // Admin change request
  const rawCr =
    inner.adminChangeRequest ??
    inner.admin_change_request ??
    inner.changeRequest ??
    inner.change_request;
  let adminChangeRequest: RequirementAdminChangeRequest | null = null;
  if (typeof rawCr === 'string' && rawCr.trim()) {
    adminChangeRequest = { message: rawCr.trim() };
  } else if (rawCr && typeof rawCr === 'object') {
    const crObj = rawCr as Record<string, unknown>;
    const msg = strVal([crObj], 'message', 'reason', 'note', 'notes');
    if (msg) {
      adminChangeRequest = {
        message: msg,
        fields: Array.isArray(crObj.fields)
          ? crObj.fields.filter((x): x is string => typeof x === 'string')
          : undefined,
        requestedAt: strVal([crObj], 'requestedAt', 'requested_at', 'createdAt'),
        requestedBy: strVal([crObj], 'requestedBy', 'requested_by'),
      };
    }
  } else if (summary.status === 'needs_changes') {
    const fallbackNote = strVal(
      sources,
      'adminNotes',
      'admin_notes',
      'changeRequestNote',
      'change_request_note',
      'rejectionReason',
    );
    if (fallbackNote) {
      adminChangeRequest = { message: fallbackNote };
    }
  }

  return {
    ...summary,
    lat: numVal(sources, 'lat', 'latitude'),
    lng: numVal(sources, 'lng', 'longitude'),
    timeline: strVal(sources, 'timeline') ?? null,
    financingRequired:
      boolVal(sources, 'financingRequired', 'financing_required') ?? null,
    purchaseModel:
      strVal(sources, 'purchaseModel', 'purchase_model') ?? 'standard',
    searchRadius: numVal(sources, 'searchRadius', 'search_radius'),
    notesText:
      typeof inner.notes === 'string'
        ? inner.notes
        : strVal(sources, 'notesText', 'additionalNotes', 'additional_notes') ?? null,
    notes,
    statusHistory,
    files: collectedFiles,
    photos,
    electricityBills,
    adminChangeRequest,
    cancellationReason:
      strVal(sources, 'cancellationReason', 'cancellation_reason', 'cancelReason') ??
      null,
    cancelledBy: strVal(sources, 'cancelledBy', 'cancelled_by') ?? null,
    cancelledAt: strVal(sources, 'cancelledAt', 'cancelled_at') ?? null,
  };
}

/**
 * Validates and builds multipart FormData for POST / PUT /requirements.
 */
export function buildRequirementFormData(
  input: RequirementCreateInput | RequirementUpdateInput,
): FormData {
  const fields: Record<string, string | number | boolean | string[] | undefined> = {};

  if (input.title !== undefined) fields.title = input.title.trim();
  if (input.propertyType !== undefined) fields.propertyType = input.propertyType;
  if (input.solutionTypes !== undefined) {
    fields[REQUIREMENT_FORM_KEYS.solutionTypes] = toApiSolutionTypes(
      input.solutionTypes,
    );
  }
  if (input.capacityKnown !== undefined) {
    fields.capacityKnown = String(input.capacityKnown);
  }
  if (
    input.capacityKnown &&
    input.capacityKw !== undefined &&
    input.capacityKw !== null
  ) {
    fields.capacityKw = String(input.capacityKw);
  }
  if (input.state !== undefined) fields.state = input.state.trim();
  if (input.city !== undefined) fields.city = input.city.trim();
  if (input.area !== undefined && input.area.trim()) {
    fields.area = input.area.trim();
  }
  if (input.pincode !== undefined && input.pincode.trim()) {
    fields.pincode = input.pincode.trim();
  }
  if (input.lat !== undefined && input.lat !== null) {
    fields.lat = String(input.lat);
  }
  if (input.lng !== undefined && input.lng !== null) {
    fields.lng = String(input.lng);
  }
  if (input.timeline !== undefined && input.timeline.trim()) {
    fields.timeline = input.timeline.trim();
  }
  if (input.financingRequired !== undefined) {
    fields.financingRequired = String(input.financingRequired);
  }
  if (input.purchaseModel !== undefined && input.purchaseModel) {
    fields.purchaseModel = input.purchaseModel;
  }
  if (input.searchRadius !== undefined && input.searchRadius !== null) {
    fields.searchRadius = String(input.searchRadius);
  }
  if (input.notes !== undefined && input.notes.trim()) {
    fields.notes = input.notes.trim();
  }

  return buildFormData(fields, {
    [REQUIREMENT_FORM_KEYS.photos]: input.photos,
    [REQUIREMENT_FORM_KEYS.electricityBills]: input.electricityBills,
  });
}

function validateRequirementFiles(
  photos: PickedFile[] = [],
  electricityBills: PickedFile[] = [],
  capacityKnown: boolean,
  requireFiles = true,
): void {
  if (requireFiles && photos.length === 0) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please upload at least 1 roof or site photograph.',
      details: { photos: 'At least 1 photo is required.' },
    });
  }
  if (photos.length > MAX_REQUIREMENT_PHOTOS) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: `Maximum ${MAX_REQUIREMENT_PHOTOS} photos are allowed.`,
      details: { photos: `Maximum ${MAX_REQUIREMENT_PHOTOS} photos are allowed.` },
    });
  }
  for (const photo of photos) {
    const res = validateFile(photo, {
      maxSizeBytes: REQUIREMENT_FILE_MAX_BYTES,
      allowedTypes: REQUIREMENT_PHOTO_MIME_TYPES,
    });
    if (!res.valid) {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: res.error || 'Invalid photo file.',
        details: { photos: res.error || 'Invalid photo file.' },
      });
    }
  }

  if (!capacityKnown && requireFiles && electricityBills.length === 0) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please upload 3 to 6 months of electricity bills.',
      details: {
        electricityBills: 'Please upload 3 to 6 months of electricity bills.',
      },
    });
  }
  if (electricityBills.length > MAX_ELECTRICITY_BILLS) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: `Maximum ${MAX_ELECTRICITY_BILLS} electricity bills are allowed.`,
      details: {
        electricityBills: `Maximum ${MAX_ELECTRICITY_BILLS} electricity bills are allowed.`,
      },
    });
  }
  for (const bill of electricityBills) {
    const res = validateFile(bill, {
      maxSizeBytes: REQUIREMENT_FILE_MAX_BYTES,
      allowedTypes: REQUIREMENT_BILL_MIME_TYPES,
    });
    if (!res.valid) {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: res.error || 'Invalid electricity bill file.',
        details: { electricityBills: res.error || 'Invalid electricity bill file.' },
      });
    }
  }
}

// 1. POST /requirements
export async function createRequirement(
  input: RequirementCreateInput,
): Promise<RequirementDetail> {
  validateRequirementFiles(
    input.photos ?? [],
    input.electricityBills ?? [],
    input.capacityKnown,
    true,
  );
  const formData = buildRequirementFormData(input);
  const res = await post<unknown>('/requirements', undefined, {
    formData,
    auth: true,
  });
  return normalizeRequirementDetail(res);
}

// 2. GET /requirements
export async function getMyRequirements(
  filters: RequirementsListFilters = {},
  signal?: AbortSignal,
): Promise<RequirementsListResult> {
  const query: Record<string, string | number> = {};
  if (filters.status && filters.status !== 'all') {
    query.status = filters.status;
  }
  if (filters.page) query.page = filters.page;
  if (filters.limit) query.limit = filters.limit;
  if (filters.search?.trim()) query.search = filters.search.trim();

  const res = await getPaged<unknown>('/requirements', {
    query,
    auth: true,
    signal,
  });

  return {
    items: res.items.map(normalizeRequirementSummary),
    meta: res.meta,
  };
}

// 3. GET /requirements/:id
export async function getRequirementDetail(
  id: string,
  signal?: AbortSignal,
): Promise<RequirementDetail> {
  const res = await get<unknown>(
    `/requirements/${encodeURIComponent(id)}`,
    { auth: true, signal },
  );
  return normalizeRequirementDetail(res);
}

// 4. PUT /requirements/:id
export async function updateRequirement(
  id: string,
  input: RequirementUpdateInput,
): Promise<RequirementDetail> {
  const hasNewPhotos = Boolean(input.photos && input.photos.length > 0);
  const hasNewBills = Boolean(
    input.electricityBills && input.electricityBills.length > 0,
  );
  if (hasNewPhotos || hasNewBills) {
    validateRequirementFiles(
      input.photos ?? [],
      input.electricityBills ?? [],
      Boolean(input.capacityKnown),
      false,
    );
    const formData = buildRequirementFormData(input);
    const res = await put<unknown>(
      `/requirements/${encodeURIComponent(id)}`,
      undefined,
      { formData, auth: true },
    );
    return normalizeRequirementDetail(res);
  }

  const body: Record<string, unknown> = {};
  if (input.title !== undefined) body.title = input.title.trim();
  if (input.propertyType !== undefined) body.propertyType = input.propertyType;
  if (input.solutionTypes !== undefined) {
    body.solutionTypes = toApiSolutionTypes(input.solutionTypes);
  }
  if (input.capacityKnown !== undefined) body.capacityKnown = input.capacityKnown;
  if (input.capacityKnown && input.capacityKw !== undefined) {
    body.capacityKw = input.capacityKw;
  }
  if (input.state !== undefined) body.state = input.state.trim();
  if (input.city !== undefined) body.city = input.city.trim();
  if (input.area !== undefined) body.area = input.area.trim();
  if (input.pincode !== undefined) body.pincode = input.pincode.trim();
  if (input.lat !== undefined) body.lat = input.lat;
  if (input.lng !== undefined) body.lng = input.lng;
  if (input.timeline !== undefined) body.timeline = input.timeline.trim();
  if (input.financingRequired !== undefined) {
    body.financingRequired = input.financingRequired;
  }
  if (input.purchaseModel !== undefined) body.purchaseModel = input.purchaseModel;
  if (input.searchRadius !== undefined) body.searchRadius = input.searchRadius;
  if (input.notes !== undefined) body.notes = input.notes.trim();

  const res = await put<unknown>(
    `/requirements/${encodeURIComponent(id)}`,
    body,
    { auth: true },
  );
  return normalizeRequirementDetail(res);
}

// 5. DELETE /requirements/:id/files/:fileId
export function deleteRequirementFile(
  requirementId: string,
  fileId: string,
): Promise<void> {
  return del<void>(
    `/requirements/${encodeURIComponent(requirementId)}/files/${encodeURIComponent(fileId)}`,
    { auth: true },
  );
}

// 6. POST /requirements/:id/notes
export async function addRequirementNote(
  requirementId: string,
  noteText: string,
): Promise<RequirementNote> {
  const clean = noteText.trim();
  const res = await post<unknown>(
    `/requirements/${encodeURIComponent(requirementId)}/notes`,
    { note: clean, text: clean },
    { auth: true },
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const noteObj =
    obj.note && typeof obj.note === 'object'
      ? (obj.note as Record<string, unknown>)
      : obj;
  return {
    id: String(noteObj.id ?? Date.now()),
    text: strVal([noteObj], 'text', 'note', 'message') ?? clean,
    createdAt: strVal([noteObj], 'createdAt', 'created_at') ?? new Date().toISOString(),
    createdBy: strVal([noteObj], 'createdBy', 'created_by') ?? 'You',
    isAdmin: false,
  };
}

// 7. POST /requirements/:id/cancel
export function cancelRequirement(
  requirementId: string,
  payload?: { reason?: string; description?: string },
): Promise<{ success?: boolean; message?: string }> {
  return post<{ success?: boolean; message?: string }>(
    `/requirements/${encodeURIComponent(requirementId)}/cancel`,
    payload ?? {},
    { auth: true },
  );
}

// 8. POST /requirements/:id/duplicate
export async function duplicateRequirement(
  requirementId: string,
): Promise<RequirementDetail> {
  const res = await post<unknown>(
    `/requirements/${encodeURIComponent(requirementId)}/duplicate`,
    {},
    { auth: true },
  );
  return normalizeRequirementDetail(res);
}

/**
 * Converts a RequirementDetail into a RequirementWizardDraft for Edit or Duplicate.
 */
export function requirementToDraft(
  req: RequirementDetail,
  mode: 'create' | 'edit',
): RequirementWizardDraft {
  const mappedSystems = toUiSystemTypes(req.solutionTypes);
  const toDraftFile = (f: RequirementFile, category: 'photo' | 'electricity_bill'): RequirementDraftFile => ({
    id: f.id,
    uri: f.url,
    name: f.name,
    type: f.mimeType || f.type,
    size: f.size ?? undefined,
    isExisting: mode === 'edit',
    category,
  });

  return {
    mode,
    editingId: mode === 'edit' ? req.id : undefined,
    editingCode: mode === 'edit' ? req.code : undefined,
    currentStep: 'postRequirement',
    title: mode === 'create' ? `${req.title} (Copy)` : req.title,
    propertyType:
      (req.propertyType as PropertyType) || 'residential',
    systemTypes: mappedSystems.length > 0 ? mappedSystems : ['solarBattery'],
    capacityOption: req.capacityKnown ? 'known' : 'unknown',
    capacityKw: req.capacityKw && req.capacityKw > 0 ? req.capacityKw : 3,
    state: req.state || '',
    city: req.city || '',
    area: req.area || '',
    pincode: req.pincode || '',
    lat: req.lat ?? null,
    lng: req.lng ?? null,
    locationMode: 'manual',
    timeline: req.timeline || '',
    financingRequired: Boolean(req.financingRequired),
    purchaseModel: (req.purchaseModel as PurchaseModel) || 'standard',
    searchRadius: req.searchRadius ?? null,
    notes: req.notesText || '',
    photos: mode === 'edit' ? req.photos.map(p => toDraftFile(p, 'photo')) : [],
    electricityBills:
      mode === 'edit'
        ? req.electricityBills.map(b => toDraftFile(b, 'electricity_bill'))
        : [],
    updatedAt: Date.now(),
  };
}

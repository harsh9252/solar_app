/**
 * Projects API service (/projects/*) — Both Customer and Vendor (Phase R9).
 *
 * Covers:
 * 1. GET  /projects                  — Customer/Vendor paged list (?status=)
 * 2. GET  /projects/:code            — Customer/Vendor project detail (timeline, milestones, docs, updates, payment schedule)
 * 3. GET  /projects/:code/agreement  — Authorised agreement PDF download
 * 4. GET  /projects/vendor/mine      — Vendor projects list (?status=)
 * 5. GET  /projects/vendor/:code     — Vendor project detail (server-scoped customer contact)
 * 6. POST /projects/:code/updates    — Vendor multipart progress update (progress, note, photos[], files[])
 * 7. POST /projects/:code/documents  — Authenticated multipart upload (photos[], files[])
 * 8. PATCH /projects/:code/milestones/:id — Vendor milestone status + proof (photos[], files[])
 * 9. PATCH /projects/:code/schedule  — Vendor installation dates
 * 10. POST /projects/:code/cancel    — Customer cancel (only before first payment)
 */

import { get, getPaged, PagedResult, patch, post } from './client';
import { getApiUrl } from './env';
import { ApiError, fieldErrors, isApiError } from './errors';
import { downloadFile, fileUrl, ProtectedFileFolder } from './files';
import { buildFormData, PickedFile, validateFile } from './upload';
import { formatDate, formatINR } from '../utils/format';

export const PROJECT_FILE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const PROJECT_PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
];

export const PROJECT_DOC_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ...PROJECT_PHOTO_MIME_TYPES,
];

export type ProjectStatus =
  | 'pending'
  | 'ongoing'
  | 'completed'
  | 'cancelled'
  | string;

export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | string;

export interface ProjectPhoto {
  id: string;
  name: string;
  url: string;
  uploader?: 'customer' | 'vendor' | 'admin' | string;
  createdAt?: string | null;
}

export interface ProjectDocument {
  id: string;
  name: string;
  fileType: 'PDF' | 'DOC' | 'IMAGE';
  mimeType?: string | null;
  sizeBytes?: number | null;
  sizeLabel: string;
  url: string;
  uploader: 'customer' | 'vendor' | 'admin' | string;
  category?: string | null;
  createdAt?: string | null;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  subtitle: string;
  status: MilestoneStatus;
  completed: boolean;
  amount: string | number | null;
  formattedAmount: string;
  percentage: string;
  dueDate: string | null;
  completedAt: string | null;
  date?: string;
  isDelayed: boolean;
  delayedReason?: string | null;
  paymentStatus: string | null;
  paidAmount: string | number | null;
  remainingBalance?: string;
  receiptUrl?: string | null;
  proofPhotos: ProjectPhoto[];
  proofFiles: ProjectDocument[];
  linkText?: string;
  linkAction?: 'viewDetail' | 'receiptAvailable';
}

export interface ProjectUpdateEntry {
  id: string;
  progressPercent: number;
  note: string;
  photos: ProjectPhoto[];
  files: ProjectDocument[];
  authorName?: string | null;
  authorRole?: string | null;
  createdAt: string | null;
}

export interface ProjectPaymentScheduleItem {
  id: string;
  title: string;
  amount: string | number | null;
  formattedAmount: string;
  dueDate: string | null;
  status: string;
}

export interface ProjectVendorSummary {
  id: string;
  name: string;
  monogram: string;
  rating: number | null;
  completedProjects: number | null;
  verified: boolean;
  phone?: string | null;
}

export interface ProjectCustomerSummary {
  id: string;
  name: string;
  monogram: string;
  avatarUrl?: string | null;
  memberSince?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  masked?: boolean;
}

export interface ProjectDlpSummary {
  status: string;
  durationLabel?: string | null;
  validUntil?: string | null;
  daysRemaining?: number | null;
}

export interface ProjectSummary {
  id: string;
  code: string; // ZBE-NNNNN — displayed exactly as API returns
  title: string;
  subtitle: string;
  status: ProjectStatus;
  category: 'new_jobs' | 'amc';
  propertyType: string;
  solutionTypes: string[];
  capacityKnown: boolean;
  capacityKw: number | null;
  state: string;
  city: string;
  area: string | null;
  progressPercent: number;
  isDelayed: boolean;
  estimatedCompletion: string | null;
  completedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ProjectDetail extends ProjectSummary {
  description: string | null;
  pincode: string | null;
  timeline: string | null;
  financingRequired: boolean | null;
  purchaseModel: string | null;
  notes: string | null;
  systemTypeLabel: string;
  durationLabel: string | null;
  scheduledStartDate: string | null;
  scheduledEndDate: string | null;
  totalAmount: string | number | null;
  formattedTotalAmount: string;
  paidAmount: string | number | null;
  formattedPaidAmount: string;
  pendingAmount: string | number | null;
  formattedPendingAmount: string;
  firstPaymentMade: boolean;
  canCancel: boolean;
  agreementUrl: string | null;
  completionOtp: string | null;
  dlp: ProjectDlpSummary | null;
  milestones: ProjectMilestone[];
  updates: ProjectUpdateEntry[];
  documents: ProjectDocument[];
  photos: ProjectPhoto[];
  paymentSchedule: ProjectPaymentScheduleItem[];
  vendor: ProjectVendorSummary | null;
  customer: ProjectCustomerSummary | null;
}

export interface ProjectListParams {
  status?: ProjectStatus;
  page?: number;
  limit?: number;
  search?: string;
}

export interface ProjectUpdateInput {
  progressPercent?: number;
  progress?: number;
  progressPercentage?: number;
  note?: string;
  photos?: PickedFile[];
  files?: PickedFile[];
}

export interface MilestoneUpdateInput {
  status: MilestoneStatus;
  note?: string;
  paymentType?: 'full' | 'partial';
  receivedAmount?: string;
  photos?: PickedFile[];
  proofPhotos?: PickedFile[];
  files?: PickedFile[];
}

export interface ScheduleInstallationInput {
  scheduledStartDate?: string;
  scheduledEndDate?: string;
  installDate?: string;
  estimatedCompletion?: string;
  notes?: string;
}

export interface CancelProjectInput {
  reason: string;
  description?: string;
}

// Legacy alias exports kept for compatibility
export type Milestone = ProjectMilestone;
export type ProjectUpdate = ProjectUpdateInput;
export type MilestoneUpdate = MilestoneUpdateInput & { id?: string };
export type ScheduleInstallation = ScheduleInstallationInput;
export type CancelProject = CancelProjectInput;

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function str(
  obj: Record<string, unknown>,
  ...keys: string[]
): string | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'string' && v.trim() !== '') {
      return v.trim();
    }
  }
  return null;
}

function num(
  obj: Record<string, unknown>,
  ...keys: string[]
): number | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'number' && Number.isFinite(v)) {
      return v;
    }
    if (typeof v === 'string' && v.trim() !== '') {
      const parsed = Number(v.replace(/,/g, '').trim());
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return null;
}

function bool(
  obj: Record<string, unknown>,
  ...keys: string[]
): boolean | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'boolean') return v;
    if (v === 1 || v === 'true' || v === '1') return true;
    if (v === 0 || v === 'false' || v === '0') return false;
  }
  return null;
}

function makeMonogram(name: string, fallback = 'ZB'): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatFileSizeLabel(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function resolveProtectedFileUrl(
  rawUrl: string | null | undefined,
  defaultFolder: ProtectedFileFolder | string = 'projects',
): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const apiBase = getApiUrl().replace(/\/+$/, '');
  const apiOrigin = apiBase.replace(/\/api\/v1$/, '');
  if (trimmed.startsWith('/api/v1/')) {
    return `${apiOrigin}${trimmed}`;
  }
  if (trimmed.startsWith('/files/')) {
    return `${apiBase}${trimmed}`;
  }
  if (trimmed.startsWith('files/')) {
    return `${apiBase}/${trimmed}`;
  }
  if (trimmed.startsWith('/')) {
    return `${apiBase}${trimmed}`;
  }
  return fileUrl(defaultFolder, trimmed);
}

function isImageFile(name: string, mime?: string | null): boolean {
  if (mime && mime.toLowerCase().startsWith('image/')) return true;
  const lower = name.toLowerCase();
  return (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp') ||
    lower.endsWith('.heic')
  );
}

function normalizePhoto(
  raw: unknown,
  idx: number,
  fallbackFolder: ProtectedFileFolder = 'projects',
): ProjectPhoto | null {
  if (typeof raw === 'string') {
    const url = resolveProtectedFileUrl(raw, fallbackFolder);
    if (!url) return null;
    const name = raw.split('/').pop() || `photo_${idx + 1}.jpg`;
    return { id: `photo-${idx}-${name}`, name, url };
  }
  const obj = asRecord(raw);
  const rawUrl = str(obj, 'url', 'fileUrl', 'path', 'uri', 'filename', 'key');
  const url = resolveProtectedFileUrl(rawUrl, fallbackFolder);
  if (!url) return null;
  const name =
    str(obj, 'name', 'originalName', 'filename', 'title') ||
    url.split('/').pop() ||
    `photo_${idx + 1}.jpg`;
  return {
    id: str(obj, 'id', '_id') || `photo-${idx}-${name}`,
    name,
    url,
    uploader: str(obj, 'uploader', 'uploadedBy', 'role') ?? undefined,
    createdAt: str(obj, 'createdAt', 'created_at', 'uploadedAt'),
  };
}

function normalizeDocument(
  raw: unknown,
  idx: number,
  fallbackFolder: ProtectedFileFolder = 'projects',
): ProjectDocument | null {
  if (typeof raw === 'string') {
    const url = resolveProtectedFileUrl(raw, fallbackFolder);
    if (!url) return null;
    const name = raw.split('/').pop() || `document_${idx + 1}`;
    const img = isImageFile(name, null);
    const pdf = name.toLowerCase().endsWith('.pdf');
    return {
      id: `doc-${idx}-${name}`,
      name,
      fileType: img ? 'IMAGE' : pdf ? 'PDF' : 'DOC',
      sizeLabel: '—',
      url,
      uploader: 'vendor',
    };
  }
  const obj = asRecord(raw);
  const rawUrl = str(obj, 'url', 'fileUrl', 'path', 'uri', 'filename', 'key');
  const url = resolveProtectedFileUrl(rawUrl, fallbackFolder);
  if (!url) return null;
  const name =
    str(obj, 'name', 'originalName', 'filename', 'title') ||
    url.split('/').pop() ||
    `document_${idx + 1}`;
  const mime = str(obj, 'mimeType', 'mime_type', 'contentType', 'type');
  const sizeBytes = num(obj, 'sizeBytes', 'size_bytes', 'size');
  const isImg = isImageFile(name, mime);
  const isPdf =
    (mime && mime.toLowerCase().includes('pdf')) ||
    name.toLowerCase().endsWith('.pdf');

  return {
    id: str(obj, 'id', '_id') || `doc-${idx}-${name}`,
    name,
    fileType: isImg ? 'IMAGE' : isPdf ? 'PDF' : 'DOC',
    mimeType: mime,
    sizeBytes,
    sizeLabel:
      str(obj, 'sizeLabel', 'formattedSize') || formatFileSizeLabel(sizeBytes),
    url,
    uploader: str(obj, 'uploader', 'uploadedBy', 'role') || 'vendor',
    category: str(obj, 'category', 'docType'),
    createdAt: str(obj, 'createdAt', 'created_at', 'uploadedAt'),
  };
}

function isDateOverdue(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return false;
  return ts < Date.now();
}

function normalizeMilestone(raw: unknown, idx: number): ProjectMilestone {
  const obj = asRecord(raw);
  const rawStatus = (
    str(obj, 'status', 'milestoneStatus', 'state') || 'pending'
  )
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  const completed =
    bool(obj, 'completed', 'isCompleted', 'is_completed') ??
    rawStatus === 'completed';

  const status: MilestoneStatus = completed ? 'completed' : rawStatus;
  const rawAmount = obj.amount ?? obj.dueAmount ?? obj.value ?? null;
  const amountNum = num(obj, 'amount', 'dueAmount', 'value');
  const formattedAmount =
    str(obj, 'formattedAmount') ||
    (rawAmount !== null && rawAmount !== undefined
      ? formatINR(amountNum ?? String(rawAmount))
      : '—');

  const pctNum = num(obj, 'percentage', 'percent', 'sharePercent');
  const pctStr =
    str(obj, 'percentageLabel') ||
    (typeof obj.percentage === 'string' && obj.percentage.includes('%')
      ? obj.percentage
      : pctNum !== null
        ? `${pctNum}%`
        : '');

  const dueDate = str(obj, 'dueDate', 'due_date', 'expectedDate');
  const completedAt = str(
    obj,
    'completedAt',
    'completed_at',
    'paidAt',
    'paid_at',
  );
  const paymentStatus = str(obj, 'paymentStatus', 'payment_status');
  const paidAmount =
    obj.paidAmount !== undefined || obj.paid_amount !== undefined
      ? (num(obj, 'paidAmount', 'paid_amount') ?? str(obj, 'paidAmount', 'paid_amount'))
      : null;

  const remainingNum = num(obj, 'remainingBalance', 'remaining_balance');
  const remainingStr =
    str(obj, 'remainingBalance', 'remaining_balance') ||
    (remainingNum !== null && remainingNum > 0 ? formatINR(remainingNum) : undefined);

  const explicitDelayed = bool(
    obj,
    'isDelayed',
    'is_delayed',
    'delayed',
    'isOverdue',
    'is_overdue',
    'overdue',
  );
  const isDelayed =
    explicitDelayed !== null ? explicitDelayed : !completed && isDateOverdue(dueDate);

  const rawProofPhotos = Array.isArray(obj.proofPhotos)
    ? obj.proofPhotos
    : Array.isArray(obj.proof_photos)
      ? obj.proof_photos
      : Array.isArray(obj.photos)
        ? obj.photos
        : [];
  const rawProofFiles = Array.isArray(obj.proofFiles)
    ? obj.proofFiles
    : Array.isArray(obj.proof_files)
      ? obj.proof_files
      : Array.isArray(obj.files)
        ? obj.files
        : Array.isArray(obj.documents)
          ? obj.documents
          : [];

  const proofPhotos = rawProofPhotos
    .map((p, i) => normalizePhoto(p, i))
    .filter((p): p is ProjectPhoto => Boolean(p));
  const proofFiles = rawProofFiles
    .map((f, i) => normalizeDocument(f, i))
    .filter((f): f is ProjectDocument => Boolean(f));

  const receiptUrl = resolveProtectedFileUrl(
    str(obj, 'receiptUrl', 'receipt_url'),
    'invoices',
  );

  const dateLabel = completedAt
    ? formatDate(completedAt)
    : dueDate
      ? `Due ${formatDate(dueDate)}`
      : undefined;

  const subtitle =
    str(obj, 'subtitle', 'description', 'note') ||
    (completed
      ? [
          completedAt ? formatDate(completedAt) : null,
          receiptUrl ? 'Receipt available' : 'Completed',
        ]
          .filter(Boolean)
          .join(' • ')
      : status === 'in_progress'
        ? 'In progress'
        : dueDate
          ? `Due ${formatDate(dueDate)}`
          : 'Due on completion of current stage');

  return {
    id: str(obj, 'id', '_id', 'milestoneId') || `m-${idx + 1}`,
    title: str(obj, 'title', 'name', 'label') || `Milestone ${idx + 1}`,
    subtitle,
    status,
    completed,
    amount: amountNum ?? (typeof rawAmount === 'string' ? rawAmount : null),
    formattedAmount,
    percentage: pctStr,
    dueDate,
    completedAt,
    date: dateLabel,
    isDelayed,
    delayedReason: str(obj, 'delayedReason', 'delayed_reason'),
    paymentStatus,
    paidAmount,
    remainingBalance: remainingStr,
    receiptUrl: receiptUrl || null,
    proofPhotos,
    proofFiles,
    linkText:
      str(obj, 'linkText') ||
      (receiptUrl ? 'Receipt available' : completed ? 'View Detail' : undefined),
    linkAction: receiptUrl ? 'receiptAvailable' : completed ? 'viewDetail' : undefined,
  };
}

function normalizeUpdateEntry(raw: unknown, idx: number): ProjectUpdateEntry {
  const obj = asRecord(raw);
  const rawPhotos = Array.isArray(obj.photos) ? obj.photos : [];
  const rawFiles = Array.isArray(obj.files)
    ? obj.files
    : Array.isArray(obj.documents)
      ? obj.documents
      : [];

  return {
    id: str(obj, 'id', '_id') || `upd-${idx + 1}`,
    progressPercent: Math.max(
      0,
      Math.min(
        100,
        num(obj, 'progressPercent', 'progress_percent', 'progress', 'progressPercentage') ??
          0,
      ),
    ),
    note: str(obj, 'note', 'message', 'description', 'summary') || '',
    photos: rawPhotos
      .map((p, i) => normalizePhoto(p, i))
      .filter((p): p is ProjectPhoto => Boolean(p)),
    files: rawFiles
      .map((f, i) => normalizeDocument(f, i))
      .filter((f): f is ProjectDocument => Boolean(f)),
    authorName: str(obj, 'authorName', 'author_name', 'vendorName', 'createdByName'),
    authorRole: str(obj, 'authorRole', 'author_role', 'role'),
    createdAt: str(obj, 'createdAt', 'created_at', 'postedAt'),
  };
}

function normalizeProjectSummary(raw: unknown): ProjectSummary {
  const obj = asRecord(raw);
  const reqObj = asRecord(obj.requirement);

  const code =
    str(obj, 'code', 'projectCode', 'project_code') ||
    str(reqObj, 'code') ||
    str(obj, 'id') ||
    '';

  const id = str(obj, 'id', '_id') || code;

  const rawStatus = (str(obj, 'status', 'projectStatus') || 'ongoing')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  const capacityKw =
    num(obj, 'capacityKw', 'capacity_kw') ?? num(reqObj, 'capacityKw', 'capacity_kw');
  const propertyType =
    str(obj, 'propertyType', 'property_type') ||
    str(reqObj, 'propertyType', 'property_type') ||
    'residential';
  const city = str(obj, 'city') || str(reqObj, 'city') || '';
  const state = str(obj, 'state') || str(reqObj, 'state') || '';
  const area = str(obj, 'area') || str(reqObj, 'area');

  const rawSol = obj.solutionTypes ?? obj.solution_types ?? reqObj.solutionTypes;
  const solutionTypes = Array.isArray(rawSol)
    ? rawSol.map(s => String(s)).filter(Boolean)
    : [];

  const title =
    str(obj, 'title', 'name', 'projectTitle') ||
    str(reqObj, 'title') ||
    (capacityKw ? `Solar System - ${capacityKw} kW` : 'Solar Project');

  const subtitleParts = [
    capacityKw ? `${capacityKw} kW` : null,
    propertyType
      ? propertyType.charAt(0).toUpperCase() + propertyType.slice(1)
      : null,
    city || state || null,
  ].filter(Boolean);

  const progressRaw =
    num(
      obj,
      'progressPercent',
      'progress_percent',
      'progress',
      'progressPercentage',
    ) ?? (rawStatus === 'completed' ? 100 : 0);

  const estimatedCompletion = str(
    obj,
    'estimatedCompletion',
    'estimated_completion',
    'scheduledEndDate',
    'scheduled_end_date',
    'expectedCompletionDate',
  );

  const rawCategory = (str(obj, 'category', 'projectType') || '').toLowerCase();
  const category: 'new_jobs' | 'amc' =
    rawCategory === 'amc' || bool(obj, 'isAmc', 'is_amc') ? 'amc' : 'new_jobs';

  const explicitDelayed = bool(
    obj,
    'isDelayed',
    'is_delayed',
    'delayed',
    'hasDelayedMilestone',
    'overdue',
  );
  const isDelayed =
    explicitDelayed !== null
      ? explicitDelayed
      : rawStatus !== 'completed' &&
        rawStatus !== 'cancelled' &&
        isDateOverdue(estimatedCompletion);

  return {
    id,
    code,
    title,
    subtitle: str(obj, 'subtitle') || subtitleParts.join(' • ') || code,
    status: rawStatus,
    category,
    propertyType,
    solutionTypes,
    capacityKnown:
      bool(obj, 'capacityKnown', 'capacity_known') ?? capacityKw !== null,
    capacityKw,
    state,
    city,
    area,
    progressPercent: Math.max(0, Math.min(100, Math.round(progressRaw))),
    isDelayed,
    estimatedCompletion,
    completedAt: str(obj, 'completedAt', 'completed_at'),
    createdAt: str(obj, 'createdAt', 'created_at'),
    updatedAt: str(obj, 'updatedAt', 'updated_at'),
  };
}

function normalizeProjectDetail(raw: unknown): ProjectDetail {
  const root = asRecord(raw);
  const obj =
    root.project && typeof root.project === 'object' && !Array.isArray(root.project)
      ? asRecord(root.project)
      : root;

  const summary = normalizeProjectSummary(obj);
  const reqObj = asRecord(obj.requirement);

  const rawMilestones = Array.isArray(obj.milestones)
    ? obj.milestones
    : Array.isArray(root.milestones)
      ? root.milestones
      : [];
  const milestones = rawMilestones.map((m, i) => normalizeMilestone(m, i));

  const rawUpdates = Array.isArray(obj.updates)
    ? obj.updates
    : Array.isArray(obj.timeline)
      ? obj.timeline
      : Array.isArray(root.updates)
        ? root.updates
        : [];
  const updates = rawUpdates.map((u, i) => normalizeUpdateEntry(u, i));

  const rawDocs = Array.isArray(obj.documents)
    ? obj.documents
    : Array.isArray(root.documents)
      ? root.documents
      : [];
  const rawPhotos = Array.isArray(obj.photos)
    ? obj.photos
    : Array.isArray(root.photos)
      ? root.photos
      : [];

  const documents: ProjectDocument[] = [];
  const photos: ProjectPhoto[] = [];

  for (let i = 0; i < rawPhotos.length; i++) {
    const p = normalizePhoto(rawPhotos[i], i);
    if (p) photos.push(p);
  }
  for (let i = 0; i < rawDocs.length; i++) {
    const d = normalizeDocument(rawDocs[i], i);
    if (d) {
      if (d.fileType === 'IMAGE') {
        photos.push({
          id: d.id,
          name: d.name,
          url: d.url,
          uploader: d.uploader,
          createdAt: d.createdAt,
        });
      } else {
        documents.push(d);
      }
    }
  }

  const rawSchedule = Array.isArray(obj.paymentSchedule)
    ? obj.paymentSchedule
    : Array.isArray(obj.payment_schedule)
      ? obj.payment_schedule
      : [];
  const paymentSchedule: ProjectPaymentScheduleItem[] = rawSchedule.map(
    (s, i) => {
      const sObj = asRecord(s);
      const amtNum = num(sObj, 'amount');
      const amtRaw = sObj.amount ?? null;
      return {
        id: str(sObj, 'id', '_id') || `ps-${i + 1}`,
        title: str(sObj, 'title', 'label', 'milestoneTitle') || `Installment ${i + 1}`,
        amount: amtNum ?? (typeof amtRaw === 'string' ? amtRaw : null),
        formattedAmount:
          str(sObj, 'formattedAmount') ||
          formatINR(amtNum ?? (typeof amtRaw === 'string' ? amtRaw : null)),
        dueDate: str(sObj, 'dueDate', 'due_date'),
        status: (str(sObj, 'status') || 'pending').toLowerCase(),
      };
    },
  );

  const totalAmountNum = num(
    obj,
    'totalAmount',
    'total_amount',
    'projectValue',
    'project_value',
    'agreedPrice',
    'agreed_price',
  );
  const paidAmountNum = num(obj, 'paidAmount', 'paid_amount');
  const pendingAmountNum = num(obj, 'pendingAmount', 'pending_amount');

  const anyMilestonePaid = milestones.some(
    m =>
      m.paymentStatus === 'paid' ||
      m.paymentStatus === 'verified' ||
      m.paymentStatus === 'proof_submitted' ||
      (typeof m.paidAmount === 'number' && m.paidAmount > 0),
  );
  const anySchedulePaid = paymentSchedule.some(
    s => s.status === 'paid' || s.status === 'verified',
  );
  const explicitFirstPaymentMade = bool(
    obj,
    'firstPaymentMade',
    'first_payment_made',
    'hasPayments',
    'has_payments',
    'paymentMade',
  );
  const firstPaymentMade =
    explicitFirstPaymentMade !== null
      ? explicitFirstPaymentMade
      : (paidAmountNum !== null && paidAmountNum > 0) ||
        anyMilestonePaid ||
        anySchedulePaid;

  const explicitCanCancel = bool(obj, 'canCancel', 'can_cancel', 'cancellable');
  const canCancel =
    explicitCanCancel !== null
      ? explicitCanCancel
      : !firstPaymentMade &&
        summary.status !== 'completed' &&
        summary.status !== 'cancelled';

  const anyMilestoneDelayed = milestones.some(m => m.isDelayed);
  const isDelayed = summary.isDelayed || anyMilestoneDelayed;

  const rawVendor = asRecord(obj.vendor);
  const vendorName = str(rawVendor, 'name', 'companyName', 'company_name', 'businessName');
  const vendor: ProjectVendorSummary | null = vendorName
    ? {
        id: str(rawVendor, 'id', '_id', 'vendorId') || '',
        name: vendorName,
        monogram:
          str(rawVendor, 'monogram') || makeMonogram(vendorName, 'VD'),
        rating: num(rawVendor, 'rating', 'averageRating', 'avgRating'),
        completedProjects: num(
          rawVendor,
          'completedProjects',
          'completed_projects',
        ),
        verified: bool(rawVendor, 'verified', 'isVerified') ?? true,
        phone: str(rawVendor, 'phone'),
      }
    : null;

  const rawCustomer = asRecord(obj.customer);
  const customerName = str(rawCustomer, 'name', 'fullName', 'full_name');
  const customer: ProjectCustomerSummary | null = customerName
    ? {
        id: str(rawCustomer, 'id', '_id', 'customerId') || '',
        name: customerName,
        monogram:
          str(rawCustomer, 'monogram') || makeMonogram(customerName, 'CU'),
        avatarUrl: resolveProtectedFileUrl(
          str(rawCustomer, 'avatarUrl', 'avatar_url', 'avatar'),
          'avatars',
        ) || null,
        memberSince: str(rawCustomer, 'memberSince', 'member_since', 'createdAt'),
        // Render strictly what server returns — never unmask or synthesize
        phone: str(rawCustomer, 'phone', 'maskedPhone'),
        email: str(rawCustomer, 'email', 'maskedEmail'),
        address: str(rawCustomer, 'address', 'maskedAddress'),
        masked: bool(rawCustomer, 'masked', 'contactMasked') ?? undefined,
      }
    : null;

  const rawDlp = asRecord(obj.dlp);
  const dlp: ProjectDlpSummary | null =
    Object.keys(rawDlp).length > 0
      ? {
          status: str(rawDlp, 'status') || 'active',
          durationLabel: str(rawDlp, 'durationLabel', 'duration'),
          validUntil: str(rawDlp, 'validUntil', 'valid_until', 'endDate'),
          daysRemaining: num(rawDlp, 'daysRemaining', 'days_remaining'),
        }
      : null;

  const agreementRaw = str(obj, 'agreementUrl', 'agreement_url');
  const agreementUrl = agreementRaw
    ? resolveProtectedFileUrl(agreementRaw, 'agreements')
    : null;

  // Use milestone progress or update progress if project progress is 0 and milestones are completed
  let resolvedProgress = summary.progressPercent;
  if (resolvedProgress === 0 && milestones.length > 0) {
    const milestonePct = milestones.reduce((acc, m) => {
      if (!m.completed) return acc;
      const p = Number(m.percentage.replace('%', ''));
      return acc + (Number.isFinite(p) ? p : 0);
    }, 0);
    if (milestonePct > 0) {
      resolvedProgress = Math.min(100, milestonePct);
    }
  }

  return {
    ...summary,
    progressPercent: resolvedProgress,
    isDelayed,
    description: str(obj, 'description') || str(reqObj, 'notes'),
    pincode: str(obj, 'pincode') || str(reqObj, 'pincode'),
    timeline: str(obj, 'timeline') || str(reqObj, 'timeline'),
    financingRequired:
      bool(obj, 'financingRequired', 'financing_required') ??
      bool(reqObj, 'financingRequired'),
    purchaseModel: str(obj, 'purchaseModel', 'purchase_model'),
    notes: str(obj, 'notes'),
    systemTypeLabel:
      str(obj, 'systemTypeLabel', 'systemType') ||
      (summary.solutionTypes.length > 0
        ? summary.solutionTypes.join(', ')
        : 'On-Grid Solar'),
    durationLabel: str(obj, 'durationLabel', 'duration'),
    scheduledStartDate: str(
      obj,
      'scheduledStartDate',
      'scheduled_start_date',
      'startDate',
    ),
    scheduledEndDate: str(
      obj,
      'scheduledEndDate',
      'scheduled_end_date',
      'endDate',
    ),
    totalAmount: totalAmountNum,
    formattedTotalAmount:
      str(obj, 'formattedTotalAmount') || formatINR(totalAmountNum),
    paidAmount: paidAmountNum,
    formattedPaidAmount:
      str(obj, 'formattedPaidAmount') || formatINR(paidAmountNum),
    pendingAmount: pendingAmountNum,
    formattedPendingAmount:
      str(obj, 'formattedPendingAmount') || formatINR(pendingAmountNum),
    firstPaymentMade,
    canCancel,
    agreementUrl,
    completionOtp: str(obj, 'completionOtp', 'completion_otp', 'handoverOtp'),
    dlp,
    milestones,
    updates,
    documents,
    photos,
    paymentSchedule,
    vendor,
    customer,
  };
}

function validateProjectFiles(
  photos: PickedFile[] = [],
  files: PickedFile[] = [],
): void {
  for (const photo of photos) {
    const res = validateFile(photo, {
      maxSizeBytes: PROJECT_FILE_MAX_BYTES,
      allowedTypes: PROJECT_PHOTO_MIME_TYPES,
    });
    if (!res.valid) {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: res.error || 'Invalid photo selected.',
        details: { photos: res.error || 'Invalid photo' },
      });
    }
  }
  for (const file of files) {
    const res = validateFile(file, {
      maxSizeBytes: PROJECT_FILE_MAX_BYTES,
      allowedTypes: PROJECT_DOC_MIME_TYPES,
    });
    if (!res.valid) {
      throw new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: res.error || 'Invalid file selected.',
        details: { files: res.error || 'Invalid file' },
      });
    }
  }
}

export function getProjectErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.status === 403) {
      return 'Not found / no access';
    }
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

export function getCancelProjectErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.status === 409 || err.status === 422) {
      return 'Payment already made, please raise an issue';
    }
    if (err.status === 403) {
      return 'Not found / no access';
    }
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    return err.message;
  }
  return getProjectErrorMessage(err);
}

export function mapProjectFieldErrors(err: unknown): Record<string, string> {
  return fieldErrors(err);
}

// === 1. GET /projects ===
// Customer/Vendor My projects (role-based), paged, ?status=.

export async function getMyProjects(
  paramsOrStatus?: ProjectListParams | ProjectStatus,
  page?: number,
  limit?: number,
  signal?: AbortSignal,
): Promise<PagedResult<ProjectSummary>> {
  const params: ProjectListParams =
    typeof paramsOrStatus === 'string'
      ? { status: paramsOrStatus, page, limit }
      : (paramsOrStatus ?? {});

  const query: Record<string, string | number | boolean> = {};
  if (params.status && params.status !== 'all') query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.search?.trim()) query.search = params.search.trim();

  const res = await getPaged<unknown>('/projects', {
    query,
    auth: true,
    signal,
  });
  return {
    items: res.items.map(normalizeProjectSummary),
    meta: res.meta,
  };
}

// === 2. GET /projects/:code ===
// Timeline, milestones, documents, updates, payment schedule. :code = Project Code.

export async function getProjectDetail(
  code: string,
  signal?: AbortSignal,
): Promise<ProjectDetail> {
  const res = await get<unknown>(`/projects/${encodeURIComponent(code)}`, {
    auth: true,
    signal,
  });
  return normalizeProjectDetail(res);
}

// === 3. GET /projects/vendor/mine ===
// Vendor projects list (alias of GET /projects for vendor), paged, ?status=.

export async function getVendorProjects(
  paramsOrStatus?: ProjectListParams | ProjectStatus,
  page?: number,
  limit?: number,
  signal?: AbortSignal,
): Promise<PagedResult<ProjectSummary>> {
  const params: ProjectListParams =
    typeof paramsOrStatus === 'string'
      ? { status: paramsOrStatus, page, limit }
      : (paramsOrStatus ?? {});

  const query: Record<string, string | number | boolean> = {};
  if (params.status && params.status !== 'all') query.status = params.status;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.search?.trim()) query.search = params.search.trim();

  const res = await getPaged<unknown>('/projects/vendor/mine', {
    query,
    auth: true,
    signal,
  });
  return {
    items: res.items.map(normalizeProjectSummary),
    meta: res.meta,
  };
}

// === 4. GET /projects/vendor/:code ===
// Vendor project detail (customer contact scope decided by server).

export async function getVendorProjectDetail(
  code: string,
  signal?: AbortSignal,
): Promise<ProjectDetail> {
  const res = await get<unknown>(
    `/projects/vendor/${encodeURIComponent(code)}`,
    { auth: true, signal },
  );
  return normalizeProjectDetail(res);
}

// === 5. POST /projects/:code/updates ===
// Vendor multipart: progress %, note, photos[], files[].

export async function postProjectUpdate(
  code: string,
  payload: ProjectUpdateInput,
): Promise<ProjectDetail> {
  const photos = payload.photos ?? [];
  const files = payload.files ?? [];
  validateProjectFiles(photos, files);

  const rawProgress =
    payload.progressPercent ?? payload.progress ?? payload.progressPercentage;
  const fields: Record<string, string | number> = {};
  if (typeof rawProgress === 'number' && Number.isFinite(rawProgress)) {
    fields.progress = Math.max(0, Math.min(100, Math.round(rawProgress)));
  }
  if (payload.note !== undefined && payload.note.trim() !== '') {
    fields.note = payload.note.trim();
  }

  const formData = buildFormData(fields, {
    ...(photos.length > 0 ? { 'photos[]': photos } : {}),
    ...(files.length > 0 ? { 'files[]': files } : {}),
  });

  const res = await post<unknown>(
    `/projects/${encodeURIComponent(code)}/updates`,
    undefined,
    { formData, auth: true },
  );
  return normalizeProjectDetail(res);
}

export const projectUpdate = postProjectUpdate;

// === 6. POST /projects/:code/documents ===
// Authenticated multipart: photos[], files[].

export async function uploadProjectDocuments(
  code: string,
  input: { photos?: PickedFile[]; files?: PickedFile[] },
): Promise<ProjectDetail> {
  const photos = input.photos ?? [];
  const files = input.files ?? [];
  if (photos.length === 0 && files.length === 0) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please select at least one photo or document to upload.',
      details: { files: 'Select at least one file.' },
    });
  }
  validateProjectFiles(photos, files);

  const formData = buildFormData(
    {},
    {
      ...(photos.length > 0 ? { 'photos[]': photos } : {}),
      ...(files.length > 0 ? { 'files[]': files } : {}),
    },
  );

  const res = await post<unknown>(
    `/projects/${encodeURIComponent(code)}/documents`,
    undefined,
    { formData, auth: true },
  );
  return normalizeProjectDetail(res);
}

export function projectDocuments(
  code: string,
  photos?: PickedFile[],
  files?: PickedFile[],
): Promise<ProjectDetail> {
  return uploadProjectDocuments(code, { photos, files });
}

// === 7. PATCH /projects/:code/milestones/:id ===
// Vendor status update + proof, multipart photos[], files[].

export async function updateMilestone(
  code: string,
  milestoneId: string,
  payload: MilestoneUpdateInput,
): Promise<ProjectDetail> {
  const photos = payload.photos ?? payload.proofPhotos ?? [];
  const files = payload.files ?? [];
  validateProjectFiles(photos, files);

  const fields: Record<string, string | number> = {
    status: payload.status,
  };
  if (payload.note !== undefined && payload.note.trim() !== '') {
    fields.note = payload.note.trim();
  }
  if (payload.paymentType) {
    fields.paymentType = payload.paymentType;
  }
  if (payload.receivedAmount !== undefined && payload.receivedAmount !== '') {
    fields.receivedAmount = payload.receivedAmount.replace(/,/g, '').trim();
  }

  const formData = buildFormData(fields, {
    ...(photos.length > 0 ? { 'photos[]': photos } : {}),
    ...(files.length > 0 ? { 'files[]': files } : {}),
  });

  const res = await patch<unknown>(
    `/projects/${encodeURIComponent(code)}/milestones/${encodeURIComponent(milestoneId)}`,
    undefined,
    { formData, auth: true },
  );
  return normalizeProjectDetail(res);
}

// === 8. PATCH /projects/:code/schedule ===
// Vendor installation dates.

export async function scheduleInstallation(
  code: string,
  payload: ScheduleInstallationInput,
): Promise<ProjectDetail> {
  const body: Record<string, string> = {};
  if (payload.scheduledStartDate) {
    body.scheduledStartDate = payload.scheduledStartDate;
  }
  if (payload.scheduledEndDate) {
    body.scheduledEndDate = payload.scheduledEndDate;
  }
  if (payload.installDate) {
    body.installDate = payload.installDate;
  }
  if (payload.estimatedCompletion) {
    body.estimatedCompletion = payload.estimatedCompletion;
  }
  if (payload.notes !== undefined && payload.notes.trim() !== '') {
    body.notes = payload.notes.trim();
  }

  const res = await patch<unknown>(
    `/projects/${encodeURIComponent(code)}/schedule`,
    body,
    { auth: true },
  );
  return normalizeProjectDetail(res);
}

// === 9. POST /projects/:code/cancel ===
// Customer cancel (before first payment; otherwise raise an issue).

export async function cancelProject(
  code: string,
  payload: CancelProjectInput,
): Promise<{ cancelled: boolean; message?: string }> {
  const res = await post<Record<string, unknown>>(
    `/projects/${encodeURIComponent(code)}/cancel`,
    {
      reason: payload.reason.trim(),
      ...(payload.description?.trim()
        ? { description: payload.description.trim() }
        : {}),
    },
    { auth: true },
  );
  return {
    cancelled: true,
    message: typeof res?.message === 'string' ? res.message : undefined,
  };
}

// === 10. GET /projects/:code/agreement ===
// Authorised agreement PDF download + share.

export function getAgreementUrl(code: string): string {
  return `${getApiUrl().replace(/\/+$/, '')}/projects/${encodeURIComponent(code)}/agreement`;
}

export async function downloadProjectAgreement(
  code: string,
  options: { share?: boolean; agreementUrl?: string | null } = { share: true },
): Promise<{ uri: string; name: string; status: number }> {
  const fileName = `${code}_agreement.pdf`;
  const targetUrl = options.agreementUrl
    ? resolveProtectedFileUrl(options.agreementUrl, 'agreements')
    : getAgreementUrl(code);

  const result = await downloadFile(targetUrl, fileName, {
    filename: fileName,
    share: options.share ?? true,
  });

  return {
    uri: result.uri,
    name: fileName,
    status: result.status,
  };
}

export async function getAgreement(
  code: string,
): Promise<{ uri: string; name: string }> {
  const res = await downloadProjectAgreement(code, { share: true });
  return { uri: res.uri, name: res.name };
}

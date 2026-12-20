/**
 * Chat API service (/chat/*) — REST + foreground polling (Phase R10).
 *
 * Covers:
 * - GET  /chat/threads              — My threads + last message + unread count
 * - GET  /chat/threads/:id/messages — History & incremental polling (?after=<lastId>&limit=)
 * - POST /chat/threads/:id/messages — Text or multipart attachments[] (image/pdf <= 10MB)
 * - POST /chat/threads/:id/read     — Mark thread read when opened / new message received
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 */

import { get, post } from './client';
import { ApiError, defaultMessageForStatus, isApiError } from './errors';
import { resolveProtectedFileUrl } from './projects';
import { buildFormData, inferMimeType, PickedFile, validateFile } from './upload';
import { formatDate } from '../utils/format';

export const CHAT_FILE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const CHAT_POLL_INTERVAL_MS = 5_000; // 5s when room focused & app active
export const CHAT_THREADS_POLL_INTERVAL_MS = 60_000; // 60s for thread list / unread badge

export type ChatThreadCategory = 'Awaiting Bids' | 'Ongoing' | 'Completed';
export type ChatMessageStatus = 'sending' | 'sent' | 'failed';
export type ChatAttachmentFileType = 'IMAGE' | 'PDF' | 'FILE';

export interface ChatAttachment {
  id: string;
  name: string;
  url: string;
  mimeType?: string | null;
  sizeBytes?: number | null;
  fileType: ChatAttachmentFileType;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  sender: 'user' | 'other';
  senderId: string | null;
  senderRole: string | null;
  senderName: string | null;
  text: string;
  attachments: ChatAttachment[];
  createdAt: string | null;
  time: string;
  status: ChatMessageStatus;
  clientTempId?: string;
  errorMessage?: string;
  localAttachments?: PickedFile[];
}

export interface ChatThread {
  id: string;
  projectId: string | null;
  projectCode: string | null;
  title: string;
  name: string;
  avatar: string;
  avatarUrl: string | null;
  tag: string;
  lastMessageId: string | null;
  message: string;
  lastMessageAt: string | null;
  time: string;
  unreadCount: number;
  category: ChatThreadCategory;
  projectStatus: string | null;
  isPriority: boolean;
  priceEstimate?: string | null;
  subsidyEstimate?: string | null;
  panelBrand?: string | null;
  inverterBrand?: string | null;
  cableBrand?: string | null;
  warrantyLabel?: string | null;
  installTimeLabel?: string | null;
  financingAssist?: boolean | null;
}

export interface GetThreadMessagesOptions {
  after?: string | null;
  limit?: number;
  currentUserId?: string | null;
  currentRole?: string | null;
  signal?: AbortSignal;
}

export interface SendChatMessageInput {
  text?: string;
  attachments?: PickedFile[];
  currentUserId?: string | null;
  currentRole?: string | null;
}

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function str(obj: Record<string, unknown>, ...keys: string[]): string | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'string' && v.trim() !== '') {
      return v.trim();
    }
    if (typeof v === 'number' && Number.isFinite(v)) {
      return String(v);
    }
  }
  return null;
}

function num(obj: Record<string, unknown>, ...keys: string[]): number | null {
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

function bool(obj: Record<string, unknown>, ...keys: string[]): boolean | null {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'boolean') return v;
    if (v === 1 || v === 'true' || v === '1') return true;
    if (v === 0 || v === 'false' || v === '0') return false;
  }
  return null;
}

export function makeMonogram(name: string, fallback = 'ZB'): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function formatChatTime(
  value: string | number | Date | null | undefined,
  includeDateIfOlder = false,
): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value : '';
  }

  if (includeDateIfOlder) {
    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    if (!sameDay) {
      return formatDate(date);
    }
  }

  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${ampm}`;
}

export function resolveChatAttachmentUrl(
  rawUrl: string | null | undefined,
): string {
  return resolveProtectedFileUrl(rawUrl, 'chat');
}

function detectAttachmentType(
  name: string,
  mime?: string | null,
): ChatAttachmentFileType {
  const normalizedMime = (mime || '').toLowerCase();
  const lower = name.toLowerCase();
  if (
    normalizedMime.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|heic|gif)$/i.test(lower)
  ) {
    return 'IMAGE';
  }
  if (normalizedMime.includes('pdf') || lower.endsWith('.pdf')) {
    return 'PDF';
  }
  return 'FILE';
}

export function normalizeChatAttachment(
  raw: unknown,
  idx: number,
): ChatAttachment | null {
  if (typeof raw === 'string') {
    const url = resolveChatAttachmentUrl(raw);
    if (!url) return null;
    const name = raw.split('/').pop() || `attachment_${idx + 1}`;
    return {
      id: `att-${idx}-${name}`,
      name,
      url,
      fileType: detectAttachmentType(name, null),
    };
  }
  const obj = asRecord(raw);
  const rawUrl = str(
    obj,
    'url',
    'fileUrl',
    'file_url',
    'path',
    'uri',
    'filename',
    'key',
  );
  const url = resolveChatAttachmentUrl(rawUrl);
  if (!url) return null;
  const name =
    str(obj, 'name', 'originalName', 'original_name', 'filename', 'title') ||
    url.split('/').pop() ||
    `attachment_${idx + 1}`;
  const mimeType = str(obj, 'mimeType', 'mime_type', 'contentType', 'type');
  const sizeBytes = num(obj, 'sizeBytes', 'size_bytes', 'size');
  return {
    id: str(obj, 'id', '_id', 'attachmentId') || `att-${idx}-${name}`,
    name,
    url,
    mimeType,
    sizeBytes,
    fileType: detectAttachmentType(name, mimeType),
  };
}

function mapThreadCategory(
  rawCategory: string | null,
  projectStatus: string | null,
): ChatThreadCategory {
  const combined = `${rawCategory || ''} ${projectStatus || ''}`.toLowerCase();
  if (combined.includes('complet')) {
    return 'Completed';
  }
  if (
    combined.includes('await') ||
    combined.includes('bid') ||
    combined.includes('open')
  ) {
    return 'Awaiting Bids';
  }
  return 'Ongoing';
}

export function normalizeChatThread(raw: unknown, idx = 0): ChatThread {
  const obj = asRecord(raw);
  const projectObj = asRecord(obj.project);
  const participantObj = asRecord(
    obj.participant ??
      obj.counterparty ??
      obj.otherUser ??
      obj.other_user ??
      obj.otherParty ??
      obj.other_party ??
      obj.vendor ??
      obj.customer,
  );
  const lastMsgObj =
    obj.lastMessage && typeof obj.lastMessage === 'object'
      ? asRecord(obj.lastMessage)
      : obj.last_message && typeof obj.last_message === 'object'
        ? asRecord(obj.last_message)
        : {};

  const id =
    str(obj, 'id', '_id', 'threadId', 'thread_id') || `thread-${idx + 1}`;
  const projectId =
    str(obj, 'projectId', 'project_id') || str(projectObj, 'id', '_id');
  const projectCode =
    str(obj, 'projectCode', 'project_code', 'code') ||
    str(projectObj, 'code', 'projectCode', 'project_code');

  const name =
    str(
      participantObj,
      'name',
      'companyName',
      'company_name',
      'fullName',
      'full_name',
      'displayName',
    ) ||
    str(
      obj,
      'participantName',
      'participant_name',
      'counterpartyName',
      'counterparty_name',
      'vendorName',
      'vendor_name',
      'customerName',
      'customer_name',
      'name',
      'title',
    ) ||
    'Project Chat';

  const rawAvatar =
    str(
      participantObj,
      'avatarUrl',
      'avatar_url',
      'avatar',
      'logoUrl',
      'logo_url',
      'photoUrl',
    ) || str(obj, 'avatarUrl', 'avatar_url', 'avatar');
  const avatarUrl = rawAvatar ? resolveProtectedFileUrl(rawAvatar, 'avatars') : null;
  const avatar =
    str(participantObj, 'monogram', 'initials') ||
    str(obj, 'monogram') ||
    makeMonogram(name, 'ZB');

  const projectTitle =
    str(projectObj, 'title', 'name', 'projectTitle') ||
    str(obj, 'projectTitle', 'project_title', 'tag', 'subject', 'title');
  const tag =
    projectTitle && projectCode && !projectTitle.includes(projectCode)
      ? `${projectTitle} (${projectCode})`
      : projectTitle || projectCode || 'Solar Project';

  const lastAttachments = Array.isArray(lastMsgObj.attachments)
    ? lastMsgObj.attachments
    : [];

  const lastText =
    str(lastMsgObj, 'text', 'message', 'body', 'content') ||
    (typeof obj.lastMessage === 'string' ? obj.lastMessage.trim() : null) ||
    (typeof obj.last_message === 'string' ? obj.last_message.trim() : null) ||
    str(
      obj,
      'lastMessageText',
      'last_message_text',
      'lastMessagePreview',
      'last_message_preview',
      'preview',
      'message',
    ) ||
    (lastAttachments.length > 0 ? 'Sent an attachment' : 'Start a conversation');

  const lastMessageId =
    str(lastMsgObj, 'id', '_id', 'messageId') ||
    str(obj, 'lastMessageId', 'last_message_id');
  const lastMessageAt =
    str(lastMsgObj, 'createdAt', 'created_at', 'sentAt') ||
    str(
      obj,
      'lastMessageAt',
      'last_message_at',
      'updatedAt',
      'updated_at',
      'createdAt',
      'created_at',
    );

  const unreadCount = Math.max(
    0,
    num(obj, 'unreadCount', 'unread_count', 'unread') ?? 0,
  );
  const projectStatus =
    str(projectObj, 'status', 'projectStatus') ||
    str(obj, 'projectStatus', 'project_status', 'status');
  const rawCategory = str(obj, 'category');
  const category = mapThreadCategory(rawCategory, projectStatus);

  const bidObj = asRecord(obj.bid ?? projectObj.bid);

  return {
    id,
    projectId,
    projectCode,
    title: projectTitle || name,
    name,
    avatar,
    avatarUrl: avatarUrl || null,
    tag,
    lastMessageId,
    message: lastText,
    lastMessageAt,
    time: formatChatTime(lastMessageAt, true) || '',
    unreadCount,
    category,
    projectStatus,
    isPriority: unreadCount > 0 || Boolean(bool(obj, 'isPriority', 'is_priority')),
    priceEstimate:
      str(obj, 'priceEstimate', 'formattedPrice') ||
      str(bidObj, 'formattedPrice', 'priceEstimate') ||
      null,
    subsidyEstimate:
      str(obj, 'subsidyEstimate', 'formattedSubsidy') ||
      str(bidObj, 'formattedSubsidy', 'subsidyEstimate') ||
      null,
    panelBrand: str(bidObj, 'panelBrand', 'panel_brand') ?? null,
    inverterBrand: str(bidObj, 'inverterBrand', 'inverter_brand') ?? null,
    cableBrand: str(bidObj, 'cableBrand', 'cable_brand') ?? null,
    warrantyLabel: str(bidObj, 'warrantyLabel') ?? null,
    installTimeLabel: str(bidObj, 'installTimeLabel') ?? null,
    financingAssist: bool(bidObj, 'financingAssist', 'financing_assist'),
  };
}

export function normalizeChatMessage(
  raw: unknown,
  context: {
    threadId?: string;
    currentUserId?: string | null;
    currentRole?: string | null;
  } = {},
  idx = 0,
): ChatMessage {
  const obj = asRecord(raw);
  const senderObj = asRecord(obj.sender);

  const id = str(obj, 'id', '_id', 'messageId', 'message_id') || `msg-${idx + 1}`;
  const threadId =
    str(obj, 'threadId', 'thread_id') || context.threadId || '';
  const senderId =
    str(obj, 'senderId', 'sender_id', 'userId', 'user_id') ||
    str(senderObj, 'id', '_id', 'userId');
  const senderRole =
    str(obj, 'senderRole', 'sender_role', 'role') ||
    str(senderObj, 'role', 'senderRole') ||
    (typeof obj.sender === 'string' &&
    ['customer', 'vendor', 'admin', 'system'].includes(obj.sender.toLowerCase())
      ? obj.sender.toLowerCase()
      : null);
  const senderName =
    str(obj, 'senderName', 'sender_name') ||
    str(senderObj, 'name', 'fullName', 'companyName');

  const explicitMine = bool(obj, 'isMine', 'is_mine', 'fromMe', 'from_me');
  let isMine = false;
  if (explicitMine !== null) {
    isMine = explicitMine;
  } else if (context.currentUserId && senderId) {
    isMine = String(senderId) === String(context.currentUserId);
  } else if (context.currentRole && senderRole) {
    isMine = senderRole.toLowerCase() === context.currentRole.toLowerCase();
  } else if (typeof obj.sender === 'string' && obj.sender === 'user') {
    isMine = true;
  }

  const rawAttachments = Array.isArray(obj.attachments)
    ? obj.attachments
    : Array.isArray(obj.files)
      ? obj.files
      : [];
  const attachments = rawAttachments
    .map((att, attIdx) => normalizeChatAttachment(att, attIdx))
    .filter((att): att is ChatAttachment => Boolean(att));

  const text =
    str(obj, 'text', 'message', 'body', 'content') || '';
  const createdAt = str(
    obj,
    'createdAt',
    'created_at',
    'sentAt',
    'sent_at',
    'timestamp',
  );
  const time =
    formatChatTime(createdAt, false) || str(obj, 'time') || '';

  return {
    id,
    threadId,
    sender: isMine ? 'user' : 'other',
    senderId,
    senderRole,
    senderName,
    text,
    attachments,
    createdAt,
    time,
    status: 'sent',
  };
}

/**
 * Deduplicates incoming server messages by `id` and preserves pending/failed
 * optimistic bubbles that have not yet been replaced.
 */
export function mergeAndDedupeMessages(
  existing: ChatMessage[],
  incoming: ChatMessage[],
): ChatMessage[] {
  const byId = new Map<string, ChatMessage>();
  const optimistic: ChatMessage[] = [];

  for (const msg of existing) {
    if (msg.status === 'sending' || msg.status === 'failed') {
      optimistic.push(msg);
    } else {
      byId.set(msg.id, msg);
    }
  }

  for (const msg of incoming) {
    byId.set(msg.id, msg);
  }

  const serverMessages = Array.from(byId.values()).sort((a, b) => {
    if (a.createdAt && b.createdAt) {
      const ta = Date.parse(a.createdAt);
      const tb = Date.parse(b.createdAt);
      if (!Number.isNaN(ta) && !Number.isNaN(tb) && ta !== tb) {
        return ta - tb;
      }
    }
    const na = Number(a.id);
    const nb = Number(b.id);
    if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) {
      return na - nb;
    }
    return 0;
  });

  return [...serverMessages, ...optimistic];
}

export function getTotalUnreadCount(threads: ChatThread[]): number {
  return threads.reduce(
    (sum, item) => sum + Math.max(0, Number(item.unreadCount) || 0),
    0,
  );
}

export function getChatErrorMessage(err: unknown): string {
  if (isApiError(err)) {
    if (err.code === 'NETWORK_ERROR' || err.status === 0) {
      return err.message || 'Unable to reach the server. Check your internet connection.';
    }
    if (err.status === 403) {
      return err.message || 'You do not have access to this conversation.';
    }
    if (err.status === 429) {
      return 'Too many attempts, try later';
    }
    return err.message || defaultMessageForStatus(err.status);
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Unable to complete chat request. Please try again.';
}

export function validateChatAttachment(file: PickedFile): void {
  const result = validateFile(file, {
    maxSizeBytes: CHAT_FILE_MAX_BYTES,
  });
  if (!result.valid) {
    throw new ApiError({
      status: 422,
      code: 'FILE_TOO_LARGE',
      message: result.error || 'Attachment exceeds the 10 MB limit.',
      details: {
        attachments: result.error || 'Attachment exceeds the 10 MB limit.',
      },
    });
  }
}

export function buildLocalAttachmentPreviews(
  files: PickedFile[],
): ChatAttachment[] {
  return files.map((file, idx) => {
    const mimeType = inferMimeType(file.name, file.type);
    return {
      id: `local-att-${Date.now()}-${idx}`,
      name: file.name,
      url: file.uri,
      mimeType,
      sizeBytes: file.size ?? null,
      fileType: detectAttachmentType(file.name, mimeType),
    };
  });
}

/**
 * GET /chat/threads — My threads + last message + unread count.
 */
export async function getThreads(signal?: AbortSignal): Promise<ChatThread[]> {
  const raw = await get<unknown>('/chat/threads', { auth: true, signal });
  const obj = asRecord(raw);
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.threads)
      ? obj.threads
      : Array.isArray(obj.items)
        ? obj.items
        : Array.isArray(obj.rows)
          ? obj.rows
          : [];
  return list.map((item, idx) => normalizeChatThread(item, idx));
}

/**
 * GET /chat/threads/:id/messages — ?after=<lastId>&limit= for history & polling.
 */
export async function getThreadMessages(
  threadId: string,
  optionsOrAfter?: GetThreadMessagesOptions | string,
  limitArg?: number,
): Promise<ChatMessage[]> {
  const opts: GetThreadMessagesOptions =
    typeof optionsOrAfter === 'string' || optionsOrAfter === undefined
      ? { after: optionsOrAfter, limit: limitArg }
      : optionsOrAfter;

  const query: Record<string, string | number> = {
    limit: opts.limit ?? 50,
  };
  if (opts.after) {
    query.after = opts.after;
  }

  const raw = await get<unknown>(
    `/chat/threads/${encodeURIComponent(threadId)}/messages`,
    {
      query,
      auth: true,
      signal: opts.signal,
    },
  );
  const obj = asRecord(raw);
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(obj.messages)
      ? obj.messages
      : Array.isArray(obj.items)
        ? obj.items
        : Array.isArray(obj.rows)
          ? obj.rows
          : [];

  return list.map((item, idx) =>
    normalizeChatMessage(
      item,
      {
        threadId,
        currentUserId: opts.currentUserId,
        currentRole: opts.currentRole,
      },
      idx,
    ),
  );
}

/**
 * POST /chat/threads/:id/messages — Text or multipart attachments[] (image/pdf <= 10MB).
 */
export async function sendMessage(
  threadId: string,
  inputOrText: SendChatMessageInput | string,
  attachmentsArg?: PickedFile[],
): Promise<ChatMessage> {
  const input: SendChatMessageInput =
    typeof inputOrText === 'string'
      ? { text: inputOrText, attachments: attachmentsArg }
      : inputOrText;

  const trimmedText = (input.text ?? '').trim();
  const attachments = input.attachments ?? [];

  if (!trimmedText && attachments.length === 0) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please enter a message or attach a file.',
      details: { text: 'Message or attachment is required.' },
    });
  }

  for (const file of attachments) {
    validateChatAttachment(file);
  }

  const path = `/chat/threads/${encodeURIComponent(threadId)}/messages`;
  let res: unknown;
  if (attachments.length > 0) {
    const formData = buildFormData(
      trimmedText ? { text: trimmedText } : {},
      { 'attachments[]': attachments },
    );
    res = await post<unknown>(path, undefined, { formData, auth: true });
  } else {
    res = await post<unknown>(path, { text: trimmedText }, { auth: true });
  }

  const obj = asRecord(res);
  const msgRaw =
    obj.message && typeof obj.message === 'object' ? obj.message : res;

  const normalized = normalizeChatMessage(msgRaw, {
    threadId,
    currentUserId: input.currentUserId,
    currentRole: input.currentRole,
  });

  // Ensure sender is marked as current user for the message we just sent
  return {
    ...normalized,
    sender: 'user',
    text: normalized.text || trimmedText,
    status: 'sent',
  };
}

/**
 * POST /chat/threads/:id/read — Mark thread read when chat opened or new messages viewed.
 */
export async function markThreadRead(
  threadId: string,
): Promise<{ success: boolean; unreadCount?: number }> {
  const res = await post<Record<string, unknown>>(
    `/chat/threads/${encodeURIComponent(threadId)}/read`,
    {},
    { auth: true },
  );
  const unread =
    res && typeof res === 'object'
      ? num(res, 'unreadCount', 'unread_count')
      : null;
  return {
    success: true,
    unreadCount: unread ?? 0,
  };
}

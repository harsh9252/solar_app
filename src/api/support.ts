/**
 * Support API service (/support/*) — Help/Contact form and tickets.
 *
 * Covers: support ticket creation, listing customer/vendor tickets.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post } from './client';
import { buildFormData, PickedFile } from './upload';
import { ApiError } from './errors';

export interface SupportTicket {
  id: string;
  type: 'help' | 'contact' | 'complaint' | 'other';
  category?: string;
  subject?: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  filedDate: string;
  resolvedDate?: string;
  resolvedBy?: 'customer' | 'vendor' | 'support';
  resolutionNote?: string;
  attachments: Attachment[];
  customer?: {
    name: string;
    email: string;
  };
}

export interface Attachment {
  id: string;
  name: string;
  uri?: string;
  type: 'image' | 'pdf' | 'document';
  uploadedBy: 'customer' | 'vendor' | 'support';
  size?: number;
}

export interface TicketListItem {
  id: string;
  type: 'help' | 'contact' | 'complaint' | 'other';
  subject?: string;
  status: SupportTicket['status'];
  filedDate: string;
  isUnread: boolean;
}

export interface RaiseTicketOptions {
  type: 'help' | 'contact' | 'complaint' | 'other';
  category?: string;
  subject?: string;
  message: string;
  attachments?: PickedFile[];
}

export interface AddTicketCommentOptions {
  comment: string;
  attachments?: PickedFile[];
}

export interface RaiseTicketResponse {
  success: boolean;
  ticket?: SupportTicket;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// === 1. POST /support/tickets ===
// Any auth USE (G5). Help/Contact form, multipart 'file'.

export function raiseTicket(
  options: RaiseTicketOptions,
): Promise<RaiseTicketResponse> {
  const formData = buildFormData({
    type: options.type,
    category: options.category,
    subject: options.subject,
    message: options.message,
  }, { attachments: options.attachments });
  return post<RaiseTicketResponse>(
    '/support/tickets',
    undefined,
    { formData, auth: true },
  );
}

// === 2. GET /support/tickets ===
// Any auth My tickets.

export function getMyTickets(): Promise<{
  success: boolean;
  tickets: TicketListItem[];
  meta?: any;
}> {
  return get('/support/tickets', { auth: true });
}

export type { SupportTicket, Attachment, TicketListItem, RaiseTicketOptions, AddTicketCommentOptions, RaiseTicketResponse };

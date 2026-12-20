/**
 * Issues API service (/issues/*) — Project issues and disputes.
 *
 * Covers: issue creation, listing, detail with comments, reopen, resolve.
 * Auth: Customer can create/view their issues; Vendor can view project issues
 *      and resolve/reopen them.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post } from './client';
import { buildFormData, PickedFile } from './upload';
import { ApiError } from './errors';

export type IssueCategory = 
  | 'delayed_installation'
  | 'quality_issue' 
  | 'missing_components'
  | 'connection_delay'
  | 'workmanship'
  | 'other';

export interface Issue {
  id: string;
  projectCode: string;
  category: IssueCategory;
  status: 'open' | 'assigned' | 'in_progress' | 'mediated' | 'resolved' | 'closed';
  filedDate: string;
  resolvedDate?: string;
  resolutionNote?: string;
  vendorName?: string;
  vendorReply?: string;
  comments: Comment[];
  attachments: Attachment[];
  description: string;
}

export interface Comment {
  id: string;
  author: 'customer' | 'vendor' | 'support';
  text: string;
  createdAt: string;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  name: string;
  uri?: string;
  type: 'image' | 'pdf' | 'document';
  uploadedBy: 'customer' | 'vendor' | 'support';
  size?: number;
}

export interface IssueListItem {
  id: string;
  projectCode: string;
  category: IssueCategory;
  status: Issue['status'];
  filedDate: string;
  title?: string;
}

export interface RaiseIssueOptions {
  projectCode: string;
  category: IssueCategory;
  description: string;
  attachments?: PickedFile[];
}

export interface AddCommentOptions {
  comment: string;
  attachments?: PickedFile[];
}

export interface RaiseIssueResponse {
  success: boolean;
  issue?: Issue;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// === 1. POST /issues ===
// Customer multipart: projectCode?, category, description, attachments[] / files[]

export function raiseIssue(
  options: RaiseIssueOptions
): Promise<RaiseIssueResponse> {
  const formData = buildFormData({
    projectCode: options.projectCode,
    category: options.category,
    description: options.description,
  }, { attachments: options.attachments });
  return post<RaiseIssueResponse>(
    '/issues',
    undefined,
    { formData, auth: true },
  );
}

// === 2. GET /issues ===
// Customer/Vendor My issues (vendor sees issues on their projects).

export function getMyIssues(): Promise<{
  success: boolean;
  issues: IssueListItem[];
  meta?: any;
}> {
  return get('/issues', { auth: true });
}

// === 3. GET /issues/:id ===
// Customer/Vendor Detail + comments thread.

export function getIssueDetail(
  issueId: string,
): Promise<{
  success: boolean;
  issue?: Issue;
  error?: { code: string; message: string; details: unknown };
}> {
  return get(`/issues/${encodeURIComponent(issueId)}`, { auth: true });
}

// === 4. POST /issues/:id/comments ===
// Customer/Vendor Add comment.

export function addComment(
  issueId: string,
  options: AddCommentOptions,
): Promise<{
  success: boolean;
  comment?: Comment;
  error?: { code: string; message: string; details: unknown };
}> {
  const formData = buildFormData({
    comment: options.comment,
  }, { attachments: options.attachments });
  return post(`/issues/${encodeURIComponent(issueId)}/comments`, undefined, {
    formData,
    auth: true,
  });
}

// === 5. POST /issues/:id/reopen ===
// Vendor Reopen resolved issue.

export function reopenIssue(
  issueId: string,
): Promise<{
  success: boolean;
  issue?: Issue;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/issues/${encodeURIComponent(issueId)}/reopen`, {}, { auth: true });
}

// === 6. POST /issues/:id/resolve ===
// Vendor Mark resolved from user side (or admin).

export function resolveIssue(
  issueId: string,
): Promise<{
  success: boolean;
  issue?: Issue;
  error?: { code: string; message: string; details: unknown };
}> {
  return post(`/issues/${encodeURIComponent(issueId)}/resolve`, {}, { auth: true });
}

export type { Issue, Comment, Attachment, IssueListItem, IssueCategory, RaiseIssueOptions, AddCommentOptions, RaiseIssueResponse };

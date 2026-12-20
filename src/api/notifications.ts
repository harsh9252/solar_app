/**
 * Notifications API service (/notifications/*) — Notification center and preferences.
 *
 * Covers: notification list with paging, mark read/unread, mark all read,
 * preferences management, and unread badge counting.
 *
 * Envelope: success => { success:true, data, meta }, failure => { success:false, error:{code, message, details} }
 * Also handles legacy shape { message, errors[] }.
 */

import { get, post, patch } from './client';

export type NotificationType = 
  | 'bid_verified' 
  | 'issue_created' 
  | 'issue_updated' 
  | 'dlp_request' 
  | 'amc_subscription' 
  | 'amc_visit' 
  | 'support_ticket' 
  | 'general';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data: any; // projectCode, requirementId, bidId, etc.
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface NotificationListItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionData: any;
}

export interface NotificationPreferences {
  bid_verified: boolean;
  issue_created: boolean;
  issue_updated: boolean;
  dlp_request: boolean;
  amc_subscription: boolean;
  amc_visit: boolean;
  support_ticket: boolean;
  general: boolean;
}

export interface NotificationPollResult {
  newCount: number;
  notifications: NotificationListItem[];
}

export interface MarkReadOptions {
  notificationId?: string;
}

export interface MarkAllReadOptions {
  type?: NotificationType;
}

// === 1. GET /notifications ===
// Any auth Paged + unread count. 20/min/IP: poll >= 45s.

export function getNotifications(
  page?: number,
  limit?: number,
): Promise<{
  success: boolean;
  notifications: NotificationListItem[];
  unreadCount: number;
  hasMore: boolean;
  meta?: any;
}> {
  const params: any = {};
  if (page) params.page = page;
  if (limit) params.limit = limit;
  return get('/notifications', { auth: true, params });
}

// === 2. PATCH /notifications/:id/read ===
// Any auth Mark one read.

export function markNotificationRead(
  notificationId: string,
): Promise<{
  success: boolean;
  notification?: Notification;
  error?: { code: string; message: string; details: unknown };
}> {
  return patch(`/notifications/${encodeURIComponent(notificationId)}/read`, {}, { auth: true });
}

// === 3. PATCH /notifications/read-all ===
// Any auth Mark all read.

export function markAllRead(
  options?: MarkAllReadOptions,
): Promise<{
  success: boolean;
  unreadCount: number;
  error?: { code: string; message: string; details: unknown };
}> {
  return patch('/notifications/read-all', options, { auth: true });
}

// === 4. GET /notifications/preferences ===
// Any auth Notification preferences.

export function getNotificationPreferences(): Promise<{
  success: boolean;
  preferences: NotificationPreferences;
  error?: { code: string; message: string; details: unknown };
}> {
  return get('/notifications/preferences', { auth: true });
}

// === 5. PATCH /notifications/preferences ===
// Any auth Notification preferences update.

export function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<{
  success: boolean;
  preferences: NotificationPreferences;
  error?: { code: string; message: string; details: unknown };
}> {
  return patch('/notifications/preferences', preferences, { auth: true });
}

export type { 
  NotificationType, 
  Notification, 
  NotificationListItem, 
  NotificationPreferences, 
  NotificationPollResult, 
  MarkReadOptions, 
  MarkAllReadOptions 
};

/**
 * Customer API service (/customer/*) routed through the shared apiClient.
 *
 * Includes in-memory profile caching and in-flight deduplication to respect
 * the 20 req/min/IP rate limit on customer account endpoints.
 */

import { NativeModules } from 'react-native';
import { del, get, patch, post, put } from './client';
import { ApiError } from './errors';
import { buildFormData, PickedFile, validateFile } from './upload';

export type CustomerAccountType = 'individual' | 'company';

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export interface CustomerProfile {
  id?: string;
  userId?: string;
  accountType?: CustomerAccountType | null;
  profileType?: CustomerAccountType | null;
  fullName?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  companyName?: string | null;
  gstNumber?: string | null;
  businessEmail?: string | null;
  businessAddress?: string | null;
  language?: string | null;
  [key: string]: unknown;
}

export interface UpdateIndividualProfilePayload {
  accountType?: 'individual';
  fullName: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface UpdateCompanyProfilePayload {
  accountType?: 'company';
  companyName: string;
  gstNumber: string;
  businessEmail: string;
  address?: string;
  businessAddress?: string;
  city: string;
  state: string;
  pincode: string;
}

export type UpdateCustomerProfilePayload =
  | UpdateIndividualProfilePayload
  | UpdateCompanyProfilePayload
  | Record<string, unknown>;

export interface CustomerAddress {
  id: string;
  label: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number | null;
  lng?: number | null;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerAddressInput {
  label: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number | null;
  lng?: number | null;
  isDefault?: boolean;
}

export interface NotificationPreferences {
  in_app: boolean;
  email: boolean;
  sms: boolean;
  [key: string]: boolean;
}

export interface CustomerDashboardSummary {
  activeProjects?: number;
  openRequirements?: number;
  pendingPayments?: number;
  unreadNotifications?: number;
  [key: string]: unknown;
}

const PROFILE_CACHE_TTL_MS = 60_000;
let cachedProfile: CustomerProfile | null = null;
let cachedProfileAt = 0;
let inFlightProfilePromise: Promise<CustomerProfile> | null = null;

export function clearCustomerCache(): void {
  cachedProfile = null;
  cachedProfileAt = 0;
  inFlightProfilePromise = null;
}

export function getCachedCustomerProfile(): CustomerProfile | null {
  return cachedProfile;
}

function setCachedProfile(profile: CustomerProfile | null): void {
  cachedProfile = profile;
  cachedProfileAt = profile ? Date.now() : 0;
}

function strFromSources(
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

function normalizeCustomerProfile(raw: unknown): CustomerProfile {
  if (!raw || typeof raw !== 'object') {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const nestedUser =
    obj.user && typeof obj.user === 'object'
      ? (obj.user as Record<string, unknown>)
      : {};
  const nestedProfile =
    obj.profile && typeof obj.profile === 'object'
      ? (obj.profile as Record<string, unknown>)
      : obj.customer && typeof obj.customer === 'object'
        ? (obj.customer as Record<string, unknown>)
        : {};

  const sources = [obj, nestedProfile, nestedUser];
  const merged: Record<string, unknown> = {
    ...nestedUser,
    ...nestedProfile,
    ...obj,
  };

  return {
    ...merged,
    accountType: strFromSources(
      sources,
      'accountType',
      'account_type',
      'profileType',
      'profile_type',
    ) as CustomerAccountType | undefined,
    fullName: strFromSources(sources, 'fullName', 'full_name', 'name'),
    name: strFromSources(sources, 'name', 'fullName', 'full_name'),
    email: strFromSources(
      sources,
      'email',
      'businessEmail',
      'business_email',
    ),
    phone: strFromSources(sources, 'phone', 'phoneNumber', 'phone_number'),
    avatarUrl: strFromSources(sources, 'avatarUrl', 'avatar_url', 'avatar'),
    companyName: strFromSources(
      sources,
      'companyName',
      'company_name',
      'businessName',
      'business_name',
    ),
    gstNumber: strFromSources(sources, 'gstNumber', 'gst_number'),
    businessEmail: strFromSources(
      sources,
      'businessEmail',
      'business_email',
    ),
    businessAddress: strFromSources(
      sources,
      'businessAddress',
      'business_address',
      'address',
    ),
    address: strFromSources(
      sources,
      'address',
      'businessAddress',
      'business_address',
    ),
    city: strFromSources(sources, 'city'),
    state: strFromSources(sources, 'state'),
    pincode: strFromSources(sources, 'pincode'),
    language: strFromSources(sources, 'language'),
  };
}

// 1. PUT /customer/profile/type
export async function setProfileType(
  accountType: CustomerAccountType,
): Promise<CustomerProfile> {
  const res = await put<CustomerProfile>('/customer/profile/type', {
    accountType,
  });
  const normalized = normalizeCustomerProfile(res);
  setCachedProfile({ ...(cachedProfile ?? {}), ...normalized, accountType });
  return normalized;
}

// 2. PUT /customer/profile
export async function updateProfile(
  payload: UpdateCustomerProfilePayload,
): Promise<CustomerProfile> {
  const res = await put<CustomerProfile>('/customer/profile', payload);
  const normalized = normalizeCustomerProfile(res);
  if (Object.keys(normalized).length > 0) {
    setCachedProfile({ ...(cachedProfile ?? {}), ...normalized });
  } else {
    clearCustomerCache();
  }
  return normalized;
}

// 3. GET /customer/profile
export async function getProfile(
  options: { forceRefresh?: boolean } = {},
): Promise<CustomerProfile> {
  const now = Date.now();
  if (
    !options.forceRefresh &&
    cachedProfile &&
    now - cachedProfileAt < PROFILE_CACHE_TTL_MS
  ) {
    return cachedProfile;
  }

  if (inFlightProfilePromise && !options.forceRefresh) {
    return inFlightProfilePromise;
  }

  const request = get<CustomerProfile>('/customer/profile')
    .then(raw => {
      const profile = normalizeCustomerProfile(raw);
      setCachedProfile(profile);
      return profile;
    })
    .finally(() => {
      if (inFlightProfilePromise === request) {
        inFlightProfilePromise = null;
      }
    });

  inFlightProfilePromise = request;
  return request;
}

async function resolveFileSize(file: PickedFile): Promise<number | undefined> {
  if (typeof file.size === 'number') {
    return file.size;
  }
  if (!file.uri) {
    return undefined;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const FileSystem = require('expo-file-system');
    if (FileSystem && typeof FileSystem.getInfoAsync === 'function') {
      const info = await FileSystem.getInfoAsync(file.uri, { size: true });
      if (info && typeof info.size === 'number') {
        return info.size;
      }
    }
  } catch {
    // Not installed
  }
  try {
    if (NativeModules?.RNFSManager) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const RNFS = require('react-native-fs');
      const fs = RNFS?.default ?? RNFS;
      if (fs && typeof fs.stat === 'function') {
        const normalizedPath = file.uri.replace(/^file:\/\//, '');
        const stat = await fs.stat(normalizedPath);
        const sizeNum = Number(stat?.size);
        if (!Number.isNaN(sizeNum) && sizeNum >= 0) {
          return sizeNum;
        }
      }
    }
  } catch {
    // Not installed or inaccessible URI
  }
  return undefined;
}

// 4. POST /customer/profile/avatar (multipart field 'avatar', image only, max 2MB)
export async function uploadAvatar(
  file: PickedFile,
): Promise<{ avatarUrl?: string; profile?: CustomerProfile }> {
  const resolvedSize = await resolveFileSize(file);
  const fileToValidate: PickedFile =
    typeof resolvedSize === 'number' ? { ...file, size: resolvedSize } : file;

  const validation = validateFile(fileToValidate, {
    maxSizeBytes: AVATAR_MAX_BYTES,
    allowedTypes: ['image/*'],
  });
  if (!validation.valid) {
    throw new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: validation.error || 'Avatar must be an image up to 2 MB.',
      details: {
        avatar: validation.error || 'Avatar must be an image up to 2 MB.',
      },
    });
  }

  const formData = buildFormData({}, { avatar: fileToValidate });
  const res = await post<{ avatarUrl?: string; profile?: CustomerProfile }>(
    '/customer/profile/avatar',
    undefined,
    { formData },
  );

  const nextAvatar =
    res?.avatarUrl ?? res?.profile?.avatarUrl ?? undefined;
  if (cachedProfile && nextAvatar) {
    setCachedProfile({ ...cachedProfile, avatarUrl: nextAvatar });
  }
  return res;
}

// 5. PATCH /customer/profile/phone
export function requestPhoneChange(
  phone: string,
): Promise<{ resendInSeconds?: number; expiresIn?: number; message?: string }> {
  return patch('/customer/profile/phone', { phone });
}

// 6. POST /customer/profile/phone/confirm
export async function confirmPhoneChange(
  otp: string,
  phone?: string,
): Promise<CustomerProfile> {
  const body = phone ? { otp, phone } : { otp };
  const res = await post<CustomerProfile>('/customer/profile/phone/confirm', body);
  clearCustomerCache();
  return res;
}

// 7. PATCH /customer/profile/email
export async function requestEmailChange(
  email: string,
): Promise<{ message?: string; profile?: CustomerProfile }> {
  const res = await patch<{ message?: string; profile?: CustomerProfile }>(
    '/customer/profile/email',
    { email },
  );
  if (cachedProfile) {
    setCachedProfile({ ...cachedProfile, email });
  }
  return res;
}

function normalizeAddress(raw: unknown): CustomerAddress {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    id: String(obj.id ?? ''),
    label: String(obj.label ?? ''),
    addressLine: String(obj.addressLine ?? obj.address_line ?? obj.address ?? ''),
    city: String(obj.city ?? ''),
    state: String(obj.state ?? ''),
    pincode: String(obj.pincode ?? ''),
    lat: typeof obj.lat === 'number' ? obj.lat : null,
    lng: typeof obj.lng === 'number' ? obj.lng : null,
    isDefault: Boolean(obj.isDefault ?? obj.is_default),
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : undefined,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : undefined,
  };
}

function normalizeNotificationPreferences(
  raw: unknown,
): NotificationPreferences {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const source =
    obj.preferences && typeof obj.preferences === 'object'
      ? (obj.preferences as Record<string, unknown>)
      : obj;
  return {
    in_app: Boolean(source.in_app ?? source.inApp ?? true),
    email: Boolean(source.email ?? true),
    sms: Boolean(source.sms ?? true),
  };
}

// 8. POST /customer/addresses
export async function createAddress(
  payload: CustomerAddressInput,
): Promise<CustomerAddress> {
  const res = await post<unknown>('/customer/addresses', payload);
  return normalizeAddress(res);
}

// 9. GET /customer/addresses
export async function getAddresses(): Promise<CustomerAddress[]> {
  const res = await get<unknown>('/customer/addresses');
  const list = Array.isArray(res)
    ? res
    : res && typeof res === 'object'
      ? ((res as Record<string, unknown>).addresses ??
          (res as Record<string, unknown>).items ??
          [])
      : [];
  return Array.isArray(list) ? list.map(normalizeAddress) : [];
}

// 10. PUT /customer/addresses/:id
export async function updateAddress(
  id: string,
  payload: Partial<CustomerAddressInput>,
): Promise<CustomerAddress> {
  const res = await put<unknown>(
    `/customer/addresses/${encodeURIComponent(id)}`,
    payload,
  );
  return normalizeAddress(res);
}

// 11. DELETE /customer/addresses/:id
export function deleteAddress(id: string): Promise<void> {
  return del<void>(`/customer/addresses/${encodeURIComponent(id)}`);
}

// 12. GET /customer/notification-preferences
export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const res = await get<unknown>('/customer/notification-preferences');
  return normalizeNotificationPreferences(res);
}

// 13. PUT /customer/notification-preferences
export async function updateNotificationPreferences(
  prefs: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  const res = await put<unknown>(
    '/customer/notification-preferences',
    prefs,
  );
  return normalizeNotificationPreferences(res);
}

// 14. PUT /customer/language
export async function updateLanguage(
  language: string,
): Promise<{ language: string }> {
  const res = await put<{ language: string }>('/customer/language', {
    language,
  });
  if (cachedProfile) {
    setCachedProfile({ ...cachedProfile, language });
  }
  return res;
}

// 15. POST /customer/account/deactivate
export async function deactivateAccount(
  reason?: string,
): Promise<{ message?: string }> {
  const res = await post<{ message?: string }>(
    '/customer/account/deactivate',
    reason ? { reason } : {},
  );
  clearCustomerCache();
  return res;
}

// 16. DELETE /customer/account
export async function deleteAccount(
  confirmation?: string,
): Promise<{ message?: string }> {
  const res = await del<{ message?: string }>('/customer/account', {
    body: confirmation ? { confirmation } : undefined,
  });
  clearCustomerCache();
  return res;
}

// 17. GET /customer/dashboard-summary
export function getDashboardSummary(): Promise<CustomerDashboardSummary> {
  return get<CustomerDashboardSummary>('/customer/dashboard-summary');
}

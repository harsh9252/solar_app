/**
 * Shared HTTP API client for ZBE (/api/v1).
 *
 * - Attaches Authorization: Bearer <accessToken>
 * - Single in-flight 401 token refresh + retry once
 * - Unwraps { success: true, data, meta } and handles legacy { message, errors[] }
 * - Enforces 60s timeout (Render cold-start safe)
 * - Maps network failures to NETWORK_ERROR and 429 to RATE_LIMITED
 */

import { getApiUrl } from './env';
import {
  ApiError,
  ApiErrorDetails,
  defaultCodeForStatus,
  defaultMessageForStatus,
} from './errors';
import { tokenStore } from './tokenStore';

export const REQUEST_TIMEOUT_MS = 60_000;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number | boolean>;

export interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  [key: string]: unknown;
}

export interface PagedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface RequestOptions {
  query?: Record<string, QueryValue>;
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
  token?: string | null;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  idempotencyKey?: string;
  timeoutMs?: number;
}

type AuthEventType = 'auth:expired';
type AuthEventListener = () => void;

const listeners = new Map<AuthEventType, Set<AuthEventListener>>();

export const authEvents = {
  on(event: AuthEventType, listener: AuthEventListener): () => void {
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  },
  off(event: AuthEventType, listener: AuthEventListener): void {
    listeners.get(event)?.delete(listener);
  },
  emit(event: AuthEventType): void {
    const set = listeners.get(event);
    if (!set) return;
    set.forEach(cb => {
      try {
        cb();
      } catch {
        // Isolate listener errors
      }
    });
  },
};

function normalizePath(path: string): string {
  if (!path) return '/';
  return path.startsWith('/') ? path : `/${path}`;
}

function isAuthEndpoint(path: string): boolean {
  const normalized = normalizePath(path);
  return normalized === '/auth' || normalized.startsWith('/auth/');
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const base = getApiUrl();
  const full = `${base}${normalizePath(path)}`;
  if (!query) return full;

  const params: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null) {
          params.push(
            `${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`,
          );
        }
      }
    } else {
      params.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
      );
    }
  }

  return params.length > 0 ? `${full}?${params.join('&')}` : full;
}

function parseRetryAfter(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const seconds = Number(headerValue);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return seconds;
  }
  const dateMs = Date.parse(headerValue);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, Math.ceil((dateMs - Date.now()) / 1000));
  }
  return undefined;
}

function extractErrorFromPayload(
  status: number,
  payload: unknown,
  retryAfter?: number,
): ApiError {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;

    // New envelope shape: { success: false, error: { code, message, details } }
    if (obj.error && typeof obj.error === 'object') {
      const errObj = obj.error as Record<string, unknown>;
      const code =
        status === 429
          ? 'RATE_LIMITED'
          : typeof errObj.code === 'string' && errObj.code
            ? errObj.code
            : defaultCodeForStatus(status);
      const message =
        status === 429
          ? 'Too many attempts, try later'
          : typeof errObj.message === 'string' && errObj.message
            ? errObj.message
            : defaultMessageForStatus(status);
      const details = errObj.details as ApiErrorDetails;
      return new ApiError({ status, code, message, details, retryAfter });
    }

    // Legacy shape: { message, errors[] }
    const legacyMessage =
      status === 429
        ? 'Too many attempts, try later'
        : typeof obj.message === 'string' && obj.message
          ? obj.message
          : defaultMessageForStatus(status);
    const legacyDetails = (obj.errors ?? obj.details) as ApiErrorDetails;
    const legacyCode =
      status === 429
        ? 'RATE_LIMITED'
        : typeof obj.code === 'string' && obj.code
          ? obj.code
          : defaultCodeForStatus(status);

    return new ApiError({
      status,
      code: legacyCode,
      message: legacyMessage,
      details: legacyDetails,
      retryAfter,
    });
  }

  return new ApiError({
    status,
    code: defaultCodeForStatus(status),
    message: defaultMessageForStatus(status),
    retryAfter,
  });
}

let inFlightRefresh: Promise<string | null> | null = null;

/**
 * Single in-flight refresh coordinator. Concurrent 401s await the same promise.
 */
async function refreshAccessToken(): Promise<string | null> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    const refreshToken = await tokenStore.getRefreshToken();
    if (!refreshToken) {
      await tokenStore.clear();
      authEvents.emit('auth:expired');
      return null;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      let response: Response;
      try {
        response = await fetch(`${getApiUrl()}/auth/refresh`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }

      const rawText = await response.text();
      let json: Record<string, unknown> | null = null;
      try {
        json = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
      } catch {
        json = null;
      }

      if (!response.ok || !json || json.success === false) {
        await tokenStore.clear();
        authEvents.emit('auth:expired');
        return null;
      }

      const data =
        json.data && typeof json.data === 'object'
          ? (json.data as Record<string, unknown>)
          : json;

      const newAccess =
        typeof data.accessToken === 'string'
          ? data.accessToken
          : typeof data.access_token === 'string'
            ? data.access_token
            : null;

      const newRefresh =
        typeof data.refreshToken === 'string'
          ? data.refreshToken
          : typeof data.refresh_token === 'string'
            ? data.refresh_token
            : undefined;

      if (!newAccess) {
        await tokenStore.clear();
        authEvents.emit('auth:expired');
        return null;
      }

      await tokenStore.setAuthTokens({
        accessToken: newAccess,
        refreshToken: newRefresh,
      });

      return newAccess;
    } catch {
      await tokenStore.clear();
      authEvents.emit('auth:expired');
      return null;
    }
  })().finally(() => {
    inFlightRefresh = null;
  });

  return inFlightRefresh;
}

interface RawEnvelope<T> {
  data: T;
  meta?: PaginationMeta;
}

async function executeRequest<T>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
  hasRetried = false,
): Promise<RawEnvelope<T>> {
  const {
    query,
    body,
    formData,
    auth = true,
    token,
    signal,
    headers: customHeaders,
    idempotencyKey,
    timeoutMs = REQUEST_TIMEOUT_MS,
  } = options;

  const url = buildUrl(path, query);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...customHeaders,
  };

  if (idempotencyKey && !headers['Idempotency-Key']) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  if (formData) {
    // Never set Content-Type manually for FormData; fetch sets multipart boundary.
    delete headers['Content-Type'];
    delete headers['content-type'];
  } else if (body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const bearer =
      token !== undefined ? token : await tokenStore.getAccessToken();
    if (bearer) {
      headers.Authorization = `Bearer ${bearer}`;
    }
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: formData
        ? formData
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (signal?.aborted && !timedOut) {
      throw new ApiError({
        status: 0,
        code: 'ABORTED',
        message: 'Request was cancelled.',
      });
    }
    if (timedOut) {
      throw new ApiError({
        status: 0,
        code: 'NETWORK_ERROR',
        message:
          'Request timed out. The server may be waking up, please try again.',
      });
    }
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message:
        err instanceof Error && err.message
          ? `Network error: ${err.message}`
          : 'Unable to reach the server. Check your internet connection.',
    });
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }

  // Handle 401 with single in-flight refresh + one retry (not on /auth/*)
  if (
    response.status === 401 &&
    auth &&
    !hasRetried &&
    token === undefined &&
    !isAuthEndpoint(path)
  ) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      return executeRequest<T>(
        method,
        path,
        { ...options, token: refreshedToken },
        true,
      );
    }
    throw new ApiError({
      status: 401,
      code: 'UNAUTHORIZED',
      message: defaultMessageForStatus(401),
    });
  }

  const retryAfter =
    response.status === 429
      ? parseRetryAfter(response.headers?.get?.('Retry-After') ?? null)
      : undefined;

  if (response.status === 204) {
    return { data: undefined as T, meta: undefined };
  }

  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    throw extractErrorFromPayload(response.status, parsed, retryAfter);
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (obj.success === false) {
      throw extractErrorFromPayload(response.status, obj, retryAfter);
    }
    if (obj.success === true) {
      return {
        data: obj.data as T,
        meta: obj.meta as PaginationMeta | undefined,
      };
    }
    // Fallback if an endpoint returns raw JSON without success wrapper
    return {
      data: parsed as T,
      meta: obj.meta as PaginationMeta | undefined,
    };
  }

  return { data: parsed as T, meta: undefined };
}

export async function request<T = unknown>(
  method: HttpMethod,
  path: string,
  options?: RequestOptions,
): Promise<T> {
  const { data } = await executeRequest<T>(method, path, options);
  return data;
}

export function get<T = unknown>(
  path: string,
  options?: Omit<RequestOptions, 'body' | 'formData'>,
): Promise<T> {
  return request<T>('GET', path, options);
}

export function post<T = unknown>(
  path: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'body'>,
): Promise<T> {
  return request<T>('POST', path, { ...options, body });
}

export function put<T = unknown>(
  path: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'body'>,
): Promise<T> {
  return request<T>('PUT', path, { ...options, body });
}

export function patch<T = unknown>(
  path: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'body'>,
): Promise<T> {
  return request<T>('PATCH', path, { ...options, body });
}

export function del<T = unknown>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
  return request<T>('DELETE', path, options);
}

export async function getPaged<T = unknown>(
  path: string,
  options?: Omit<RequestOptions, 'body' | 'formData'>,
): Promise<PagedResult<T>> {
  const { data, meta } = await executeRequest<
    T[] | { items?: T[]; records?: T[]; rows?: T[] }
  >('GET', path, options);

  let items: T[] = [];
  if (Array.isArray(data)) {
    items = data;
  } else if (data && typeof data === 'object') {
    if (Array.isArray(data.items)) items = data.items;
    else if (Array.isArray(data.records)) items = data.records;
    else if (Array.isArray(data.rows)) items = data.rows;
  }

  return {
    items,
    meta: meta ?? {},
  };
}

export const apiClient = {
  request,
  get,
  post,
  put,
  patch,
  del,
  getPaged,
  authEvents,
};

export default apiClient;

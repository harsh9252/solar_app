/**
 * Standardized API error model and field-error mapper.
 */

export type ApiErrorDetails =
  | Record<string, unknown>
  | Array<Record<string, unknown>>
  | string
  | null
  | undefined;

export interface ApiErrorOptions {
  status: number;
  code: string;
  message: string;
  details?: ApiErrorDetails;
  retryAfter?: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiErrorDetails;
  readonly retryAfter?: number;

  constructor({
    status,
    code,
    message,
    details,
    retryAfter,
  }: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export function isApiError(err: unknown): err is ApiError {
  return err instanceof ApiError;
}

export function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 401:
      return 'Session expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'This action conflicts with the current state.';
    case 422:
      return 'Please fix the highlighted validation errors.';
    case 429:
      return 'Too many attempts, try later';
    default:
      if (status >= 500) {
        return 'Server error. Please try again in a moment.';
      }
      return 'Something went wrong. Please try again.';
  }
}

export function defaultCodeForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 422:
      return 'VALIDATION_ERROR';
    case 429:
      return 'RATE_LIMITED';
    default:
      return status >= 500 ? 'SERVER_ERROR' : 'API_ERROR';
  }
}

/**
 * Extracts a flat { field: message } map from an ApiError's details
 * (supports both new `details` object/array and legacy `errors[]` shapes).
 */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!isApiError(err) || !err.details) {
    return {};
  }

  const result: Record<string, string> = {};
  const details = err.details;

  const extractFromArray = (items: unknown[]) => {
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      const field =
        (typeof entry.field === 'string' && entry.field) ||
        (typeof entry.path === 'string' && entry.path) ||
        (typeof entry.param === 'string' && entry.param) ||
        (typeof entry.key === 'string' && entry.key);
      const msg =
        (typeof entry.message === 'string' && entry.message) ||
        (typeof entry.msg === 'string' && entry.msg);

      if (field && msg && !result[field]) {
        result[field] = msg;
      }
    }
  };

  if (Array.isArray(details)) {
    extractFromArray(details);
    return result;
  }

  if (typeof details === 'object') {
    const obj = details as Record<string, unknown>;

    if (Array.isArray(obj.errors)) {
      extractFromArray(obj.errors);
    }

    const source =
      obj.fields && typeof obj.fields === 'object' && !Array.isArray(obj.fields)
        ? (obj.fields as Record<string, unknown>)
        : obj;

    for (const [key, val] of Object.entries(source)) {
      if (key === 'errors' && Array.isArray(val)) continue;
      if (typeof val === 'string' && val.trim()) {
        result[key] = val;
      } else if (Array.isArray(val) && typeof val[0] === 'string') {
        result[key] = val[0];
      } else if (
        val &&
        typeof val === 'object' &&
        typeof (val as Record<string, unknown>).message === 'string'
      ) {
        result[key] = (val as Record<string, unknown>).message as string;
      }
    }
  }

  return result;
}

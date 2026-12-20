import {
  apiClient,
  authEvents,
  del,
  get,
  getPaged,
  post,
} from '../src/api/client';
import { ApiError, fieldErrors } from '../src/api/errors';
import { fileUrl } from '../src/api/files';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  TOKEN_KEYS,
  tokenStore,
} from '../src/api/tokenStore';
import { buildFormData } from '../src/api/upload';
import { formatINR } from '../src/utils/format';
import { IDEMPOTENCY_HEADER, newKey } from '../src/utils/idempotency';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

function createMockResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  const text =
    body === undefined || body === null
      ? ''
      : typeof body === 'string'
        ? body
        : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) => {
        const lower = name.toLowerCase();
        for (const [k, v] of Object.entries(headers)) {
          if (k.toLowerCase() === lower) return v;
        }
        return null;
      },
    },
    text: async () => text,
  } as unknown as Response;
}

describe('ZBE API Client & Networking Layer', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;

  beforeEach(() => {
    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;
    backingStore = new Map();
    resetTokenCacheForTesting();
    setSecureStorageBackend({
      getItem: async key => backingStore.get(key) ?? null,
      setItem: async (key, val) => {
        backingStore.set(key, val);
      },
      removeItem: async key => {
        backingStore.delete(key);
      },
    });
    mockFetch = jest.fn();
    (globalThis as unknown as { fetch: jest.Mock }).fetch = mockFetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    setSecureStorageBackend(null);
  });

  it('unwraps success envelope and attaches Authorization header', async () => {
    await tokenStore.setAuthTokens({
      accessToken: 'access-123',
      refreshToken: 'refresh-456',
    });

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: { id: 'req-1', title: '5kW Solar' },
        meta: { requestId: 'r1' },
      }),
    );

    const data = await get<{ id: string; title: string }>('/requirements/req-1');
    expect(data).toEqual({ id: 'req-1', title: '5kW Solar' });

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe(`${TEST_API_URL}/requirements/req-1`);
    expect(init.headers.Authorization).toBe('Bearer access-123');
    expect(init.headers.Accept).toBe('application/json');
  });

  it('unwraps paged responses via getPaged', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: [{ id: '1' }, { id: '2' }],
        meta: { page: 1, limit: 20, total: 42, totalPages: 3 },
      }),
    );

    const res = await getPaged<{ id: string }>('/projects', {
      query: { page: 1, limit: 20, status: 'ongoing' },
    });

    expect(res.items).toHaveLength(2);
    expect(res.meta.total).toBe(42);
    expect(mockFetch.mock.calls[0][0]).toBe(
      `${TEST_API_URL}/projects?page=1&limit=20&status=ongoing`,
    );
  });

  it('parses new error envelope shape and extracts fieldErrors', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(422, {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: {
            phone: 'Invalid phone number',
            capacity: ['Must be positive'],
          },
        },
      }),
    );

    let caught: unknown;
    try {
      await post('/requirements', { capacity: -1 });
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ApiError);
    const apiErr = caught as ApiError;
    expect(apiErr.status).toBe(422);
    expect(apiErr.code).toBe('VALIDATION_ERROR');
    expect(apiErr.message).toBe('Validation failed');
    expect(fieldErrors(apiErr)).toEqual({
      phone: 'Invalid phone number',
      capacity: 'Must be positive',
    });
  });

  it('parses legacy error shape { message, errors[] } and extracts fieldErrors', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(422, {
        message: 'Invalid input data',
        errors: [
          { field: 'ifsc', message: 'Invalid IFSC code' },
          { param: 'accountNumber', msg: 'Account number is required' },
        ],
      }),
    );

    let caught: unknown;
    try {
      await post('/vendor/bank-accounts', {});
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ApiError);
    const apiErr = caught as ApiError;
    expect(apiErr.status).toBe(422);
    expect(apiErr.message).toBe('Invalid input data');
    expect(fieldErrors(apiErr)).toEqual({
      ifsc: 'Invalid IFSC code',
      accountNumber: 'Account number is required',
    });
  });

  it('refreshes token on 401 and retries the original request once', async () => {
    await tokenStore.setAuthTokens({
      accessToken: 'expired-access',
      refreshToken: 'valid-refresh',
    });

    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(401, {
          success: false,
          error: { code: 'TOKEN_EXPIRED', message: 'Expired' },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            accessToken: 'fresh-access',
            refreshToken: 'rotated-refresh',
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { name: 'Chandra' },
        }),
      );

    const profile = await get<{ name: string }>('/customer/profile');
    expect(profile).toEqual({ name: 'Chandra' });
    expect(mockFetch).toHaveBeenCalledTimes(3);

    expect(mockFetch.mock.calls[1][0]).toBe(`${TEST_API_URL}/auth/refresh`);
    expect(mockFetch.mock.calls[2][1].headers.Authorization).toBe(
      'Bearer fresh-access',
    );
    expect(await tokenStore.get(TOKEN_KEYS.ACCESS)).toBe('fresh-access');
    expect(await tokenStore.get(TOKEN_KEYS.REFRESH)).toBe('rotated-refresh');
  });

  it('performs only ONE /auth/refresh when 3 concurrent requests get 401', async () => {
    await tokenStore.setAuthTokens({
      accessToken: 'old-access',
      refreshToken: 'valid-refresh',
    });

    let refreshCount = 0;
    mockFetch.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/auth/refresh')) {
        refreshCount += 1;
        return createMockResponse(200, {
          success: true,
          data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
        });
      }
      const authHeader = (init?.headers as Record<string, string>)?.Authorization;
      if (authHeader === 'Bearer old-access') {
        return createMockResponse(401, {
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Expired' },
        });
      }
      return createMockResponse(200, {
        success: true,
        data: { ok: url },
      });
    });

    const results = await Promise.all([
      get('/customer/dashboard'),
      get('/requirements'),
      get('/notifications/unread-count'),
    ]);

    expect(refreshCount).toBe(1);
    expect(results).toHaveLength(3);
  });

  it('clears tokens and emits auth:expired when refresh fails', async () => {
    await tokenStore.setAuthTokens({
      accessToken: 'old-access',
      refreshToken: 'bad-refresh',
    });

    const expiredListener = jest.fn();
    const unsub = authEvents.on('auth:expired', expiredListener);

    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(401, {
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Expired' },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(401, {
          success: false,
          error: { code: 'INVALID_REFRESH', message: 'Invalid refresh token' },
        }),
      );

    await expect(del('/requirements/123')).rejects.toMatchObject({
      status: 401,
    });

    expect(expiredListener).toHaveBeenCalledTimes(1);
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(await tokenStore.getRefreshToken()).toBeNull();
    unsub();
  });

  it('maps 429 to RATE_LIMITED with retryAfter and standard message', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(
        429,
        {
          success: false,
          error: { code: 'TOO_MANY_REQUESTS', message: 'Slow down' },
        },
        { 'Retry-After': '45' },
      ),
    );

    await expect(
      post('/auth/send-otp', { phone: '9999999999' }, { auth: false }),
    ).rejects.toMatchObject({
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Too many attempts, try later',
      retryAfter: 45,
    });
  });

  it('maps fetch rejection to NETWORK_ERROR', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network request failed'));

    await expect(get('/public/settings', { auth: false })).rejects.toMatchObject(
      {
        status: 0,
        code: 'NETWORK_ERROR',
      },
    );
  });

  it('does not set Content-Type header when sending FormData', async () => {
    const fd = buildFormData(
      { title: 'Rooftop', tags: ['solar', 'battery'] },
      {
        photos: [
          {
            uri: 'content://media/1',
            name: 'roof.jpg',
            type: 'image/jpeg',
          },
        ],
      },
    );

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: { id: 'req-9' } }),
    );

    await apiClient.request('POST', '/requirements', { formData: fd });

    const [, init] = mockFetch.mock.calls[0];
    expect(init.headers['Content-Type']).toBeUndefined();
    expect(init.headers['content-type']).toBeUndefined();
    expect(init.body).toBe(fd);
  });

  it('builds protected file URLs without embedding tokens and formats INR/keys', () => {
    expect(fileUrl('kyc', 'gst cert.pdf')).toBe(
      `${TEST_API_URL}/files/kyc/gst%20cert.pdf`,
    );
    expect(formatINR(123456)).toBe('Rs. 1,23,456');
    expect(formatINR('1248000')).toBe('Rs. 12,48,000');
    expect(IDEMPOTENCY_HEADER).toBe('Idempotency-Key');
    expect(newKey()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});

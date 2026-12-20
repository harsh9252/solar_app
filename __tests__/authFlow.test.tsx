import React from 'react';
import { Keyboard, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as authApi from '../src/api/auth';
import { authEvents } from '../src/api/client';
import { ApiError } from '../src/api/errors';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  TOKEN_KEYS,
  tokenStore,
} from '../src/api/tokenStore';
import {
  AuthProvider,
  getAuthErrorMessage,
  useAuth,
} from '../src/controllers/AuthContext';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import LoginScreen from '../src/views/screens/Common/LoginScreen';
import VerificationScreen from '../src/views/screens/Common/VerificationScreen';
import {
  resolveGuardedScreen,
  routeForAuthSession,
} from '../src/controllers/authNavigation';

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

describe('Phase R2: Authentication & Session Flow', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;

  beforeEach(() => {
    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;
    backingStore = new Map();
    resetTokenCacheForTesting();
    setSecureStorageBackend({
      getItem: async (key) => backingStore.get(key) ?? null,
      setItem: async (key, val) => {
        backingStore.set(key, val);
      },
      removeItem: async (key) => {
        backingStore.delete(key);
      },
    });
    mockFetch = jest.fn();
    (globalThis as unknown as { fetch: jest.Mock }).fetch = mockFetch;
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    setSecureStorageBackend(null);
  });

  it('calls sendOtp, verifyOtp, selectRole with loginToken, and logout clears tokens even on API failure', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: { resendInSeconds: 45 } }),
    );
    const otpRes = await authApi.sendOtp('9876543210');
    expect(otpRes.resendInSeconds).toBe(45);

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: {
          loginToken: 'login-tok-1',
          isNewUser: true,
          roles: [],
        },
      }),
    );
    const verifyRes = await authApi.verifyOtp('9876543210', '1111');
    expect(verifyRes.loginToken).toBe('login-tok-1');
    expect(verifyRes.isNewUser).toBe(true);

    await tokenStore.setLoginToken(verifyRes.loginToken);

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: {
          accessToken: 'acc-1',
          refreshToken: 'ref-1',
          user: { id: 'u1', phone: '9876543210' },
          activeRole: 'customer',
          nextStep: 'create_profile',
        },
      }),
    );
    const selectRes = await authApi.selectRole('customer');
    expect(selectRes.nextStep).toBe('create_profile');
    expect(mockFetch.mock.calls[2][1].headers.Authorization).toBe(
      'Bearer login-tok-1',
    );

    await tokenStore.setAuthTokens({
      accessToken: selectRes.accessToken,
      refreshToken: selectRes.refreshToken,
    });

    // Logout fails with 500, but tokens must still be cleared
    mockFetch.mockResolvedValueOnce(
      createMockResponse(500, {
        success: false,
        error: { code: 'SERVER_ERROR', message: 'Boom' },
      }),
    );
    await expect(authApi.logout()).rejects.toThrow();
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(await tokenStore.getRefreshToken()).toBeNull();
    expect(backingStore.size).toBe(0);
  });

  it('restores session via GET /auth/me and signs out on auth:expired', async () => {
    await tokenStore.setAuthTokens({
      accessToken: 'stored-acc',
      refreshToken: 'stored-ref',
    });

    // /public/settings then /auth/me
    mockFetch.mockImplementation(async (url: string) => {
      if (url.endsWith('/public/settings')) {
        return createMockResponse(200, {
          success: true,
          data: { otpLength: 6 },
        });
      }
      if (url.endsWith('/auth/me')) {
        return createMockResponse(200, {
          success: true,
          data: {
            user: { id: 'u1', phone: '9876543210', name: 'Ravi' },
            roles: ['customer', 'vendor'],
            activeRole: 'customer',
          },
        });
      }
      return createMockResponse(404, {});
    });

    const captured: { auth: ReturnType<typeof useAuth> | null } = { auth: null };
    function Probe() {
      captured.auth = useAuth();
      return null;
    }

    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <AuthProvider>
          <Probe />
        </AuthProvider>,
      );
    });

    expect(captured.auth?.status).toBe('signedIn');
    expect(captured.auth?.user?.name).toBe('Ravi');
    expect(captured.auth?.activeRole).toBe('customer');
    expect(captured.auth?.otpLength).toBe(6);

    // Emit auth:expired -> clears tokens and signs out
    await ReactTestRenderer.act(async () => {
      authEvents.emit('auth:expired');
    });

    expect(captured.auth?.status).toBe('signedOut');
    expect(captured.auth?.user).toBeNull();
    expect(backingStore.get(TOKEN_KEYS.ACCESS)).toBeUndefined();
  });

  it('maps auth error messages accurately', () => {
    expect(
      getAuthErrorMessage(
        new ApiError({ status: 400, code: 'BAD_REQUEST', message: 'Wrong' }),
        'otp',
      ),
    ).toBe('Invalid OTP');

    expect(
      getAuthErrorMessage(
        new ApiError({
          status: 400,
          code: 'OTP_LOCKED',
          message: 'Account locked for 15 minutes after 5 failed attempts',
        }),
        'otp',
      ),
    ).toBe('Account locked for 15 minutes after 5 failed attempts');

    expect(
      getAuthErrorMessage(
        new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Suspended' }),
      ),
    ).toBe('Your account is suspended. Contact support.');

    expect(
      getAuthErrorMessage(
        new ApiError({ status: 429, code: 'RATE_LIMITED', message: 'Slow' }),
      ),
    ).toBe('Too many attempts. Try again in a minute.');

    expect(
      getAuthErrorMessage(
        new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'Offline' }),
      ),
    ).toBe('No internet');
  });

  it('validates Indian mobile regex /^[6-9]\\d{9}$/ on LoginScreen and disables submit while loading', async () => {
    const onContinue = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LanguageProvider>
          <LoginScreen
            mobileNumber="5123456789"
            onMobileNumberChange={jest.fn()}
            onContinue={onContinue}
          />
        </LanguageProvider>,
      );
    });

    const btn = renderer.root.findByProps({ accessibilityLabel: 'Continue' });
    await ReactTestRenderer.act(async () => {
      btn.props.onPress();
    });
    expect(onContinue).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.update(
        <LanguageProvider>
          <LoginScreen
            mobileNumber="9876543210"
            onMobileNumberChange={jest.fn()}
            onContinue={onContinue}
            loading={false}
          />
        </LanguageProvider>,
      );
    });

    const btn2 = renderer.root.findByProps({ accessibilityLabel: 'Continue' });
    await ReactTestRenderer.act(async () => {
      btn2.props.onPress();
    });
    expect(onContinue).toHaveBeenCalledWith('9876543210');

    await ReactTestRenderer.act(async () => {
      renderer.update(
        <LanguageProvider>
          <LoginScreen
            mobileNumber="9876543210"
            onMobileNumberChange={jest.fn()}
            onContinue={onContinue}
            loading={true}
          />
        </LanguageProvider>,
      );
    });
    const disabledBtn = renderer.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Continue',
    });
    expect(disabledBtn.props.disabled).toBe(true);
    expect(disabledBtn.props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('renders VerificationScreen with empty OTP inputs, sms-otp autofill, dynamic otpLength, and resend countdown', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LanguageProvider>
          <VerificationScreen
            phoneNumber="9876543210"
            otpLength={6}
            resendInSeconds={30}
          />
        </LanguageProvider>,
      );
    });

    const inputs = renderer.root.findAllByType(TextInput);
    expect(inputs).toHaveLength(6);
    expect(inputs.every((i) => i.props.value === '')).toBe(true);
    expect(inputs[0].props.textContentType).toBe('oneTimeCode');
    expect(inputs[0].props.autoComplete).toBe('sms-otp');

    const resendBtn = renderer.root.findByProps({
      accessibilityLabel: 'Resend OTP',
    });
    expect(resendBtn.props.disabled).toBe(true);
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('guards navigation by auth state and activeRole and routes by nextStep', () => {
    expect(resolveGuardedScreen('dashboard', 'signedOut', null)).toBe('login');
    expect(resolveGuardedScreen('vendorDashboard', 'signedOut', null)).toBe(
      'login',
    );
    expect(resolveGuardedScreen('login', 'signedOut', null)).toBe('login');

    expect(resolveGuardedScreen('vendorDashboard', 'signedIn', 'customer')).toBe(
      'dashboard',
    );
    expect(resolveGuardedScreen('dashboard', 'signedIn', 'vendor')).toBe(
      'vendorDashboard',
    );

    expect(routeForAuthSession('customer', 'create_profile')).toBe('profile');
    expect(routeForAuthSession('vendor', 'create_profile')).toBe('role');
    expect(routeForAuthSession('vendor', 'vendor_onboarding')).toBe('role');
    expect(routeForAuthSession('customer', 'dashboard')).toBe('dashboard');
    expect(routeForAuthSession('vendor', 'dashboard')).toBe('vendorDashboard');
  });
});

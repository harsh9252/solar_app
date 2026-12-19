import React from 'react';
import { Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as customerApi from '../src/api/customer';
import { ApiError } from '../src/api/errors';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  TOKEN_KEYS,
  tokenStore,
} from '../src/api/tokenStore';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import CreateProfileScreen from '../src/views/screens/Customer/CreateProfileScreen';
import { resolveGuardedScreen } from '../App';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

jest.setTimeout(15000);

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

describe('Phase R4: Customer Profile, Addresses & Account', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;

  beforeEach(async () => {
    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;
    backingStore = new Map();
    resetTokenCacheForTesting();
    customerApi.clearCustomerCache();
    setSecureStorageBackend({
      getItem: async (k: string) => backingStore.get(k) ?? null,
      setItem: async (k: string, v: string) => {
        backingStore.set(k, v);
      },
      removeItem: async (k: string) => {
        backingStore.delete(k);
      },
    });
    await tokenStore.setAuthTokens({
      accessToken: 'cust-access-token',
      refreshToken: 'cust-refresh-token',
    });
    mockFetch = jest.fn();
    (globalThis as Record<string, unknown>).fetch = mockFetch;
  });

  afterEach(() => {
    customerApi.clearCustomerCache();
    jest.restoreAllMocks();
  });

  it('caches GET /customer/profile and deduplicates concurrent calls', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: { fullName: 'Aarav Sharma', email: 'aarav@example.com' },
      }),
    );

    const [p1, p2] = await Promise.all([
      customerApi.getProfile(),
      customerApi.getProfile(),
    ]);
    const p3 = await customerApi.getProfile();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(p1.fullName).toBe('Aarav Sharma');
    expect(p2.fullName).toBe('Aarav Sharma');
    expect(p3.fullName).toBe('Aarav Sharma');
  });

  it('enforces 2MB max size and image-only validation on avatar upload', async () => {
    await expect(
      customerApi.uploadAvatar({
        uri: 'file:///large.jpg',
        name: 'large.jpg',
        type: 'image/jpeg',
        size: 2.5 * 1024 * 1024,
      }),
    ).rejects.toThrow(ApiError);

    await expect(
      customerApi.uploadAvatar({
        uri: 'file:///doc.pdf',
        name: 'doc.pdf',
        type: 'application/pdf',
        size: 100_000,
      }),
    ).rejects.toThrow(ApiError);

    expect(mockFetch).not.toHaveBeenCalled();

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: { avatarUrl: 'https://zbe-api.onrender.com/api/v1/files/avatars/a1.jpg' },
      }),
    );

    const res = await customerApi.uploadAvatar({
      uri: 'file:///avatar.jpg',
      name: 'avatar.jpg',
      type: 'image/jpeg',
      size: 500_000,
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0][0]).toBe(
      `${TEST_API_URL}/customer/profile/avatar`,
    );
    expect(res.avatarUrl).toContain('/files/avatars/a1.jpg');
  });

  it('supports addresses CRUD, phone/email change, notification prefs, language, and account deletion', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(201, {
          success: true,
          data: { id: 'addr-1', label: 'Home', isDefault: true },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [{ id: 'addr-1', label: 'Home', isDefault: true }],
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { id: 'addr-1', label: 'Office', isDefault: true },
        }),
      )
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: null }))
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { message: 'OTP sent' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { phone: '+919999999999' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { message: 'Updated' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { in_app: true, email: false, sms: true },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { in_app: true, email: true, sms: true },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { language: 'Hindi' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(409, {
          success: false,
          error: {
            code: 'CONFLICT',
            message: 'Cannot delete account with active projects',
          },
        }),
      );

    const created = await customerApi.createAddress({
      label: 'Home',
      addressLine: '12 MG Road',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
      isDefault: true,
    });
    expect(created.id).toBe('addr-1');

    const list = await customerApi.getAddresses();
    expect(list).toHaveLength(1);

    const updated = await customerApi.updateAddress('addr-1', { label: 'Office' });
    expect(updated.label).toBe('Office');

    await customerApi.deleteAddress('addr-1');

    await customerApi.requestPhoneChange('9999999999');
    await customerApi.confirmPhoneChange('1234', '9999999999');
    await customerApi.requestEmailChange('new@example.com');

    const prefs = await customerApi.getNotificationPreferences();
    expect(prefs.sms).toBe(true);
    const updatedPrefs = await customerApi.updateNotificationPreferences({
      email: true,
    });
    expect(updatedPrefs.email).toBe(true);

    const langRes = await customerApi.updateLanguage('Hindi');
    expect(langRes.language).toBe('Hindi');

    await expect(customerApi.deleteAccount('DELETE')).rejects.toThrow(
      'Cannot delete account with active projects',
    );
  });

  it('shows inline GST error in CreateProfileScreen when GSTIN is invalid', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LanguageProvider>
          <CreateProfileScreen phoneNumber="+919876543210" />
        </LanguageProvider>,
      );
    });

    const companyRadio = renderer!.root.findByProps({
      accessibilityLabel: 'Company profile',
    });
    await ReactTestRenderer.act(async () => {
      companyRadio.props.onPress();
    });

    const gstInput = renderer!.root
      .findAllByType(TextInput)
      .find(el => el.props.accessibilityLabel === 'GST Number');
    expect(gstInput).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      gstInput!.props.onChangeText('ABC');
    });

    const continueBtn = renderer!.root.findByProps({
      accessibilityLabel: 'Continue',
    });
    await ReactTestRenderer.act(async () => {
      continueBtn.props.onPress();
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(texts.some(t => t.toLowerCase().includes('gst'))).toBe(true);
    expect(mockFetch).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer!.unmount();
    });
  });

  it('submits individual profile to PUT /customer/profile/type and PUT /customer/profile', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { accountType: 'individual' },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { accountType: 'individual', fullName: 'Riya Patel' },
        }),
      );

    const onContinue = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LanguageProvider>
          <CreateProfileScreen
            phoneNumber="+919876543210"
            onContinue={onContinue}
          />
        </LanguageProvider>,
      );
    });

    const nameInput = renderer!.root
      .findAllByType(TextInput)
      .find(el => el.props.accessibilityLabel === 'Full Name');
    const emailInput = renderer!.root
      .findAllByType(TextInput)
      .find(el => el.props.accessibilityLabel === 'Email Address');

    await ReactTestRenderer.act(async () => {
      nameInput!.props.onChangeText('Riya Patel');
      emailInput!.props.onChangeText('riya@example.com');
    });

    const continueBtn = renderer!.root.findByProps({
      accessibilityLabel: 'Continue',
    });
    await ReactTestRenderer.act(async () => {
      await continueBtn.props.onPress();
    });

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch.mock.calls[0][0]).toBe(
      `${TEST_API_URL}/customer/profile/type`,
    );
    expect(mockFetch.mock.calls[1][0]).toBe(
      `${TEST_API_URL}/customer/profile`,
    );
    expect(onContinue).toHaveBeenCalledWith({
      profileType: 'individual',
      fullName: 'Riya Patel',
      email: 'riya@example.com',
      phone: '+91-9876543210',
    });

    await ReactTestRenderer.act(async () => {
      renderer!.unmount();
    });
  });

  it('blocks vendor role from accessing customer profile screens', () => {
    expect(resolveGuardedScreen('customerProfile', 'signedIn', 'vendor')).toBe(
      'vendorDashboard',
    );
    expect(resolveGuardedScreen('profile', 'signedIn', 'vendor')).toBe(
      'vendorDashboard',
    );
  });
});

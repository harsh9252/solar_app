import React from 'react';
import { Keyboard, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as vendorApi from '../src/api/vendor';
import { ApiError } from '../src/api/errors';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { useVendorStatus } from '../src/hooks/useVendorStatus';
import BankAccountScreen from '../src/views/screens/Vendor/BankAccountScreen';
import VendorBankAccountDetailsScreen from '../src/views/screens/Vendor/VendorBankAccountDetailsScreen';
import VendorKycDocumentsScreen from '../src/views/screens/Vendor/VendorKycDocumentsScreen';
import VendorLanguageScreen from '../src/views/screens/Vendor/VendorLanguageScreen';
import NewJobsScreen from '../src/views/screens/Vendor/My OpportunitiesVendor/NewJobs';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

jest.mock('@react-native-documents/picker', () => ({
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
  isErrorWithCode: jest.fn(() => false),
  pick: jest.fn(async () => []),
  types: { images: 'image/*', pdf: 'application/pdf' },
}));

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

describe('Phase R5: Vendor Onboarding, KYC, Bank, Service Areas & Profile', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;

  beforeEach(async () => {
    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;
    backingStore = new Map();
    resetTokenCacheForTesting();
    vendorApi.clearVendorCache();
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
      accessToken: 'vendor-access-token',
      refreshToken: 'vendor-refresh-token',
    });
    mockFetch = jest.fn();
    (globalThis as Record<string, unknown>).fetch = mockFetch;
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  });

  afterEach(() => {
    vendorApi.clearVendorCache();
    jest.restoreAllMocks();
    setSecureStorageBackend(null);
  });

  it('covers all Phase R5 vendor onboarding, bank, KYC, profile, service areas, brands, and language endpoints', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { businessType: 'epc' },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            companyName: 'Solarex EPC',
            gstNumber: '29ABCDE1234F1Z5',
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'ba-1',
            last4: '5678',
            holderName: 'Solarex EPC',
            ifscCode: 'HDFC0001354',
            bankName: 'HDFC',
            isPrimary: true,
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'doc-gst',
            type: 'gst',
            name: 'gst.pdf',
            status: 'draft',
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'doc-pan',
            type: 'pan',
            name: 'pan.pdf',
            status: 'draft',
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            kycStatus: 'submitted',
            documents: [
              { id: 'doc-gst', type: 'gst', name: 'gst.pdf', status: 'submitted' },
              { id: 'doc-pan', type: 'pan', name: 'pan.pdf', status: 'submitted' },
            ],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            states: ['Maharashtra'],
            cities: [{ state: 'Maharashtra', city: 'Pune' }],
            radiusKm: 50,
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            states: ['Maharashtra', 'Gujarat'],
            cities: [{ state: 'Maharashtra', city: 'Pune' }],
            radiusKm: 75,
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            panels: ['Waaree'],
            inverters: ['Sungrow'],
            cables: ['Polycab'],
            batteries: ['Exide'],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            panels: ['Waaree', 'Adani'],
            inverters: ['Sungrow'],
            cables: ['Polycab'],
            batteries: ['Exide'],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { language: 'Hindi' },
        }),
      );

    const bt = await vendorApi.setBusinessType('epc');
    expect(bt.businessType).toBe('epc');

    const comp = await vendorApi.updateCompany({
      companyName: 'Solarex EPC',
      gstNumber: '29ABCDE1234F1Z5',
      address: '12 Solar Road, Pune',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
      contactEmail: 'ops@solarex.in',
    });
    expect(comp.companyName).toBe('Solarex EPC');

    const bank = await vendorApi.updateOnboardingBank({
      accountNumber: '123456785678',
      accountHolderName: 'Solarex EPC',
      ifscCode: 'HDFC0001354',
      bankName: 'HDFC',
    });
    expect(bank.last4).toBe('5678');
    expect(bank.maskedAccountNumber).not.toContain('123456785678');

    const gstDoc = await vendorApi.uploadKycDocument('gst', {
      uri: 'file:///gst.pdf',
      name: 'gst.pdf',
      type: 'application/pdf',
      size: 120_000,
    });
    expect(gstDoc.type).toBe('gst');

    const panDoc = await vendorApi.uploadKycDocument('pan', {
      uri: 'file:///pan.pdf',
      name: 'pan.pdf',
      type: 'application/pdf',
      size: 100_000,
    });
    expect(panDoc.type).toBe('pan');

    const submitted = await vendorApi.submitKyc();
    expect(submitted.kycStatus).toBe('submitted');

    const sa = await vendorApi.getServiceAreas();
    expect(sa.states).toEqual(['Maharashtra']);
    const saUpdated = await vendorApi.updateServiceAreas({
      states: ['Maharashtra', 'Gujarat'],
      cities: [{ state: 'Maharashtra', city: 'Pune' }],
      radiusKm: 75,
    });
    expect(saUpdated.radiusKm).toBe(75);

    const brands = await vendorApi.getBrands();
    expect(brands.panels).toEqual(['Waaree']);
    const updatedBrands = await vendorApi.updateBrands({
      panels: ['Waaree', 'Adani'],
    });
    expect(updatedBrands.panels).toContain('Adani');

    const lang = await vendorApi.updateVendorLanguage('Hindi');
    expect(lang.language).toBe('Hindi');
  });

  it('resumes onboarding from the first incomplete step via GET /vendor/status', () => {
    expect(
      vendorApi.resolveVendorOnboardingStep(
        vendorApi.normalizeVendorStatus({
          kycStatus: 'draft',
          hasBusinessType: false,
        }),
      ),
    ).toBe('role');

    expect(
      vendorApi.resolveVendorOnboardingStep(
        vendorApi.normalizeVendorStatus({
          kycStatus: 'draft',
          businessType: 'dealer',
          hasCompanyDetails: false,
        }),
      ),
    ).toBe('companyBusinessDetails');

    expect(
      vendorApi.resolveVendorOnboardingStep(
        vendorApi.normalizeVendorStatus({
          kycStatus: 'draft',
          businessType: 'dealer',
          companyName: 'Solarex',
          documents: [],
        }),
      ),
    ).toBe('business');

    expect(
      vendorApi.resolveVendorOnboardingStep(
        vendorApi.normalizeVendorStatus({
          kycStatus: 'draft',
          businessType: 'dealer',
          companyName: 'Solarex',
          documents: [
            { id: '1', type: 'gst', name: 'g.pdf', status: 'draft' },
            { id: '2', type: 'pan', name: 'p.pdf', status: 'draft' },
          ],
          hasBankDetails: false,
        }),
      ),
    ).toBe('bankAccount');

    expect(
      vendorApi.resolveVendorOnboardingStep(
        vendorApi.normalizeVendorStatus({
          kycStatus: 'submitted',
        }),
      ),
    ).toBe('vendorDashboard');
  });

  it('rejects invalid IFSC XXXX inline in BankAccountScreen, VendorBankAccountDetailsScreen, and API', async () => {
    await expect(
      vendorApi.addBankAccount({
        accountNumber: '1234567890',
        accountHolderName: 'Ashok Singh',
        ifscCode: 'XXXX',
        bankName: 'HDFC',
      }),
    ).rejects.toThrow(ApiError);
    expect(mockFetch).not.toHaveBeenCalled();

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<BankAccountScreen />);
    });

    const byLabel = (label: string) =>
      renderer.root
        .findAllByType(TextInput)
        .find(el => el.props.accessibilityLabel === label)!;

    await ReactTestRenderer.act(async () => {
      byLabel('Bank Account Number').props.onChangeText('123456789012');
      byLabel('Bank Account Holder Name').props.onChangeText('Ashok Singh');
      byLabel('IFSC Code').props.onChangeText('XXXX');
      byLabel('Bank Name').props.onChangeText('HDFC');
    });

    const continueBtn = renderer.root.findByProps({
      accessibilityLabel: 'Continue',
    });
    await ReactTestRenderer.act(async () => {
      await continueBtn.props.onPress();
    });

    const texts = renderer.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(texts.some(t => t.toLowerCase().includes('ifsc'))).toBe(true);
    expect(mockFetch).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    let detailsRenderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      detailsRenderer = ReactTestRenderer.create(
        <VendorBankAccountDetailsScreen mode="add" />,
      );
    });
    const ifscInput = detailsRenderer.root
      .findAllByType(TextInput)
      .find(el => el.props.accessibilityLabel === 'IFSC Code')!;
    await ReactTestRenderer.act(async () => {
      ifscInput.props.onChangeText('XXXX');
    });
    await ReactTestRenderer.act(async () => {
      ifscInput.props.onBlur?.();
    });
    const detailTexts = detailsRenderer.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(detailTexts.some(t => t.toLowerCase().includes('ifsc'))).toBe(true);
    await ReactTestRenderer.act(async () => {
      detailsRenderer.unmount();
    });
  });

  it('shows 422 missing GST document error on the GST section and renders rejected reason + resubmit', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            kycStatus: 'rejected',
            rejectionReason: 'Blurry GST scan',
            documents: [
              {
                id: 'doc-gst',
                type: 'gst',
                name: 'gst_old.pdf',
                status: 'rejected',
                rejectionReason: 'GST number unreadable',
              },
              {
                id: 'doc-pan',
                type: 'pan',
                name: 'pan.pdf',
                status: 'approved',
              },
            ],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(422, {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'GST document required',
            details: { gst: 'GST document required' },
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { kycStatus: 'submitted' },
        }),
      );

    const onSave = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <VendorKycDocumentsScreen onSave={onSave} />,
      );
    });

    const textsAfterLoad = renderer.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(textsAfterLoad.some(t => t.includes('Blurry GST scan'))).toBe(true);
    expect(textsAfterLoad.some(t => t.includes('GST number unreadable'))).toBe(
      true,
    );

    const saveBtn = renderer.root.findByProps({
      accessibilityLabel: 'Save changes',
    });
    await ReactTestRenderer.act(async () => {
      await saveBtn.props.onPress();
    });

    const textsAfter422 = renderer.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(textsAfter422).toContain('GST document required');
    expect(onSave).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      await saveBtn.props.onPress();
    });
    expect(onSave).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('masks bank accounts and never stores full account number in getBankAccounts or getVendorProfile', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'ba-1',
              last4: '4321',
              holderName: 'Ashok Singh',
              ifscCode: 'HDFC0001354',
              bankName: 'HDFC',
              isPrimary: true,
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'v-1',
            companyName: 'Solarex',
            bankLast4: '4321',
          },
        }),
      );

    const accounts = await vendorApi.getBankAccounts();
    expect(accounts[0].last4).toBe('4321');
    expect(accounts[0].maskedAccountNumber).toContain('4321');

    const profile = await vendorApi.getVendorProfile();
    expect(profile.companyName).toBe('Solarex');
    expect((profile as Record<string, unknown>).accountNumber).toBeUndefined();
  });

  it('locks opportunities for pending/403-suspended vendor without crashing', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: { kycStatus: 'submitted' },
      }),
    );

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<NewJobsScreen />);
    });

    const pendingTexts = renderer.root
      .findAllByType(Text)
      .map(t => String(t.props.children));
    expect(pendingTexts).toContain('Verification pending');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    // Now simulate 403 suspended response on GET /vendor/status
    vendorApi.clearVendorCache();
    mockFetch.mockResolvedValueOnce(
      createMockResponse(403, {
        success: false,
        error: { code: 'FORBIDDEN', message: 'Vendor account suspended' },
      }),
    );

    let hookVal: ReturnType<typeof useVendorStatus> | null = null;
    function Probe() {
      hookVal = useVendorStatus();
      return null;
    }

    let probeRenderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      probeRenderer = ReactTestRenderer.create(<Probe />);
    });

    expect(hookVal!.isSuspended).toBe(true);
    expect(hookVal!.canBid).toBe(false);
    expect(hookVal!.canAccessOpportunities).toBe(false);

    await ReactTestRenderer.act(async () => {
      probeRenderer.unmount();
    });
  });

  it('persists vendor language via PUT /vendor/language in VendorLanguageScreen', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: { language: 'Hindi' } }),
    );
    const onContinue = jest.fn();
    const onBack = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LanguageProvider>
          <VendorLanguageScreen onContinue={onContinue} onBack={onBack} />
        </LanguageProvider>,
      );
    });

    const hindiRow = renderer.root.findByProps({
      accessibilityLabel: 'Hindi, हिन्दी',
    });
    await ReactTestRenderer.act(async () => {
      hindiRow.props.onPress();
    });

    const continueBtn = renderer.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'आगे बढ़ें (Hindi)',
    });
    await ReactTestRenderer.act(async () => {
      await continueBtn.props.onPress();
    });

    expect(mockFetch).toHaveBeenCalledWith(
      `${TEST_API_URL}/vendor/language`,
      expect.objectContaining({ method: 'PUT' }),
    );
    expect(onContinue).toHaveBeenCalledWith('Hindi');
    expect(onBack).toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});

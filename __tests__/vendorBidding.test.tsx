import React from 'react';
import { Keyboard, Pressable, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  createBid,
  getBidStatusChip,
  getMyBids,
  getOpportunities,
  getOpportunityDetail,
  getSavedOpportunities,
  mapBid422Errors,
  replyToInfoRequest,
  reportOpportunity,
  saveOpportunity,
  unsaveOpportunity,
  updateBid,
  withdrawBid,
} from '../src/api/bids';
import { ApiError } from '../src/api/errors';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { clearVendorCache } from '../src/api/vendor';
import NewJobsScreen from '../src/views/screens/Vendor/My OpportunitiesVendor/NewJobs';
import ReviewOpportunityScreen from '../src/views/screens/Vendor/My OpportunitiesVendor/ReviewOpportunity';
import SubmitBidScreen from '../src/views/screens/Vendor/My OpportunitiesVendor/SubmitBidScreen';
import ReportProjectScreen from '../src/views/screens/Vendor/My OpportunitiesVendor/ReportProjectScreen';
import VendorSavedBidsScreen from '../src/views/screens/Vendor/VendorSavedBidsScreen';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

jest.mock('@react-native-documents/picker', () => ({
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
  isErrorWithCode: jest.fn(() => false),
  pick: jest.fn(async () => [
    {
      uri: 'file:///tmp/quote.pdf',
      name: 'quote.pdf',
      type: 'application/pdf',
      size: 1024 * 500,
    },
  ]),
  types: { images: 'image/*', pdf: 'application/pdf' },
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ReactModule.Fragment,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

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

const flush = () =>
  ReactTestRenderer.act(async () => {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 0));
  });

function allText(tree: ReactTestRenderer.ReactTestRenderer): string {
  return tree.root
    .findAllByType(Text)
    .map(n => {
      const c = n.props.children;
      return Array.isArray(c) ? c.join('') : String(c ?? '');
    })
    .join(' | ');
}

describe('Phase R7: Vendor Opportunities & Bidding', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;
  const mountedTrees: ReactTestRenderer.ReactTestRenderer[] = [];

  const trackTree = (t: ReactTestRenderer.ReactTestRenderer) => {
    mountedTrees.push(t);
    return t;
  };

  beforeEach(async () => {
    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;
    backingStore = new Map();
    resetTokenCacheForTesting();
    clearVendorCache();
    setSecureStorageBackend({
      getItem: async k => backingStore.get(k) ?? null,
      setItem: async (k, v) => {
        backingStore.set(k, v);
      },
      removeItem: async k => {
        backingStore.delete(k);
      },
    });
    await tokenStore.setAuthTokens({
      accessToken: 'vendor-r7-token',
      refreshToken: 'vendor-r7-refresh',
    });
    mockFetch = jest.fn();
    (globalThis as Record<string, unknown>).fetch = mockFetch;
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  });

  afterEach(async () => {
    while (mountedTrees.length > 0) {
      const t = mountedTrees.pop();
      if (t) {
        await ReactTestRenderer.act(async () => {
          t.unmount();
        });
      }
    }
    clearVendorCache();
    jest.restoreAllMocks();
    setSecureStorageBackend(null);
  });

  it('covers API service functions: opportunities, detail (never bills/phone), save/unsave, saved list, report, create/edit/withdraw bid, mine, and info-request reply', async () => {
    const futureDeadline = new Date(Date.now() + 86_400_000).toISOString();

    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'req-1',
              code: 'ZBE-00101',
              title: '5kW Rooftop Solar',
              propertyType: 'residential',
              solutionTypes: ['rooftop-solar'],
              capacityKw: 5,
              city: 'Chandigarh',
              state: 'Chandigarh',
              bidsCount: 3,
              saved: false,
              biddingDeadline: futureDeadline,
            },
          ],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'req-1',
            title: '5kW Rooftop Solar',
            city: 'Chandigarh',
            state: 'Chandigarh',
            customerPhone: '9999988888', // Should never leak into normalized detail
            files: [
              { id: 'p-1', name: 'roof.jpg', category: 'photo', url: '/files/requirements/roof.jpg' },
              { id: 'b-1', name: 'bill.pdf', category: 'electricity_bill', url: '/files/requirements/bill.pdf' },
            ],
            biddingDeadline: futureDeadline,
          },
        }),
      )
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: { saved: true } }))
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'req-1',
              title: '5kW Rooftop Solar',
              city: 'Chandigarh',
              state: 'Chandigarh',
            },
          ],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: { saved: false } }))
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { reported: true } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(201, {
          success: true,
          data: {
            id: 'bid-10',
            requirementId: 'req-1',
            status: 'pending_verification',
            totalPrice: 270000,
            panelBrand: 'Adani 545W',
            inverterBrand: 'Growatt',
            cableBrand: 'Polycab',
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'bid-10',
            requirementId: 'req-1',
            status: 'pending_verification',
            totalPrice: 265000,
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'bid-10',
              requirementId: 'req-1',
              status: 'won',
              projectCode: 'ZBE-00555',
              totalPrice: 265000,
            },
          ],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { id: 'ir-1', reply: 'Tier-1 mono PERC included', status: 'replied' },
        }),
      )
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: {} }));

    const opps = await getOpportunities({ city: 'Chandigarh', type: 'residential', capacity: 5 });
    expect(opps.items).toHaveLength(1);
    expect(mockFetch.mock.calls[0][0]).toContain('/bids/opportunities');
    expect(mockFetch.mock.calls[0][0]).toContain('city=Chandigarh');
    expect(mockFetch.mock.calls[0][0]).toContain('type=residential');
    expect(mockFetch.mock.calls[0][0]).toContain('capacity=5');

    const detail = await getOpportunityDetail('req-1');
    expect(detail.files.map(f => f.name)).toEqual(['roof.jpg']); // electricity_bill filtered out
    expect((detail as unknown as Record<string, unknown>).customerPhone).toBeUndefined();

    await saveOpportunity('req-1');
    const saved = await getSavedOpportunities();
    expect(saved.items).toHaveLength(1);
    expect(mockFetch.mock.calls[3][0]).toContain('/vendor/saved-opportunities');
    await unsaveOpportunity('req-1');
    await reportOpportunity('req-1', { reason: 'Duplicate Listing', description: 'Already listed' });

    const created = await createBid({
      requirementId: 'req-1',
      totalPrice: 270000,
      paymentTerms: '50% advance',
      warranty: { panel: '25 yrs', inverter: '10 yrs', workmanship: '5 yrs' },
      installTimelineDays: 21,
      panelBrand: 'Adani 545W',
      inverterBrand: 'Growatt',
      cableBrand: 'Polycab',
      specs: 'Mono PERC',
      financingAssist: true,
      items: ['Adani 545W', 'Growatt', 'Polycab'],
      documents: [{ uri: 'file:///tmp/quote.pdf', name: 'quote.pdf', type: 'application/pdf', size: 1000 }],
      biddingDeadline: futureDeadline,
    });
    expect(created.id).toBe('bid-10');

    const updated = await updateBid('bid-10', { totalPrice: 265000, biddingDeadline: futureDeadline });
    expect(updated.status).toBe('pending_verification');

    const mine = await getMyBids();
    expect(mine.items[0].projectCode).toBe('ZBE-00555');

    const reply = await replyToInfoRequest('ir-1', 'Tier-1 mono PERC included');
    expect(reply.status).toBe('replied');

    await withdrawBid('bid-10');
    expect(mockFetch.mock.calls[10][0]).toContain('/bids/bid-10');
    expect(mockFetch.mock.calls[10][1].method).toBe('DELETE');
  });

  it('blocks createBid/updateBid client-side when deadline has passed and maps 422 inverterBrand error', async () => {
    const expiredDeadline = new Date(Date.now() - 60_000).toISOString();
    await expect(
      createBid({
        requirementId: 'req-expired',
        totalPrice: 100000,
        paymentTerms: '50/50',
        warranty: { panel: '25y' },
        installTimelineDays: 14,
        specs: 'Specs',
        financingAssist: false,
        items: ['Panel'],
        biddingDeadline: expiredDeadline,
      }),
    ).rejects.toThrow(/deadline/i);

    await expect(
      updateBid('bid-1', { totalPrice: 100000, biddingDeadline: expiredDeadline }),
    ).rejects.toThrow(/deadline/i);

    const mapped = mapBid422Errors(
      new ApiError({
        status: 422,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: { inverterBrand: 'Inverter brand is required' },
      }),
    );
    expect(mapped.inverterType).toBe('Inverter brand is required');
    expect(getBidStatusChip('rejected').label).toBe('REJECTED');
  });

  it('shows locked state for pending (unapproved) vendor on NewJobsScreen', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: { kycStatus: 'submitted', hasBusinessType: true, hasCompanyDetails: true },
      }),
    );

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(ReactTestRenderer.create(<NewJobsScreen />));
    });
    await flush();

    const text = allText(tree);
    expect(text).toContain('Verification pending');
    // Should NOT call /bids/opportunities while unapproved
    expect(mockFetch.mock.calls.some(c => String(c[0]).includes('/bids/opportunities'))).toBe(false);
  });

  it('renders opportunities for eligible approved vendor and empty feed when API returns empty (e.g. different city)', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'req-chandigarh',
              title: '5kW Chandigarh Solar',
              propertyType: 'residential',
              solutionTypes: ['rooftop-solar'],
              capacityKw: 5,
              city: 'Chandigarh',
              state: 'Chandigarh',
              bidsCount: 2,
              saved: true,
            },
          ],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, hasNext: false },
        }),
      );

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(ReactTestRenderer.create(<NewJobsScreen />));
    });
    await flush();

    expect(allText(tree)).toContain('5kW Chandigarh Solar');

    // Switch to another city returning empty feed
    clearVendorCache();
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, hasNext: false },
        }),
      );

    let emptyTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      emptyTree = trackTree(ReactTestRenderer.create(<NewJobsScreen />));
    });
    await flush();

    expect(allText(emptyTree)).toContain('No Opportunities Found');
  });

  it('validates mandatory brands on SubmitBidScreen, handles 409 duplicate bid by switching to Edit Bid, and blocks expired deadline', async () => {
    const futureDeadline = new Date(Date.now() + 86_400_000).toISOString();
    mockFetch
      // useVendorStatus
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      // getBrands
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            panels: ['Adani 545W'],
            inverters: [], // leave inverter empty to test missing inverterBrand
            cables: ['Polycab'],
            batteries: ['Luminous'],
          },
        }),
      );

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(ReactTestRenderer.create(
        <SubmitBidScreen
          opportunity={{
            id: 'req-1',
            requirementId: 'req-1',
            title: '5kW Solar',
            requiresBattery: false,
            biddingDeadline: futureDeadline,
          }}
        />,
      ));
    });
    await flush();

    const submitBtn = tree.root.findByProps({ accessibilityLabel: 'Submit Bid' });
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
    });
    await flush();

    expect(allText(tree)).toContain('Please select inverter brand');

    // Now test 409 duplicate bid when submitting complete form
    clearVendorCache();
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            panels: ['Adani 545W'],
            inverters: ['Growatt'],
            cables: ['Polycab'],
            batteries: ['Luminous'],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(409, {
          success: false,
          error: {
            code: 'CONFLICT',
            message: 'You have already bid on this requirement',
            details: { bidId: 'bid-existing-9' },
          },
        }),
      );

    let conflictTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      conflictTree = trackTree(ReactTestRenderer.create(
        <SubmitBidScreen
          opportunity={{
            id: 'req-1',
            requirementId: 'req-1',
            title: '5kW Solar',
            requiresBattery: true,
            biddingDeadline: futureDeadline,
          }}
        />,
      ));
    });
    await flush();

    // Fill warranty, weeks, upload doc, price, paymentTerms, specs
    const inputs = conflictTree.root.findAllByType(TextInput);
    await ReactTestRenderer.act(async () => {
      inputs[0].props.onChangeText('25'); // warranty
      inputs[1].props.onChangeText('3'); // weeks
      inputs[2].props.onChangeText('270000'); // price
      inputs[4].props.onChangeText('50% advance'); // paymentTerms
      inputs[5].props.onChangeText('Mono PERC specs'); // specs
    });

    const uploadBtn = conflictTree.root.findByProps({ accessibilityLabel: 'Upload Document' });
    await ReactTestRenderer.act(async () => {
      await uploadBtn.props.onPress();
    });
    await flush();

    const submitBtn2 = conflictTree.root.findByProps({ accessibilityLabel: 'Submit Bid' });
    await ReactTestRenderer.act(async () => {
      await submitBtn2.props.onPress();
    });
    await flush();

    const afterConflictText = allText(conflictTree);
    expect(afterConflictText).toContain('already bid');
    expect(afterConflictText).toContain('Edit Bid');

    // Expired deadline disables Submit Bid
    clearVendorCache();
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { panels: [], inverters: [], cables: [], batteries: [] } }),
      );

    const expiredDeadline = new Date(Date.now() - 60_000).toISOString();
    let expiredTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      expiredTree = trackTree(ReactTestRenderer.create(
        <SubmitBidScreen
          opportunity={{
            id: 'req-exp',
            requirementId: 'req-exp',
            biddingDeadline: expiredDeadline,
          }}
        />,
      ));
    });
    await flush();

    const expiredBtn = expiredTree.root.findByProps({ accessibilityLabel: 'Submit Bid' });
    expect(expiredBtn.props.disabled).toBe(true);
    expect(allText(expiredTree)).toContain('Bidding deadline passed');
  });

  it('persists saved opportunities on VendorSavedBidsScreen, supports info-request reply and won project navigation on ReviewOpportunityScreen, and submits report', async () => {
    const futureDeadline = new Date(Date.now() + 86_400_000).toISOString();
    mockFetch
      // SavedBidsScreen: vendorStatus + getSavedOpportunities
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'req-saved-1',
              title: 'Saved 8kW Solar',
              propertyType: 'residential',
              solutionTypes: ['rooftop-solar'],
              capacityKw: 8,
              city: 'Mohali',
              state: 'Punjab',
              bidsCount: 5,
              biddingDeadline: futureDeadline,
            },
          ],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      );

    let savedTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      savedTree = trackTree(ReactTestRenderer.create(<VendorSavedBidsScreen />));
    });
    await flush();

    expect(allText(savedTree)).toContain('Saved 8kW Solar');

    // ReviewOpportunityScreen: info-request reply + won bid opens project
    clearVendorCache();
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { kycStatus: 'approved' } }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'req-won-1',
            title: 'Won 10kW Solar',
            city: 'Chandigarh',
            state: 'Chandigarh',
            biddingDeadline: futureDeadline,
            myBid: {
              id: 'bid-won-1',
              requirementId: 'req-won-1',
              status: 'won',
              projectCode: 'ZBE-00987',
              totalPrice: 350000,
              panelBrand: 'Adani 545W',
              inverterBrand: 'Growatt',
              cableBrand: 'Polycab',
            },
            infoRequests: [
              {
                id: 'ir-99',
                question: 'Does price include net metering?',
                status: 'pending',
              },
            ],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            id: 'ir-99',
            question: 'Does price include net metering?',
            reply: 'Yes, net metering liaison is included.',
            status: 'replied',
          },
        }),
      );

    const onViewProject = jest.fn();
    let reviewTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      reviewTree = trackTree(ReactTestRenderer.create(
        <ReviewOpportunityScreen
          opportunity={{ id: 'req-won-1', requirementId: 'req-won-1', type: 'won' }}
          onViewProject={onViewProject}
        />,
      ));
    });
    await flush();

    expect(allText(reviewTree)).toContain('Does price include net metering?');
    expect(allText(reviewTree)).toContain('ZBE-00987');

    const replyInput = reviewTree.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      replyInput.props.onChangeText('Yes, net metering liaison is included.');
    });
    const sendReplyBtn = reviewTree.root.findByProps({ accessibilityLabel: 'Send Reply' });
    await ReactTestRenderer.act(async () => {
      await sendReplyBtn.props.onPress();
    });
    await flush();

    expect(allText(reviewTree)).toContain('Yes, net metering liaison is included.');

    const viewProjBtn = reviewTree.root.findByProps({ accessibilityLabel: 'View Project' });
    await ReactTestRenderer.act(async () => {
      viewProjBtn.props.onPress();
    });
    expect(onViewProject).toHaveBeenCalledWith('ZBE-00987', expect.any(Object));

    // ReportProjectScreen
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: { reported: true } }),
    );
    const onSubmitReport = jest.fn();
    let reportTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      reportTree = trackTree(ReactTestRenderer.create(
        <ReportProjectScreen
          opportunity={{ id: 'req-1', requirementId: 'req-1', subtitle: '5kW Solar' }}
          onSubmitReport={onSubmitReport}
        />,
      ));
    });
    await flush();

    const reasonSelect = reportTree.root.findByProps({
      accessibilityLabel: 'Select Report Reason',
    });
    await ReactTestRenderer.act(async () => {
      reasonSelect.props.onPress();
    });
    const dupBtn = reportTree.root.findByProps({
      accessibilityLabel: 'Duplicate Listing',
    });
    await ReactTestRenderer.act(async () => {
      dupBtn.props.onPress();
    });
    const descInput = reportTree.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      descInput.props.onChangeText('Posted twice by mistake');
    });
    const submitReportBtns = reportTree.root.findAllByProps({
      accessibilityLabel: 'Submit Report',
    });
    await ReactTestRenderer.act(async () => {
      await submitReportBtns[0].props.onPress();
    });
    await flush();

    expect(onSubmitReport).toHaveBeenCalled();
  });
});

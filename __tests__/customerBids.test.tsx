import React from 'react';
import { Keyboard, Pressable, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  canFinalizeRequirementStatus,
  finalizeBid,
  getRequirementBids,
  getVendorProfile,
  getVendorReviews,
  rejectBid,
  requestInfo,
  shortlistBid,
  unlockBids,
  unshortlistBid,
} from '../src/api/bids';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { SettingsProvider } from '../src/controllers/SettingsContext';
import { resetMemoryStorageForTesting } from '../src/utils/storage';
import BidsReceivedScreen from '../src/views/screens/Customer/My Project/BidsReceivedScreen';
import ConfirmProceedScreen from '../src/views/screens/Customer/My Project/Confirm & ProceedScreen';
import ProfileScreen from '../src/views/screens/Customer/My Project/ProfileScreen';
import ProjectDetailsScreen from '../src/views/screens/Customer/My Project/ProjectDetailsScreen';
import type { BidItem } from '../src/views/screens/Customer/My Project/UnlockBidsScreen';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

jest.mock('react-native-safe-area-context', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ReactModule.Fragment,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('react-native-svg', () => {
  const ReactMod = require('react');
  const { View } = require('react-native');
  const MockSvg = (props: Record<string, unknown>) =>
    ReactMod.createElement(View, props);
  return {
    __esModule: true,
    default: MockSvg,
    Svg: MockSvg,
    Circle: MockSvg,
    Defs: MockSvg,
    Line: MockSvg,
    LinearGradient: MockSvg,
    Path: MockSvg,
    RadialGradient: MockSvg,
    Rect: MockSvg,
    Stop: MockSvg,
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

describe('Phase R8: Customer Bids Compare, Unlock & Finalize', () => {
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
    resetMemoryStorageForTesting();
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
      accessToken: 'cust-r8-token',
      refreshToken: 'cust-r8-refresh',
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
    jest.restoreAllMocks();
    setSecureStorageBackend(null);
  });

  it('covers customer bids API service endpoints with Idempotency-Key headers and strict masking', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            unlocked: false,
            requirementStatus: 'open_for_bidding',
            bids: [
              {
                id: 'bid-1',
                requirementId: 'req-1',
                vendorId: 'v-1',
                rank: 1,
                masked: false,
                status: 'live',
                vendorName: 'SunGrid Power',
                totalPrice: 272000,
                panelBrand: 'Adani 545W',
                inverterBrand: 'Growatt',
                cableBrand: 'Polycab',
                installTimelineDays: 21,
                rating: 4.8,
                reviewsCount: 120,
                experienceYears: 8,
              },
              {
                id: 'bid-2',
                requirementId: 'req-1',
                rank: 2,
                masked: true,
                status: 'live',
                vendorName: 'Vendor #2',
              },
              {
                id: 'bid-pending',
                requirementId: 'req-1',
                status: 'pending_verification',
                vendorName: 'Unverified Co',
                totalPrice: 100000,
              },
            ],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { unlocked: true, message: 'Bids unlocked' },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            vendorName: 'SunGrid Power',
            rating: 4.8,
            reviewsCount: 120,
            completedProjects: 340,
            experienceYears: 8,
            certifications: ['MNRE Certified'],
            serviceLocations: ['Jaipur'],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            averageRating: 4.8,
            totalReviews: 1,
            reviews: [
              {
                id: 'rev-1',
                authorName: 'Rahul Verma',
                overallRating: 5,
                comment: 'Clean installation',
                createdAt: '2026-10-10T10:00:00Z',
              },
            ],
          },
        }),
      )
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: {} }))
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: {} }))
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: {} }))
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: {} }))
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { projectCode: 'ZBE-00421' },
        }),
      );

    const list = await getRequirementBids('req-1', 'price');
    expect(mockFetch.mock.calls[0][0]).toBe(
      `${TEST_API_URL}/bids/requirement/req-1?sort=price`,
    );
    // Unverified pending_verification bid must never reach customer UI
    expect(list.bids).toHaveLength(2);
    expect(list.bids[0].masked).toBe(false);
    expect(list.bids[0].formattedPrice).toBe('Rs. 2,72,000');
    expect(list.bids[1].masked).toBe(true);
    expect(list.bids[1].totalPrice).toBeNull();
    expect(list.bids[1].panelBrand).toBeNull();

    const unlocked = await unlockBids('req-1', 'unlock-key-1');
    expect(unlocked.unlocked).toBe(true);
    expect(mockFetch.mock.calls[1][1].headers['Idempotency-Key']).toBe(
      'unlock-key-1',
    );

    const vp = await getVendorProfile('v-1');
    expect(vp.completedProjects).toBe(340);

    const vr = await getVendorReviews('v-1');
    expect(vr.reviews[0].comment).toBe('Clean installation');

    await shortlistBid('bid-1');
    await unshortlistBid('bid-1');
    await rejectBid('bid-2');
    await expect(requestInfo('bid-1', '   ')).rejects.toMatchObject({ status: 422 });
    await requestInfo('bid-1', 'Includes net metering?');

    const finalized = await finalizeBid('bid-1', 'finalize-key-1');
    expect(finalized.projectCode).toBe('ZBE-00421');
    expect(mockFetch.mock.calls[8][1].headers['Idempotency-Key']).toBe(
      'finalize-key-1',
    );
    expect(canFinalizeRequirementStatus('bidding_closed')).toBe(true);
  });

  it('renders 1 full + 2 masked bids, unlocks idempotently using fee from settings, persists after restart, and sorts via API', async () => {
    const futureDeadline = new Date(Date.now() + 86_400_000).toISOString();
    let unlockedOnServer = false;

    mockFetch.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/public/settings')) {
        return createMockResponse(200, {
          success: true,
          data: { bid_unlock_fee: 199, otp_length: 4 },
        });
      }
      if (url.includes('/bids/requirement/req-1/unlock')) {
        unlockedOnServer = true;
        return createMockResponse(200, {
          success: true,
          data: { unlocked: true },
        });
      }
      if (url.includes('/bids/requirement/req-1')) {
        const bids = unlockedOnServer
          ? [
              {
                id: 'b-1',
                requirementId: 'req-1',
                vendorId: 'v-1',
                rank: 1,
                masked: false,
                status: 'live',
                vendorName: 'SunGrid Power',
                totalPrice: 272000,
                panelBrand: 'Adani 545W',
                inverterBrand: 'Growatt',
                cableBrand: 'Polycab',
                warranty: { panel: '25yr' },
                installTimelineDays: 21,
                rating: 4.8,
                reviewsCount: 120,
                experienceYears: 8,
                completedProjects: 210,
              },
              {
                id: 'b-2',
                requirementId: 'req-1',
                vendorId: 'v-2',
                rank: 2,
                masked: false,
                status: 'live',
                vendorName: 'SolarWave Energy',
                totalPrice: 285000,
                panelBrand: 'Tata 550W',
                inverterBrand: 'Solis',
                cableBrand: 'Finolex',
                warranty: { panel: '25yr' },
                installTimelineDays: 14,
                rating: 4.9,
                reviewsCount: 150,
                experienceYears: 10,
                completedProjects: 300,
              },
              {
                id: 'b-3',
                requirementId: 'req-1',
                vendorId: 'v-3',
                rank: 3,
                masked: false,
                status: 'live',
                vendorName: 'EcoPower Systems',
                totalPrice: 295000,
                panelBrand: 'Waaree 540W',
                inverterBrand: 'Sungrow',
                cableBrand: 'Havells',
                warranty: { panel: '25yr' },
                installTimelineDays: 28,
                rating: 4.7,
                reviewsCount: 98,
                experienceYears: 6,
                completedProjects: 145,
              },
            ]
          : [
              {
                id: 'b-1',
                requirementId: 'req-1',
                vendorId: 'v-1',
                rank: 1,
                masked: false,
                status: 'live',
                vendorName: 'SunGrid Power',
                totalPrice: 272000,
                panelBrand: 'Adani 545W',
                inverterBrand: 'Growatt',
                cableBrand: 'Polycab',
                warranty: { panel: '25yr' },
                installTimelineDays: 21,
                rating: 4.8,
                reviewsCount: 120,
                experienceYears: 8,
              },
              {
                id: 'b-2',
                requirementId: 'req-1',
                rank: 2,
                masked: true,
                status: 'live',
                vendorName: 'Vendor #2',
              },
              {
                id: 'b-3',
                requirementId: 'req-1',
                rank: 3,
                masked: true,
                status: 'live',
                vendorName: 'Vendor #3',
              },
            ];

        return createMockResponse(200, {
          success: true,
          data: {
            unlocked: unlockedOnServer,
            biddingDeadline: futureDeadline,
            requirementStatus: 'open_for_bidding',
            bids,
          },
        });
      }
      return createMockResponse(200, { success: true, data: {} });
    });

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(
          <SettingsProvider>
            <BidsReceivedScreen requirementId="req-1" />
          </SettingsProvider>,
        ),
      );
    });
    await flush();

    const beforeText = allText(tree);
    expect(beforeText).toContain('SunGrid Power');
    expect(beforeText).toContain('Vendor #2');
    expect(beforeText).toContain('Vendor #3');
    expect(beforeText).toContain('Unlock all bids • Rs. 199');
    expect(beforeText).not.toContain('SolarWave Energy');

    // Tap Unlock all bids -> confirm modal -> double tap confirm only sends 1 POST
    const unlockBtn = tree.root.findByProps({
      accessibilityLabel: 'Unlock all bids',
    });
    await ReactTestRenderer.act(async () => {
      unlockBtn.props.onPress();
    });
    await flush();

    const confirmUnlockBtn = tree.root.findByProps({
      accessibilityLabel: 'Unlock • Rs. 199',
    });
    await ReactTestRenderer.act(async () => {
      confirmUnlockBtn.props.onPress();
      confirmUnlockBtn.props.onPress();
    });
    await flush();

    const unlockCalls = mockFetch.mock.calls.filter(c =>
      String(c[0]).includes('/unlock'),
    );
    expect(unlockCalls).toHaveLength(1);
    expect(unlockCalls[0][1].headers['Idempotency-Key']).toBeTruthy();

    const afterText = allText(tree);
    expect(afterText).toContain('SolarWave Energy');
    expect(afterText).toContain('EcoPower Systems');
    expect(afterText).not.toContain('Unlock all bids');

    // Simulate app restart (remount) -> unlocked persists
    let remounted!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      remounted = trackTree(
        ReactTestRenderer.create(
          <SettingsProvider>
            <BidsReceivedScreen requirementId="req-1" />
          </SettingsProvider>,
        ),
      );
    });
    await flush();

    expect(allText(remounted)).toContain('SolarWave Energy');
    expect(allText(remounted)).not.toContain('Unlock all bids');

    // Sort chip calls API with ?sort=rating
    const sortBtn = remounted.root.findByProps({
      accessibilityLabel: 'Sort bids',
    });
    await ReactTestRenderer.act(async () => {
      sortBtn.props.onPress();
    });
    const ratingOpt = remounted.root
      .findAll(
        n =>
          typeof n.props?.onPress === 'function' &&
          n.findAllByType(Text).some(t => t.props.children === 'Highest Rated'),
      )[0];
    await ReactTestRenderer.act(async () => {
      ratingOpt.props.onPress();
    });
    const continueSortBtn = remounted.root
      .findAll(
        n =>
          typeof n.props?.onPress === 'function' &&
          n.findAllByType(Text).some(t => t.props.children === 'Continue'),
      )[0];
    await ReactTestRenderer.act(async () => {
      continueSortBtn.props.onPress();
    });
    await flush();

    expect(
      mockFetch.mock.calls.some(c =>
        String(c[0]).includes('/bids/requirement/req-1?sort=rating'),
      ),
    ).toBe(true);
  });

  it('supports shortlist, reject, request info, bid detail documents, compare up to 3, and finalize in bidding_closed', async () => {
    mockFetch.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.includes('/public/settings')) {
        return createMockResponse(200, {
          success: true,
          data: { bid_unlock_fee: 199 },
        });
      }
      if (url.includes('/bids/requirement/req-2')) {
        return createMockResponse(200, {
          success: true,
          data: {
            unlocked: true,
            requirementStatus: 'bidding_closed',
            biddingDeadline: new Date(Date.now() - 3600_000).toISOString(),
            bids: [
              {
                id: 'b-1',
                requirementId: 'req-2',
                vendorId: 'v-1',
                rank: 1,
                masked: false,
                shortlisted: false,
                status: 'live',
                vendorName: 'SunGrid Power',
                totalPrice: 272000,
                panelBrand: 'Adani 545W',
                inverterBrand: 'Growatt',
                cableBrand: 'Polycab',
                warranty: { panel: '25yr' },
                installTimelineDays: 21,
                rating: 4.8,
                reviewsCount: 120,
                experienceYears: 8,
                completedProjects: 210,
                documents: [
                  {
                    id: 'd-1',
                    name: 'proposal.pdf',
                    url: '/files/bids/proposal.pdf',
                    mimeType: 'application/pdf',
                  },
                ],
              },
              {
                id: 'b-2',
                requirementId: 'req-2',
                vendorId: 'v-2',
                rank: 2,
                masked: false,
                shortlisted: false,
                status: 'live',
                vendorName: 'SolarWave Energy',
                totalPrice: 285000,
                panelBrand: 'Tata 550W',
                inverterBrand: 'Solis',
                cableBrand: 'Finolex',
                warranty: { panel: '25yr' },
                installTimelineDays: 14,
                rating: 4.9,
                reviewsCount: 150,
                experienceYears: 10,
                completedProjects: 300,
              },
              {
                id: 'b-3',
                requirementId: 'req-2',
                vendorId: 'v-3',
                rank: 3,
                masked: false,
                shortlisted: false,
                status: 'live',
                vendorName: 'EcoPower Systems',
                totalPrice: 295000,
                panelBrand: 'Waaree 540W',
                inverterBrand: 'Sungrow',
                cableBrand: 'Havells',
                warranty: { panel: '25yr' },
                installTimelineDays: 28,
                rating: 4.7,
                reviewsCount: 98,
                experienceYears: 6,
                completedProjects: 145,
              },
              {
                id: 'b-4',
                requirementId: 'req-2',
                vendorId: 'v-4',
                rank: 4,
                masked: false,
                shortlisted: false,
                status: 'live',
                vendorName: 'Apex Solar Tech',
                totalPrice: 305000,
                panelBrand: 'Vikram 545W',
                inverterBrand: 'Microtek',
                cableBrand: 'Polycab',
                warranty: { panel: '25yr' },
                installTimelineDays: 35,
                rating: 4.6,
                reviewsCount: 80,
                experienceYears: 5,
                completedProjects: 90,
              },
            ],
          },
        });
      }
      if (url.includes('/shortlist')) {
        return createMockResponse(200, { success: true, data: {} });
      }
      if (url.includes('/request-info')) {
        return createMockResponse(200, { success: true, data: {} });
      }
      if (url.includes('/reject')) {
        return createMockResponse(200, { success: true, data: {} });
      }
      return createMockResponse(200, { success: true, data: {} });
    });

    const onFinalize = jest.fn();
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(
          <SettingsProvider>
            <BidsReceivedScreen requirementId="req-2" onFinalize={onFinalize} />
          </SettingsProvider>,
        ),
      );
    });
    await flush();

    // Bidding closed still allows Finalize Vendor
    expect(allText(tree)).toContain('Bidding closed • You can still finalize a bid');
    const finalizeBtns = tree.root.findAllByProps({
      accessibilityLabel: 'Finalize Vendor',
    });
    expect(finalizeBtns[0].props.disabled).toBe(false);

    // Shortlist toggle
    const shortlistBtns = tree.root.findAllByProps({
      accessibilityLabel: 'Shortlist bid',
    });
    await ReactTestRenderer.act(async () => {
      await shortlistBtns[0].props.onPress();
    });
    await flush();
    expect(
      mockFetch.mock.calls.some(
        c => String(c[0]).includes('/bids/b-1/shortlist') && c[1]?.method === 'POST',
      ),
    ).toBe(true);

    // Compare 2 bids + 3rd + block 4th
    await ReactTestRenderer.act(async () => {
      tree.root
        .findByProps({ accessibilityLabel: 'Compare SunGrid Power' })
        .props.onPress();
      tree.root
        .findByProps({ accessibilityLabel: 'Compare SolarWave Energy' })
        .props.onPress();
      tree.root
        .findByProps({ accessibilityLabel: 'Compare EcoPower Systems' })
        .props.onPress();
      tree.root
        .findByProps({ accessibilityLabel: 'Compare Apex Solar Tech' })
        .props.onPress();
    });
    expect(allText(tree)).toContain('You can compare up to 3 bids at a time.');

    const compareBtn = tree.root.findByProps({
      accessibilityLabel: 'Compare selected bids',
    });
    await ReactTestRenderer.act(async () => {
      compareBtn.props.onPress();
    });
    expect(allText(tree)).toContain('Compare Bids (3)');
    await ReactTestRenderer.act(async () => {
      tree.root
        .findByProps({ accessibilityLabel: 'Close comparison' })
        .props.onPress();
    });

    // Bid detail & documents modal
    const detailBtns = tree.root.findAllByProps({
      accessibilityLabel: 'View bid details',
    });
    await ReactTestRenderer.act(async () => {
      detailBtns[0].props.onPress();
    });
    expect(allText(tree)).toContain('proposal.pdf');
    await ReactTestRenderer.act(async () => {
      tree.root
        .findByProps({ accessibilityLabel: 'Close bid details' })
        .props.onPress();
    });

    // Request info
    const askBtns = tree.root.findAllByProps({
      accessibilityLabel: 'Ask a question',
    });
    await ReactTestRenderer.act(async () => {
      askBtns[0].props.onPress();
    });
    const qInput = tree.root.findByProps({
      accessibilityLabel: 'Question message',
    });
    await ReactTestRenderer.act(async () => {
      qInput.props.onChangeText('Is net metering included?');
    });
    await ReactTestRenderer.act(async () => {
      await tree.root
        .findByProps({ accessibilityLabel: 'Send Question' })
        .props.onPress();
    });
    await flush();
    expect(
      mockFetch.mock.calls.some(c =>
        String(c[0]).includes('/bids/b-1/request-info'),
      ),
    ).toBe(true);

    // Reject bid
    await ReactTestRenderer.act(async () => {
      tree.root
        .findByProps({ accessibilityLabel: 'Reject Apex Solar Tech' })
        .props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await tree.root
        .findByProps({ accessibilityLabel: 'Reject Bid' })
        .props.onPress();
    });
    await flush();
    expect(
      mockFetch.mock.calls.some(c => String(c[0]).includes('/bids/b-4/reject')),
    ).toBe(true);
    expect(allText(tree)).not.toContain('Apex Solar Tech');
  });

  it('loads Vendor Profile & Reviews from API on ProfileScreen', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            vendorId: 'v-1',
            vendorName: 'SunGrid Power',
            rating: 4.9,
            reviewsCount: 1,
            completedProjects: 215,
            experienceYears: 9,
            city: 'Jaipur',
            state: 'Rajasthan',
            financingAssist: true,
            certifications: ['MNRE Approved'],
            serviceLocations: ['Jaipur', 'Ajmer'],
          },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            averageRating: 5,
            totalReviews: 1,
            reviews: [
              {
                id: 'r-1',
                authorName: 'Ananya Sharma',
                overallRating: 5,
                comment: 'Great workmanship and timely delivery.',
                createdAt: '2026-10-12T10:00:00Z',
              },
            ],
          },
        }),
      );

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(<ProfileScreen vendorId="v-1" />),
      );
    });
    await flush();

    const text = allText(tree);
    expect(text).toContain('SunGrid Power');
    expect(text).toContain('215');
    expect(text).toContain('MNRE Approved');
    expect(text).toContain('Jaipur');
    expect(text).toContain('Great workmanship and timely delivery.');
    expect(text).not.toContain('Priya S.'); // no dummy reviews
  });

  it('executes Finalize once with Idempotency-Key, shows exact Project Code, and refreshes projects on 409', async () => {
    const sampleBid: BidItem = {
      id: 'bid-99',
      requirementId: 'req-9',
      vendorId: 'v-9',
      monogram: 'SG',
      vendorName: 'SunGrid Power',
      rating: 4.8,
      reviewsCount: 50,
      experienceYears: 8,
      price: 'Rs. 2,72,000',
      subsidyEstimate: '',
      panel: 'Adani 545W',
      inverter: 'Growatt',
      cable: 'Polycab',
      warranty: '25yr warranty',
      installTime: '3 weeks install',
      emiAvailable: true,
    };

    mockFetch.mockImplementation(async (url: string) => {
      if (url.includes('/public/settings')) {
        return createMockResponse(200, { success: true, data: {} });
      }
      if (url.includes('/bids/bid-99/finalize')) {
        return createMockResponse(200, {
          success: true,
          data: { projectCode: 'ZBE-00421' },
        });
      }
      return createMockResponse(200, { success: true, data: {} });
    });

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(
          <SettingsProvider>
            <ConfirmProceedScreen bid={sampleBid} />
          </SettingsProvider>,
        ),
      );
    });
    await flush();

    // Check agreement
    const checkbox = tree.root.findByProps({ accessibilityRole: 'checkbox' });
    await ReactTestRenderer.act(async () => {
      checkbox.props.onPress();
    });

    // Step 1 -> open confirm modal
    const finalizeBtn = tree.root.findByProps({
      accessibilityLabel: 'Finalize Vendor',
    });
    await ReactTestRenderer.act(async () => {
      finalizeBtn.props.onPress();
    });

    // Step 2 -> double tap Confirm Finalize -> only 1 POST call
    const confirmBtn = tree.root.findByProps({
      accessibilityLabel: 'Confirm Finalize',
    });
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
      confirmBtn.props.onPress();
    });
    await flush();

    const finalizeCalls = mockFetch.mock.calls.filter(c =>
      String(c[0]).includes('/bids/bid-99/finalize'),
    );
    expect(finalizeCalls).toHaveLength(1);
    expect(finalizeCalls[0][1].headers['Idempotency-Key']).toBeTruthy();
    expect(allText(tree)).toContain('ZBE-00421');

    // Now test 409 Conflict -> refreshes projects via GET /projects
    mockFetch.mockReset();
    mockFetch.mockImplementation(async (url: string) => {
      if (url.includes('/public/settings')) {
        return createMockResponse(200, { success: true, data: {} });
      }
      if (url.includes('/bids/bid-99/finalize')) {
        return createMockResponse(409, {
          success: false,
          error: {
            code: 'CONFLICT',
            message: 'Requirement already finalized',
          },
        });
      }
      if (url.includes('/projects')) {
        return createMockResponse(200, {
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0 },
        });
      }
      return createMockResponse(200, { success: true, data: {} });
    });

    const onConflictRefreshProjects = jest.fn();
    let conflictTree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      conflictTree = trackTree(
        ReactTestRenderer.create(
          <SettingsProvider>
            <ConfirmProceedScreen
              bid={sampleBid}
              onConflictRefreshProjects={onConflictRefreshProjects}
            />
          </SettingsProvider>,
        ),
      );
    });
    await flush();

    await ReactTestRenderer.act(async () => {
      conflictTree.root
        .findByProps({ accessibilityRole: 'checkbox' })
        .props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      conflictTree.root
        .findByProps({ accessibilityLabel: 'Finalize Vendor' })
        .props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await conflictTree.root
        .findByProps({ accessibilityLabel: 'Confirm Finalize' })
        .props.onPress();
    });
    await flush();

    expect(
      mockFetch.mock.calls.some(c => String(c[0]).includes('/projects')),
    ).toBe(true);
    expect(onConflictRefreshProjects).toHaveBeenCalledTimes(1);
    expect(allText(conflictTree)).toContain('Requirement already finalized');
  });

  it('shows View Bids action on ProjectDetailsScreen when status is bidding_closed', async () => {
    mockFetch.mockImplementation(async (url: string) => {
      if (url.includes('/public/settings')) {
        return createMockResponse(200, { success: true, data: {} });
      }
      if (url.includes('/requirements/req-closed')) {
        return createMockResponse(200, {
          success: true,
          data: {
            id: 'req-closed',
            code: 'ZBE-00333',
            title: 'Closed Bidding Plant',
            propertyType: 'residential',
            solutionTypes: ['rooftop-solar'],
            capacityKnown: true,
            capacityKw: 5,
            state: 'Rajasthan',
            city: 'Jaipur',
            status: 'bidding_closed',
            bidsCount: 2,
            photos: [],
            electricityBills: [],
            notes: [],
            statusHistory: [],
          },
        });
      }
      return createMockResponse(200, { success: true, data: {} });
    });

    const onViewBids = jest.fn();
    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(
          <SettingsProvider>
            <ProjectDetailsScreen
              requirementId="req-closed"
              onViewBids={onViewBids}
            />
          </SettingsProvider>,
        ),
      );
    });
    await flush();

    const viewBidsBtn = tree.root.findByProps({
      accessibilityLabel: 'View Bids',
    });
    await ReactTestRenderer.act(async () => {
      viewBidsBtn.props.onPress();
    });
    expect(onViewBids).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'req-closed', status: 'bidding_closed' }),
    );
  });
});

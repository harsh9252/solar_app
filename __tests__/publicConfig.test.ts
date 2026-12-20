import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text, TextInput } from 'react-native';

jest.mock('lucide-react-native', () => {
  const ReactMod = require('react');
  const { View } = require('react-native');
  return new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === '__esModule') return true;
        return (props: Record<string, unknown>) =>
          ReactMod.createElement(View, { testID: `icon-${String(prop)}`, ...props });
      },
    },
  );
});

jest.mock('react-native-safe-area-context', () => {
  const ReactMod = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ReactMod.Fragment,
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

import {
  getBanners,
  getCategories,
  getLearnMore,
  getLocations,
  getMilestoneTemplates,
  getPage,
  getSettings,
  normalizeLocations,
  resetLocationsCacheForTesting,
} from '../src/api/public';
import {
  SETTINGS_STORAGE_KEY,
  SettingsProvider,
  useSettings,
} from '../src/controllers/SettingsContext';
import { AuthProvider } from '../src/controllers/AuthContext';
import { parseHtmlToBlocks } from '../src/utils/htmlText';
import {
  resetMemoryStorageForTesting,
  setStorageBackendForTesting,
} from '../src/utils/storage';
import LocationPickerModal from '../src/views/components/common/LocationPickerModal';
import CustomerDashboardScreen from '../src/views/screens/Customer/CustomerDashboardScreen';
import PayFeesScreen from '../src/views/screens/Customer/PostProjectCapacity/PayFeesScreen';
import BidsReceivedScreen from '../src/views/screens/Customer/My Project/BidsReceivedScreen';
import TermsAndConditionsScreen from '../src/views/screens/Customer/TermsAndConditionsScreen';

const mockFetch = jest.fn();

beforeAll(() => {
  (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL =
    'https://zbe-api.onrender.com/api/v1';
  (globalThis as Record<string, unknown>).fetch = mockFetch;
});

beforeEach(() => {
  mockFetch.mockReset();
  resetLocationsCacheForTesting();
  resetMemoryStorageForTesting();
  setStorageBackendForTesting(null);
});

function jsonResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    text: () => Promise.resolve(JSON.stringify(body)),
  });
}

describe('Phase R3: Public Config API & Helpers', () => {
  it('fetches settings, categories, banners, learn-more, pages, and milestone templates', async () => {
    mockFetch
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: { bid_unlock_fee: 299, capacity_estimation_fee: 499, otp_length: 6 },
        }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({ success: true, data: [{ id: 1, name: 'Rooftop Solar' }] }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: [{ id: 'b1', title: 'PM Surya Ghar', placement: 'customer_dashboard' }],
        }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({ success: true, data: { slug: 'on-grid', title: 'On-Grid Solar' } }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({ success: true, data: { slug: 'terms', title: 'Terms', content: '<p>Hello</p>' } }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({ success: true, data: [{ id: 'm1', title: 'Site Survey', percentage: 20 }] }),
      );

    const settings = await getSettings();
    expect(settings.bid_unlock_fee).toBe(299);

    const cats = await getCategories({ active: true });
    expect(cats).toHaveLength(1);
    expect(cats[0].name).toBe('Rooftop Solar');

    const banners = await getBanners('customer_dashboard');
    expect(banners).toHaveLength(1);
    expect(banners[0].id).toBe('b1');

    const lm = await getLearnMore('on-grid');
    expect(lm.title).toBe('On-Grid Solar');

    const page = await getPage('terms');
    expect(page.slug).toBe('terms');

    const templates = await getMilestoneTemplates();
    expect(templates).toHaveLength(1);
    expect(templates[0].percentage).toBe(20);
  });

  it('normalizes and caches locations across calls', async () => {
    mockFetch.mockImplementationOnce(() =>
      jsonResponse({
        success: true,
        data: [
          { state: 'Maharashtra', city: 'Pune', pincode: '411001' },
          { state: 'Maharashtra', city: 'Mumbai', pincode: '400001' },
          { state: 'Karnataka', city: 'Bengaluru', pincode: '560001' },
        ],
      }),
    );

    const first = await getLocations();
    const second = await getLocations();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
    expect(first.states.map(s => s.state)).toEqual(['Karnataka', 'Maharashtra']);
    expect(first.states[1].cities.map(c => c.name)).toEqual(['Mumbai', 'Pune']);

    const nested = normalizeLocations({
      states: [{ state: 'Delhi', cities: [{ name: 'New Delhi', pincodes: ['110001'] }] }],
    });
    expect(nested.states[0].cities[0].name).toBe('New Delhi');
  });

  it('parses HTML content into heading, paragraph, and bullet blocks', () => {
    const blocks = parseHtmlToBlocks(
      '<h2>Terms &amp; Conditions</h2><p>Welcome to <b>ZBE</b>.</p><ul><li>Point one</li></ul>',
    );
    expect(blocks).toEqual([
      { type: 'heading', text: 'Terms & Conditions' },
      { type: 'paragraph', text: 'Welcome to ZBE .' },
      { type: 'bullet', text: 'Point one' },
    ]);
  });

  it('SettingsProvider caches settings and falls back to cache when offline', async () => {
    const store = new Map<string, string>();
    store.set(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        data: { bid_unlock_fee: 350, capacity_estimation_fee: 150, otp_length: 6 },
        fetchedAt: Date.now() - 10 * 60 * 1000, // stale so it tries network
      }),
    );

    setStorageBackendForTesting({
      getItem: async k => store.get(k) ?? null,
      setItem: async (k, v) => {
        store.set(k, v);
      },
      removeItem: async k => {
        store.delete(k);
      },
    });

    // Network fails (e.g. Airplane mode)
    mockFetch.mockRejectedValueOnce(new TypeError('Network request failed'));

    function Probe() {
      const s = useSettings();
      return React.createElement(
        Text,
        { testID: 'probe' },
        `${s.bid_unlock_fee}|${s.capacity_estimation_fee}|${s.otp_length}`,
      );
    }

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        React.createElement(SettingsProvider, null, React.createElement(Probe)),
      );
    });

    const probe = renderer.root.findByProps({ testID: 'probe' });
    expect(probe.props.children).toBe('350|150|6');
  });

  it('refreshes settings and updates PayFeesScreen and BidsReceivedScreen fees', async () => {
    mockFetch
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: { bid_unlock_fee: 199, capacity_estimation_fee: 299, otp_length: 4 },
        }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: { bid_unlock_fee: 499, capacity_estimation_fee: 599, otp_length: 4 },
        }),
      );

    let triggerRefresh!: () => Promise<void>;
    function ScreenHarness() {
      const { refreshSettings } = useSettings();
      triggerRefresh = () => refreshSettings(true);
      return React.createElement(
        React.Fragment,
        null,
        React.createElement(PayFeesScreen, {}),
        React.createElement(BidsReceivedScreen, {}),
      );
    }

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        React.createElement(SettingsProvider, null, React.createElement(ScreenHarness)),
      );
    });

    expect(
      renderer.root.findAll(n => n.type === Text && n.props.children === 'Rs. 299').length +
        renderer.root.findAll(n => n.type === Text && String(n.props.children).includes('299')).length,
    ).toBeGreaterThan(0);
    expect(
      renderer.root.findAll(
        n => n.type === Text && String(n.props.children).includes('Unlock all bids') && String(n.props.children).includes('199'),
      ).length,
    ).toBeGreaterThan(0);

    await ReactTestRenderer.act(async () => {
      await triggerRefresh();
    });

    expect(
      renderer.root.findAll(n => n.type === Text && String(n.props.children).includes('599')).length,
    ).toBeGreaterThan(0);
    expect(
      renderer.root.findAll(
        n => n.type === Text && String(n.props.children).includes('Unlock all bids') && String(n.props.children).includes('499'),
      ).length,
    ).toBeGreaterThan(0);
  }, 15000);

  it('LocationPickerModal filters cities strictly by selectedState without extra API calls', async () => {
    mockFetch.mockImplementationOnce(() =>
      jsonResponse({
        success: true,
        data: [
          { state: 'Maharashtra', city: 'Pune' },
          { state: 'Maharashtra', city: 'Mumbai' },
          { state: 'Karnataka', city: 'Bengaluru' },
        ],
      }),
    );

    const onSelect = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        React.createElement(LocationPickerModal, {
          visible: true,
          mode: 'city',
          selectedState: 'Maharashtra',
          onSelect,
          onClose: jest.fn(),
        }),
      );
    });

    const cityLabels = renderer.root
      .findAll(n => n.type === Text)
      .map(n => n.props.children);
    expect(cityLabels).toContain('Pune');
    expect(cityLabels).toContain('Mumbai');
    expect(cityLabels).not.toContain('Bengaluru');

    const searchInput = renderer.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('Pun');
    });

    const filteredLabels = renderer.root
      .findAll(n => n.type === Text)
      .map(n => n.props.children);
    expect(filteredLabels).toContain('Pune');
    expect(filteredLabels).not.toContain('Mumbai');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('getLocations falls back to persisted storage when offline', async () => {
    const store = new Map<string, string>();
    setStorageBackendForTesting({
      getItem: async k => store.get(k) ?? null,
      setItem: async (k, v) => {
        store.set(k, v);
      },
      removeItem: async k => {
        store.delete(k);
      },
    });

    mockFetch.mockImplementationOnce(() =>
      jsonResponse({
        success: true,
        data: [{ state: 'Gujarat', city: 'Ahmedabad' }],
      }),
    );

    const online = await getLocations();
    expect(online.states[0].state).toBe('Gujarat');

    // Simulate app restart offline
    resetLocationsCacheForTesting();
    mockFetch.mockRejectedValueOnce(new TypeError('Network request failed'));

    const offline = await getLocations();
    expect(offline.states[0].state).toBe('Gujarat');
    expect(offline.states[0].cities[0].name).toBe('Ahmedabad');
  });

  it('CustomerDashboardScreen displays active banner and persists dismissal across restarts', async () => {
    const store = new Map<string, string>();
    setStorageBackendForTesting({
      getItem: async k => store.get(k) ?? null,
      setItem: async (k, v) => {
        store.set(k, v);
      },
      removeItem: async k => {
        store.delete(k);
      },
    });

    mockFetch.mockImplementation((url: string) => {
      if (url.includes('/public/banners')) {
        return jsonResponse({
          success: true,
          data: [
            {
              id: 'banner-42',
              tag: 'GOVT SCHEME',
              title: 'Solar Subsidy Live',
              note: 'Apply now',
              amount: 78000,
              dismissable: true,
            },
          ],
        });
      }
      return jsonResponse({ success: true, data: {} });
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        React.createElement(
          SettingsProvider,
          null,
          React.createElement(
            AuthProvider,
            null,
            React.createElement(CustomerDashboardScreen, {}),
          ),
        ),
      );
    });

    expect(
      renderer.root.findAll(n => n.type === Text && n.props.children === 'Solar Subsidy Live'),
    ).toHaveLength(1);

    const dismissBtn = renderer.root.findByProps({
      accessibilityLabel: 'Dismiss banner',
    });
    await ReactTestRenderer.act(async () => {
      dismissBtn.props.onPress();
    });

    expect(
      renderer.root.findAll(n => n.type === Text && n.props.children === 'Solar Subsidy Live'),
    ).toHaveLength(0);
    expect(JSON.parse(store.get('zbe_dismissed_banners') || '[]')).toContain('banner-42');

    // Simulate app restart (remount)
    let remounted!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      remounted = ReactTestRenderer.create(
        React.createElement(
          SettingsProvider,
          null,
          React.createElement(
            AuthProvider,
            null,
            React.createElement(CustomerDashboardScreen, {}),
          ),
        ),
      );
    });

    expect(
      remounted.root.findAll(n => n.type === Text && n.props.children === 'Solar Subsidy Live'),
    ).toHaveLength(0);
  }, 15000);

  it('TermsAndConditionsScreen loads page, learn-more, and milestone-templates content', async () => {
    mockFetch
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: { slug: 'privacy', title: 'Privacy Policy', html: '<p>Your data is safe.</p>' },
        }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: { slug: 'on-grid', title: 'On-Grid Solar', summary: 'Connected to utility grid.' },
        }),
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          success: true,
          data: [{ id: 't1', title: 'Advance', percentage: 50, description: 'Initial payment' }],
        }),
      );

    let r1!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r1 = ReactTestRenderer.create(
        React.createElement(TermsAndConditionsScreen, { slug: 'privacy', source: 'page' }),
      );
    });
    expect(
      r1.root.findAll(n => n.type === Text && n.props.children === 'Your data is safe.'),
    ).toHaveLength(1);

    let r2!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r2 = ReactTestRenderer.create(
        React.createElement(TermsAndConditionsScreen, { slug: 'on-grid', source: 'learn-more' }),
      );
    });
    expect(
      r2.root.findAll(n => n.type === Text && n.props.children === 'Connected to utility grid.'),
    ).toHaveLength(1);

    let r3!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r3 = ReactTestRenderer.create(
        React.createElement(TermsAndConditionsScreen, { source: 'milestone-templates' }),
      );
    });
    expect(
      r3.root.findAll(n => n.type === Text && n.props.children === 'Advance (50%)'),
    ).toHaveLength(1);
  });
});

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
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
import { parseHtmlToBlocks } from '../src/utils/htmlText';
import {
  resetMemoryStorageForTesting,
  setStorageBackendForTesting,
} from '../src/utils/storage';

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
});

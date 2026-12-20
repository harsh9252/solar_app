/**
 * Public / unauthenticated platform configuration API service (/public/*).
 */

import { get, QueryValue } from './client';
import { getStorageJson, setStorageJson } from '../utils/storage';

const LOCATIONS_STORAGE_KEY = 'zbe_locations';

export interface PublicSettings {
  bid_unlock_fee?: number;
  bidUnlockFee?: number;
  unlockFee?: number;
  capacity_estimation_fee?: number;
  capacityEstimationFee?: number;
  assessmentFee?: number;
  otp_length?: number;
  otpLength?: number;
  otp_resend_seconds?: number;
  otpResendSeconds?: number;
  [key: string]: unknown;
}

export interface PublicCategory {
  id?: string | number;
  slug?: string;
  key?: string;
  name?: string;
  title?: string;
  description?: string;
  icon?: string;
  active?: boolean;
  is_active?: boolean;
  [key: string]: unknown;
}

export interface PublicBanner {
  id: string | number;
  placement?: string;
  tag?: string;
  brand?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  label?: string;
  note?: string;
  amount?: string | number;
  amountText?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  dismissable?: boolean;
  is_dismissable?: boolean;
  active?: boolean;
  is_active?: boolean;
  [key: string]: unknown;
}

export interface LearnMoreContent {
  slug: string;
  title?: string;
  subtitle?: string;
  summary?: string;
  content?: string;
  body?: string;
  html?: string;
  sections?: Array<{ heading?: string; title?: string; body?: string; content?: string }>;
  highlights?: string[];
  [key: string]: unknown;
}

export interface PublicPage {
  slug: string;
  title?: string;
  content?: string;
  body?: string;
  html?: string;
  updatedAt?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export interface MilestoneTemplate {
  id?: string | number;
  title?: string;
  name?: string;
  description?: string;
  percentage?: number;
  order?: number;
  [key: string]: unknown;
}

export interface LocationCity {
  name: string;
  pincodes?: string[];
}

export interface LocationState {
  state: string;
  code?: string;
  cities: LocationCity[];
}

export interface LocationsResponse {
  states: LocationState[];
}

/**
 * Normalizes various backend shapes for /public/locations into { states: LocationState[] }.
 */
export function normalizeLocations(raw: unknown): LocationsResponse {
  if (!raw) return { states: [] };

  const stateMap = new Map<string, Map<string, Set<string>>>();

  const addEntry = (stateName?: unknown, cityName?: unknown, pincode?: unknown) => {
    const s = typeof stateName === 'string' ? stateName.trim() : '';
    const c = typeof cityName === 'string' ? cityName.trim() : '';
    if (!s) return;
    if (!stateMap.has(s)) stateMap.set(s, new Map());
    if (c) {
      const cityMap = stateMap.get(s)!;
      if (!cityMap.has(c)) cityMap.set(c, new Set());
      if (typeof pincode === 'string' || typeof pincode === 'number') {
        const p = String(pincode).trim();
        if (p) cityMap.get(c)!.add(p);
      }
    }
  };

  const processArray = (arr: unknown[]) => {
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;

      // Nested state object: { state/name, cities: [...] }
      if (Array.isArray(rec.cities)) {
        const sName = rec.state ?? rec.name ?? rec.stateName ?? rec.state_name;
        for (const cItem of rec.cities) {
          if (typeof cItem === 'string') {
            addEntry(sName, cItem);
          } else if (cItem && typeof cItem === 'object') {
            const cRec = cItem as Record<string, unknown>;
            const cName = cRec.city ?? cRec.name ?? cRec.cityName ?? cRec.city_name;
            if (Array.isArray(cRec.pincodes)) {
              for (const p of cRec.pincodes) addEntry(sName, cName, p);
            } else {
              addEntry(sName, cName, cRec.pincode);
            }
          }
        }
        continue;
      }

      // Flat row: { state, city, pincode }
      const sName = rec.state ?? rec.stateName ?? rec.state_name;
      const cName = rec.city ?? rec.cityName ?? rec.city_name ?? rec.district;
      addEntry(sName, cName, rec.pincode);
    }
  };

  if (Array.isArray(raw)) {
    processArray(raw);
  } else if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.states)) {
      processArray(obj.states);
    } else if (Array.isArray(obj.locations)) {
      processArray(obj.locations);
    } else if (Array.isArray(obj.items)) {
      processArray(obj.items);
    } else {
      // Map of state -> cities[]
      for (const [sName, val] of Object.entries(obj)) {
        if (Array.isArray(val)) {
          for (const cItem of val) {
            if (typeof cItem === 'string') {
              addEntry(sName, cItem);
            } else if (cItem && typeof cItem === 'object') {
              const cRec = cItem as Record<string, unknown>;
              addEntry(sName, cRec.city ?? cRec.name, cRec.pincode);
            }
          }
        }
      }
    }
  }

  const states: LocationState[] = Array.from(stateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([state, cityMap]) => ({
      state,
      cities: Array.from(cityMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, pins]) => ({
          name,
          pincodes: pins.size > 0 ? Array.from(pins) : undefined,
        })),
    }));

  return { states };
}

export const getSettings = () =>
  get<PublicSettings>('/public/settings', { auth: false });

export const getPublicSettings = getSettings;

export const getCategories = (filters?: Record<string, QueryValue>) =>
  get<PublicCategory[] | { categories?: PublicCategory[]; items?: PublicCategory[] }>(
    '/public/categories',
    { auth: false, query: filters },
  ).then(res => {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.categories)) return res.categories;
    if (res && Array.isArray(res.items)) return res.items;
    return [];
  });

export const getBanners = (placement?: string) =>
  get<PublicBanner[] | { banners?: PublicBanner[]; items?: PublicBanner[] }>(
    '/public/banners',
    {
      auth: false,
      query: placement ? { placement } : undefined,
    },
  ).then(res => {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.banners)) return res.banners;
    if (res && Array.isArray(res.items)) return res.items;
    return [];
  });

export const getLearnMore = (slug: string) =>
  get<LearnMoreContent>(`/public/learn-more/${encodeURIComponent(slug)}`, {
    auth: false,
  });

export const getPage = (slug: string) =>
  get<PublicPage>(`/public/pages/${encodeURIComponent(slug)}`, {
    auth: false,
  });

export const getMilestoneTemplates = () =>
  get<
    | MilestoneTemplate[]
    | { templates?: MilestoneTemplate[]; milestones?: MilestoneTemplate[]; items?: MilestoneTemplate[] }
  >('/public/milestone-templates', { auth: false }).then(res => {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.templates)) return res.templates;
    if (res && Array.isArray(res.milestones)) return res.milestones;
    if (res && Array.isArray(res.items)) return res.items;
    return [];
  });

let cachedLocations: LocationsResponse | null = null;
let inFlightLocations: Promise<LocationsResponse> | null = null;

export const getLocations = async (options?: {
  forceRefresh?: boolean;
}): Promise<LocationsResponse> => {
  if (!options?.forceRefresh && cachedLocations) {
    return cachedLocations;
  }
  if (!options?.forceRefresh && inFlightLocations) {
    return inFlightLocations;
  }

  inFlightLocations = get<unknown>('/public/locations', { auth: false })
    .then(raw => {
      const normalized = normalizeLocations(raw);
      cachedLocations = normalized;
      setStorageJson(LOCATIONS_STORAGE_KEY, normalized).catch(() => {});
      return normalized;
    })
    .catch(async err => {
      const offlineCached =
        await getStorageJson<LocationsResponse>(LOCATIONS_STORAGE_KEY);
      if (offlineCached && Array.isArray(offlineCached.states) && offlineCached.states.length > 0) {
        cachedLocations = offlineCached;
        return offlineCached;
      }
      throw err;
    })
    .finally(() => {
      inFlightLocations = null;
    });

  return inFlightLocations;
};

export function resetLocationsCacheForTesting(): void {
  cachedLocations = null;
  inFlightLocations = null;
}

/**
 * SettingsContext: loads public platform settings on app start, caches in
 * storage (`zbe_settings`) with a 5-minute TTL, and falls back to the last
 * cached value when offline.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { getSettings, PublicSettings } from '../api/public';
import { isApiError } from '../api/errors';
import { getStorageJson, setStorageJson } from '../utils/storage';

export const SETTINGS_STORAGE_KEY = 'zbe_settings';
export const SETTINGS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const DEFAULT_OTP_LENGTH = 4;
export const DEFAULT_OTP_RESEND_SECONDS = 30;

interface CachedSettingsRecord {
  data: PublicSettings;
  fetchedAt: number;
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function parseSettingsValues(raw: PublicSettings | null | undefined) {
  const s = raw ?? {};
  const bidUnlockFee =
    toFiniteNumber(s.bid_unlock_fee) ??
    toFiniteNumber(s.bidUnlockFee) ??
    toFiniteNumber(s.unlockFee);

  const capacityEstimationFee =
    toFiniteNumber(s.capacity_estimation_fee) ??
    toFiniteNumber(s.capacityEstimationFee) ??
    toFiniteNumber(s.assessmentFee);

  const rawOtpLength =
    toFiniteNumber(s.otp_length) ?? toFiniteNumber(s.otpLength);
  const otpLength =
    rawOtpLength !== null && rawOtpLength > 0
      ? Math.floor(rawOtpLength)
      : DEFAULT_OTP_LENGTH;

  const rawResend =
    toFiniteNumber(s.otp_resend_seconds) ?? toFiniteNumber(s.otpResendSeconds);
  const otpResendSeconds =
    rawResend !== null && rawResend > 0
      ? Math.floor(rawResend)
      : DEFAULT_OTP_RESEND_SECONDS;

  return {
    bidUnlockFee,
    capacityEstimationFee,
    otpLength,
    otpResendSeconds,
  };
}

export interface SettingsContextValue {
  settings: PublicSettings;
  bid_unlock_fee: number | null;
  capacity_estimation_fee: number | null;
  otp_length: number;
  otp_resend_seconds: number;
  loading: boolean;
  error: string | null;
  refreshSettings: (force?: boolean) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: {},
  bid_unlock_fee: null,
  capacity_estimation_fee: null,
  otp_length: DEFAULT_OTP_LENGTH,
  otp_resend_seconds: DEFAULT_OTP_RESEND_SECONDS,
  loading: false,
  error: null,
  refreshSettings: async () => {},
});

export function SettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<PublicSettings>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSettings = useCallback(async (force = true) => {
    setLoading(true);
    setError(null);
    try {
      if (!force) {
        const cached = await getStorageJson<CachedSettingsRecord>(
          SETTINGS_STORAGE_KEY,
        );
        if (
          cached?.data &&
          typeof cached.fetchedAt === 'number' &&
          Date.now() - cached.fetchedAt < SETTINGS_CACHE_TTL_MS
        ) {
          setSettings(cached.data);
          setLoading(false);
          return;
        }
      }

      const fresh = await getSettings();
      if (fresh && typeof fresh === 'object') {
        setSettings(fresh);
        await setStorageJson(SETTINGS_STORAGE_KEY, {
          data: fresh,
          fetchedAt: Date.now(),
        } satisfies CachedSettingsRecord);
      }
    } catch (err) {
      setError(
        isApiError(err)
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Unable to load settings.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const cached = await getStorageJson<CachedSettingsRecord>(
        SETTINGS_STORAGE_KEY,
      );
      if (active && cached?.data) {
        setSettings(cached.data);
      }
      const isFresh =
        cached?.data &&
        typeof cached.fetchedAt === 'number' &&
        Date.now() - cached.fetchedAt < SETTINGS_CACHE_TTL_MS;

      if (isFresh) {
        if (active) setLoading(false);
        return;
      }

      await refreshSettings(true);
    })();
    return () => {
      active = false;
    };
  }, [refreshSettings]);

  useEffect(() => {
    if (typeof AppState?.addEventListener !== 'function') {
      return;
    }
    const sub = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        refreshSettings(false).catch(() => {});
      }
    });
    return () => {
      sub?.remove?.();
    };
  }, [refreshSettings]);

  const parsed = useMemo(() => parseSettingsValues(settings), [settings]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      bid_unlock_fee: parsed.bidUnlockFee,
      capacity_estimation_fee: parsed.capacityEstimationFee,
      otp_length: parsed.otpLength,
      otp_resend_seconds: parsed.otpResendSeconds,
      loading,
      error,
      refreshSettings,
    }),
    [settings, parsed, loading, error, refreshSettings],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isApiError } from '../api/errors';
import {
  getCachedVendorStatus,
  getVendorErrorMessage,
  getVendorStatus,
  resolveVendorOnboardingStep,
  type VendorKycDocument,
  type VendorOnboardingScreen,
  type VendorStatusData,
} from '../api/vendor';

export interface UseVendorStatusOptions {
  enabled?: boolean;
}

export interface UseVendorStatusResult {
  data: VendorStatusData | null;
  kycStatus: string;
  isApproved: boolean;
  isPending: boolean;
  isDraft: boolean;
  isRejected: boolean;
  isSuspended: boolean;
  canAccessOpportunities: boolean;
  canBid: boolean;
  rejectionReason: string | null;
  documentRejections: Record<string, string>;
  documents: VendorKycDocument[];
  resumeStep: VendorOnboardingScreen;
  bannerMessage: string | null;
  bannerVariant: 'warning' | 'error' | 'info' | 'success';
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refetch: () => Promise<VendorStatusData | null>;
  refresh: () => Promise<VendorStatusData | null>;
}

export function useVendorStatus(
  options: UseVendorStatusOptions = {},
): UseVendorStatusResult {
  const { enabled = true } = options;

  const [data, setData] = useState<VendorStatusData | null>(() =>
    getCachedVendorStatus(),
  );
  const [loading, setLoading] = useState<boolean>(enabled);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuspended, setIsSuspended] = useState<boolean>(
    Boolean(getCachedVendorStatus()?.suspended),
  );

  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const load = useCallback(
    async (isRefresh = false): Promise<VendorStatusData | null> => {
      if (!enabled) {
        if (mountedRef.current) setLoading(false);
        return null;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (mountedRef.current) {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);
      }

      try {
        const res = await getVendorStatus(controller.signal);
        if (mountedRef.current && !controller.signal.aborted) {
          setData(res);
          setIsSuspended(Boolean(res.suspended));
          setLoading(false);
          setRefreshing(false);
        }
        return res;
      } catch (err) {
        if (
          mountedRef.current &&
          !controller.signal.aborted &&
          !(err instanceof Error && err.message === 'Request was cancelled.')
        ) {
          if (isApiError(err) && err.status === 403) {
            setIsSuspended(true);
          }
          setError(getVendorErrorMessage(err));
          setLoading(false);
          setRefreshing(false);
        }
        return null;
      }
    },
    [enabled],
  );

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    load(false);
  }, [enabled, load]);

  const refetch = useCallback(() => load(false), [load]);
  const refresh = useCallback(() => load(true), [load]);

  return useMemo(() => {
    const kycStatus = (data?.kycStatus ?? 'draft').toLowerCase();
    const suspended = isSuspended || Boolean(data?.suspended);
    const isApproved = kycStatus === 'approved' && !suspended;
    const isRejected = kycStatus === 'rejected' && !suspended;
    const isDraft = kycStatus === 'draft' && !suspended;
    const isPending =
      (kycStatus === 'submitted' || kycStatus === 'draft' || kycStatus === 'pending') &&
      !suspended;

    const rejectionReason = data?.rejectionReason ?? null;
    const documentRejections = data?.documentRejections ?? {};
    const documents = data?.documents ?? [];
    const resumeStep = data
      ? resolveVendorOnboardingStep(data)
      : 'role';

    let bannerMessage: string | null = null;
    let bannerVariant: 'warning' | 'error' | 'info' | 'success' = 'warning';

    if (suspended) {
      bannerMessage =
        error || 'Your vendor account is suspended. Contact support.';
      bannerVariant = 'error';
    } else if (isRejected) {
      bannerMessage = rejectionReason
        ? `KYC Rejected: ${rejectionReason}`
        : 'Verification rejected. Please review your KYC documents and resubmit.';
      bannerVariant = 'error';
    } else if (isPending) {
      bannerMessage =
        kycStatus === 'draft'
          ? 'Verification pending — Complete and submit your KYC to unlock opportunities and bidding.'
          : 'Verification pending — Your KYC is under review. Opportunities and bidding will unlock once approved.';
      bannerVariant = 'warning';
    }

    return {
      data,
      kycStatus,
      isApproved,
      isPending,
      isDraft,
      isRejected,
      isSuspended: suspended,
      canAccessOpportunities: isApproved,
      canBid: isApproved,
      rejectionReason,
      documentRejections,
      documents,
      resumeStep,
      bannerMessage,
      bannerVariant,
      loading,
      refreshing,
      error,
      refetch,
      refresh,
    };
  }, [data, error, isSuspended, loading, refetch, refresh, refreshing]);
}

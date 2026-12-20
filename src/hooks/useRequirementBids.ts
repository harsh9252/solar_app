import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  canFinalizeRequirementStatus,
  CustomerBidItem,
  CustomerBidSort,
  CustomerRequirementBidsResponse,
  DeadlineInfo,
  getCustomerBidErrorMessage,
  getDeadlineInfo,
  getRequirementBids,
  rejectBid,
  requestInfo,
  shortlistBid,
  unlockBids,
  unshortlistBid,
} from '../api/bids';
import { newKey } from '../utils/idempotency';
import { useApi } from './useApi';
import { useMutation } from './useMutation';

export interface UseRequirementBidsOptions {
  requirementId?: string;
  initialSort?: CustomerBidSort;
}

export interface UseRequirementBidsResult {
  bids: CustomerBidItem[];
  unmaskedBids: CustomerBidItem[];
  maskedBids: CustomerBidItem[];
  unlocked: boolean;
  totalCount: number;
  maskedCount: number;
  biddingDeadline: string | null;
  deadlineInfo: DeadlineInfo;
  requirementStatus: string | null;
  requirementTitle: string | null;
  requirementCode: string | null;
  canFinalize: boolean;
  sortBy: CustomerBidSort;
  setSortBy: (sort: CustomerBidSort) => void;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  actionError: string | null;
  actionSuccess: string | null;
  clearMessages: () => void;
  refetch: () => Promise<CustomerRequirementBidsResponse | undefined>;
  refresh: () => Promise<CustomerRequirementBidsResponse | undefined>;
  // Unlock
  unlockConfirmOpen: boolean;
  openUnlockConfirm: () => void;
  closeUnlockConfirm: () => void;
  confirmUnlock: () => Promise<void>;
  unlocking: boolean;
  // Shortlist
  shortlistingId: string | null;
  toggleShortlist: (bid: CustomerBidItem) => Promise<void>;
  // Reject
  rejectTarget: CustomerBidItem | null;
  openRejectConfirm: (bid: CustomerBidItem) => void;
  closeRejectConfirm: () => void;
  confirmReject: () => Promise<void>;
  rejecting: boolean;
  // Request Info
  infoTarget: CustomerBidItem | null;
  openRequestInfo: (bid: CustomerBidItem) => void;
  closeRequestInfo: () => void;
  submitRequestInfo: (message: string) => Promise<boolean>;
  sendingInfo: boolean;
  // Compare (up to 3 from already fetched data)
  compareIds: string[];
  compareBids: CustomerBidItem[];
  compareModalOpen: boolean;
  toggleCompare: (bid: CustomerBidItem) => void;
  openCompareModal: () => void;
  closeCompareModal: () => void;
  clearCompare: () => void;
}

export function useRequirementBids({
  requirementId,
  initialSort = 'price',
}: UseRequirementBidsOptions): UseRequirementBidsResult {
  const [sortBy, setSortBy] = useState<CustomerBidSort>(initialSort);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [unlockConfirmOpen, setUnlockConfirmOpen] = useState(false);
  const [shortlistingId, setShortlistingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CustomerBidItem | null>(null);
  const [infoTarget, setInfoTarget] = useState<CustomerBidItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const unlockKeyRef = useRef<string | null>(null);

  const enabled = Boolean(requirementId);

  const {
    data,
    error: fetchErrorObj,
    loading,
    refreshing,
    refetch,
    refresh,
    setData,
  } = useApi<CustomerRequirementBidsResponse>(
    signal => getRequirementBids(requirementId!, sortBy, signal),
    {
      enabled,
      deps: [requirementId, sortBy],
    },
  );

  useEffect(() => {
    if (!data?.biddingDeadline) return;
    const timer = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [data?.biddingDeadline]);

  const bids = useMemo(() => data?.bids ?? [], [data?.bids]);
  const unmaskedBids = useMemo(() => bids.filter(b => !b.masked), [bids]);
  const maskedBids = useMemo(() => bids.filter(b => b.masked), [bids]);
  const maskedCount = data?.maskedCount ?? maskedBids.length;
  const unlocked = data?.unlocked ?? maskedBids.length === 0;
  const totalCount = data?.totalCount ?? bids.length;

  const deadlineInfo = useMemo(
    () => getDeadlineInfo(data?.biddingDeadline, nowMs),
    [data?.biddingDeadline, nowMs],
  );

  const canFinalize = useMemo(
    () => canFinalizeRequirementStatus(data?.requirementStatus),
    [data?.requirementStatus],
  );

  const clearMessages = useCallback(() => {
    setActionError(null);
    setActionSuccess(null);
  }, []);

  // Unlock flow (idempotent)
  const unlockMutation = useMutation(
    async ({ reqId, key }: { reqId: string; key: string }) => {
      return unlockBids(reqId, key);
    },
    {
      onSuccess: async () => {
        unlockKeyRef.current = null;
        setUnlockConfirmOpen(false);
        setActionError(null);
        setActionSuccess('All bids unlocked.');
        await refetch();
      },
      onError: err => {
        setActionError(getCustomerBidErrorMessage(err));
      },
    },
  );

  const openUnlockConfirm = useCallback(() => {
    setActionError(null);
    if (!unlockKeyRef.current) {
      unlockKeyRef.current = newKey();
    }
    setUnlockConfirmOpen(true);
  }, []);

  const closeUnlockConfirm = useCallback(() => {
    if (unlockMutation.loading) return;
    unlockKeyRef.current = null;
    setUnlockConfirmOpen(false);
  }, [unlockMutation.loading]);

  const confirmUnlock = useCallback(async () => {
    if (!requirementId || unlockMutation.loading) return;
    if (!unlockKeyRef.current) {
      unlockKeyRef.current = newKey();
    }
    await unlockMutation.mutate({
      reqId: requirementId,
      key: unlockKeyRef.current,
    });
  }, [requirementId, unlockMutation]);

  // Shortlist toggle
  const toggleShortlist = useCallback(
    async (bid: CustomerBidItem) => {
      if (shortlistingId || bid.masked) return;
      setShortlistingId(bid.id);
      setActionError(null);
      try {
        if (bid.shortlisted) {
          await unshortlistBid(bid.id);
        } else {
          await shortlistBid(bid.id);
        }
        setData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            bids: prev.bids.map(item =>
              item.id === bid.id
                ? { ...item, shortlisted: !bid.shortlisted }
                : item,
            ),
          };
        });
      } catch (err) {
        setActionError(getCustomerBidErrorMessage(err));
      } finally {
        setShortlistingId(null);
      }
    },
    [setData, shortlistingId],
  );

  // Reject bid
  const rejectMutation = useMutation(
    async (bidId: string) => rejectBid(bidId),
    {
      onSuccess: (_res, bidId) => {
        setRejectTarget(null);
        setCompareIds(prev => prev.filter(id => id !== bidId));
        setData(prev => {
          if (!prev) return prev;
          const remaining = prev.bids.filter(b => b.id !== bidId);
          return {
            ...prev,
            bids: remaining,
            totalCount: Math.max(0, prev.totalCount - 1),
          };
        });
        setActionSuccess('Bid rejected.');
      },
      onError: err => {
        setActionError(getCustomerBidErrorMessage(err));
      },
    },
  );

  const openRejectConfirm = useCallback((bid: CustomerBidItem) => {
    if (bid.masked) return;
    setActionError(null);
    setRejectTarget(bid);
  }, []);

  const closeRejectConfirm = useCallback(() => {
    if (rejectMutation.loading) return;
    setRejectTarget(null);
  }, [rejectMutation.loading]);

  const confirmReject = useCallback(async () => {
    if (!rejectTarget || rejectMutation.loading) return;
    await rejectMutation.mutate(rejectTarget.id);
  }, [rejectMutation, rejectTarget]);

  // Request Info
  const requestInfoMutation = useMutation(
    async ({ bidId, message }: { bidId: string; message: string }) =>
      requestInfo(bidId, message),
    {
      onSuccess: () => {
        setInfoTarget(null);
        setActionSuccess('Question sent to vendor.');
      },
      onError: err => {
        setActionError(getCustomerBidErrorMessage(err));
      },
    },
  );

  const openRequestInfo = useCallback((bid: CustomerBidItem) => {
    if (bid.masked) return;
    setActionError(null);
    setInfoTarget(bid);
  }, []);

  const closeRequestInfo = useCallback(() => {
    if (requestInfoMutation.loading) return;
    setInfoTarget(null);
  }, [requestInfoMutation.loading]);

  const submitRequestInfo = useCallback(
    async (message: string): Promise<boolean> => {
      if (!infoTarget || requestInfoMutation.loading) return false;
      const res = await requestInfoMutation.mutate({
        bidId: infoTarget.id,
        message,
      });
      return Boolean(res?.sent);
    },
    [infoTarget, requestInfoMutation],
  );

  // Compare (up to 3 unlocked bids from already-fetched data)
  const toggleCompare = useCallback((bid: CustomerBidItem) => {
    if (bid.masked) return;
    setActionError(null);
    setCompareIds(prev => {
      if (prev.includes(bid.id)) {
        return prev.filter(id => id !== bid.id);
      }
      if (prev.length >= 3) {
        setActionError('You can compare up to 3 bids at a time.');
        return prev;
      }
      return [...prev, bid.id];
    });
  }, []);

  const compareBids = useMemo(
    () =>
      compareIds
        .map(id => unmaskedBids.find(b => b.id === id))
        .filter((b): b is CustomerBidItem => Boolean(b)),
    [compareIds, unmaskedBids],
  );

  const openCompareModal = useCallback(() => {
    if (compareBids.length < 2) {
      setActionError('Select 2 to 3 bids to compare side by side.');
      return;
    }
    setActionError(null);
    setCompareModalOpen(true);
  }, [compareBids.length]);

  const closeCompareModal = useCallback(() => {
    setCompareModalOpen(false);
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    setCompareModalOpen(false);
  }, []);

  return {
    bids,
    unmaskedBids,
    maskedBids,
    unlocked,
    totalCount,
    maskedCount,
    biddingDeadline: data?.biddingDeadline ?? null,
    deadlineInfo,
    requirementStatus: data?.requirementStatus ?? null,
    requirementTitle: data?.requirementTitle ?? null,
    requirementCode: data?.requirementCode ?? null,
    canFinalize,
    sortBy,
    setSortBy,
    loading,
    refreshing,
    error: fetchErrorObj ? getCustomerBidErrorMessage(fetchErrorObj) : null,
    actionError,
    actionSuccess,
    clearMessages,
    refetch,
    refresh,
    unlockConfirmOpen,
    openUnlockConfirm,
    closeUnlockConfirm,
    confirmUnlock,
    unlocking: unlockMutation.loading,
    shortlistingId,
    toggleShortlist,
    rejectTarget,
    openRejectConfirm,
    closeRejectConfirm,
    confirmReject,
    rejecting: rejectMutation.loading,
    infoTarget,
    openRequestInfo,
    closeRequestInfo,
    submitRequestInfo,
    sendingInfo: requestInfoMutation.loading,
    compareIds,
    compareBids,
    compareModalOpen,
    toggleCompare,
    openCompareModal,
    closeCompareModal,
    clearCompare,
  };
}

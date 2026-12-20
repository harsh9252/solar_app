import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getBidErrorMessage,
  getBidStatusChip,
  getDeadlineInfo,
  getMyBids,
  getOpportunities,
  saveOpportunity,
  unsaveOpportunity,
  type BidStatus,
  type VendorBid,
  type VendorOpportunity,
} from '../api/bids';
import type { PaginationMeta } from '../api/client';

export type OpportunityFeedFilter = 'All' | 'New' | 'Pending' | 'Won' | 'Lost';
export type OpportunityFeedCategory = 'new_jobs' | 'amc';

export interface UnifiedOpportunityCardItem {
  id: string;
  requirementId: string;
  bidId?: string | null;
  code?: string | null;
  projectCode?: string | null;
  title: string;
  subtitle: string;
  type: 'new_request' | 'pending' | 'won' | 'lost';
  pendingStatus?: 'approval_pending' | 'approved';
  bidStatus?: BidStatus;
  statusChip?: {
    label: string;
    color: string;
    backgroundColor: string;
  };
  rejectionReason?: string | null;
  timeBadge: string;
  category: OpportunityFeedCategory;
  bidsCount?: number;
  yourBid?: string;
  winningBid?: string;
  contractValue?: string;
  monthlyPayment?: string | null;
  fullPayment?: string | null;
  totalVisits?: string | number | null;
  coverage?: string | null;
  saved: boolean;
  biddingDeadline?: string | null;
  deadlineLabel?: string;
  isDeadlineExpired?: boolean;
  requiresBattery?: boolean;
  city?: string;
  state?: string;
  capacityKw?: number | null;
  solutionTypes?: string[];
  existingBid?: VendorBid | null;
  opportunity?: VendorOpportunity | null;
}

function mapBidToCardItem(bid: VendorBid): UnifiedOpportunityCardItem {
  const chip = getBidStatusChip(bid.status);
  const deadline = getDeadlineInfo(bid.biddingDeadline);

  let cardType: UnifiedOpportunityCardItem['type'] = 'pending';
  let pendingStatus: UnifiedOpportunityCardItem['pendingStatus'] = 'approval_pending';

  if (bid.status === 'won') {
    cardType = 'won';
  } else if (bid.status === 'lost') {
    cardType = 'lost';
  } else {
    cardType = 'pending';
    pendingStatus = bid.status === 'live' ? 'approved' : 'approval_pending';
  }

  const priceDisplay =
    bid.category === 'amc' && bid.monthlyPayment
      ? `${bid.monthlyPayment}/mo`
      : bid.formattedPrice;

  return {
    id: bid.requirementId || bid.id,
    requirementId: bid.requirementId,
    bidId: bid.id,
    code: bid.requirementCode,
    projectCode: bid.projectCode,
    title: bid.title,
    subtitle: bid.subtitle,
    type: cardType,
    pendingStatus,
    bidStatus: bid.status,
    statusChip: {
      label: chip.label,
      color: chip.color,
      backgroundColor: chip.backgroundColor,
    },
    rejectionReason: bid.rejectionReason,
    timeBadge: bid.timeBadge,
    category: bid.category,
    bidsCount: bid.bidsCount,
    yourBid: priceDisplay,
    winningBid: cardType === 'won' ? priceDisplay : undefined,
    contractValue: cardType === 'won' ? priceDisplay : undefined,
    monthlyPayment: bid.monthlyPayment,
    fullPayment: bid.fullPayment,
    totalVisits: bid.totalVisits,
    coverage: bid.coverage,
    saved: Boolean(bid.saved),
    biddingDeadline: bid.biddingDeadline,
    deadlineLabel: deadline.label,
    isDeadlineExpired: deadline.isExpired,
    existingBid: bid,
  };
}

function mapOpportunityToCardItem(
  opp: VendorOpportunity,
  matchedBid?: VendorBid,
): UnifiedOpportunityCardItem {
  const existingBid = opp.myBid ?? matchedBid ?? null;
  const deadline = getDeadlineInfo(opp.biddingDeadline);

  if (existingBid) {
    const mapped = mapBidToCardItem(existingBid);
    return {
      ...mapped,
      id: opp.id,
      requirementId: opp.requirementId,
      code: opp.code ?? mapped.code,
      title: opp.title || mapped.title,
      subtitle: opp.subtitle || mapped.subtitle,
      bidsCount: opp.bidsCount || mapped.bidsCount,
      saved: opp.saved,
      biddingDeadline: opp.biddingDeadline ?? mapped.biddingDeadline,
      deadlineLabel: deadline.label || mapped.deadlineLabel,
      isDeadlineExpired: deadline.isExpired,
      requiresBattery: opp.requiresBattery,
      city: opp.city,
      state: opp.state,
      capacityKw: opp.capacityKw,
      solutionTypes: opp.solutionTypes,
      opportunity: opp,
    };
  }

  return {
    id: opp.id,
    requirementId: opp.requirementId,
    bidId: opp.existingBidId,
    code: opp.code,
    projectCode: opp.projectCode,
    title: opp.title,
    subtitle: opp.subtitle,
    type: 'new_request',
    timeBadge: opp.timeBadge,
    category: opp.category,
    bidsCount: opp.bidsCount,
    saved: opp.saved,
    biddingDeadline: opp.biddingDeadline,
    deadlineLabel: deadline.label,
    isDeadlineExpired: deadline.isExpired,
    requiresBattery: opp.requiresBattery,
    city: opp.city,
    state: opp.state,
    capacityKw: opp.capacityKw,
    solutionTypes: opp.solutionTypes,
    existingBid: null,
    opportunity: opp,
  };
}

export interface UseVendorOpportunitiesFeedOptions {
  category: OpportunityFeedCategory;
  filter: OpportunityFeedFilter;
  search?: string;
  city?: string;
  type?: string;
  capacity?: string | number;
  enabled: boolean;
}

export function useVendorOpportunitiesFeed({
  category,
  filter,
  search = '',
  city,
  type,
  capacity,
  enabled,
}: UseVendorOpportunitiesFeedOptions) {
  const [opportunities, setOpportunities] = useState<VendorOpportunity[]>([]);
  const [myBids, setMyBids] = useState<VendorBid[]>([]);
  const [oppMeta, setOppMeta] = useState<PaginationMeta>({});
  const [bidsMeta, setBidsMeta] = useState<PaginationMeta>({});
  const [oppPage, setOppPage] = useState(1);
  const [bidsPage, setBidsPage] = useState(1);
  const [loading, setLoading] = useState(enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingMap, setSavingMap] = useState<Record<string, boolean>>({});

  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const fetchData = useCallback(
    async (mode: 'initial' | 'refresh' | 'more') => {
      if (!enabled) {
        if (mountedRef.current) setLoading(false);
        return;
      }

      if (mode === 'more' && loadingMoreRef.current) return;
      if (mode !== 'more') {
        abortRef.current?.abort();
      }

      const controller = new AbortController();
      if (mode !== 'more') {
        abortRef.current = controller;
      } else {
        loadingMoreRef.current = true;
      }

      if (mountedRef.current) {
        if (mode === 'initial') setLoading(true);
        else if (mode === 'refresh') setRefreshing(true);
        else setLoadingMore(true);
        setError(null);
      }

      try {
        const targetOppPage = mode === 'more' ? oppPage + 1 : 1;
        const targetBidsPage = mode === 'more' ? bidsPage + 1 : 1;

        const needOpps = filter === 'All' || filter === 'New';
        const needBids = filter !== 'New';

        const statusQuery =
          filter === 'Won'
            ? 'won'
            : filter === 'Lost'
              ? 'lost'
              : undefined;

        const [oppRes, bidsRes] = await Promise.all([
          needOpps
            ? getOpportunities(
                {
                  category,
                  city,
                  type,
                  capacity,
                  search: search.trim() || undefined,
                },
                targetOppPage,
                20,
                controller.signal,
              )
            : Promise.resolve(null),
          needBids
            ? getMyBids(
                { category, status: statusQuery },
                targetBidsPage,
                20,
                controller.signal,
              )
            : Promise.resolve(null),
        ]);

        if (!mountedRef.current || controller.signal.aborted) return;

        if (oppRes) {
          setOpportunities(prev =>
            targetOppPage === 1 ? oppRes.items : [...prev, ...oppRes.items],
          );
          setOppMeta(oppRes.meta ?? {});
          setOppPage(targetOppPage);
        } else if (mode !== 'more') {
          setOpportunities([]);
          setOppMeta({});
        }

        if (bidsRes) {
          setMyBids(prev =>
            targetBidsPage === 1 ? bidsRes.items : [...prev, ...bidsRes.items],
          );
          setBidsMeta(bidsRes.meta ?? {});
          setBidsPage(targetBidsPage);
        } else if (mode !== 'more') {
          setMyBids([]);
          setBidsMeta({});
        }
      } catch (err) {
        if (
          mountedRef.current &&
          !controller.signal.aborted &&
          !(err instanceof Error && err.message === 'Request was cancelled.')
        ) {
          setError(getBidErrorMessage(err));
        }
      } finally {
        if (mode === 'more') {
          loadingMoreRef.current = false;
        }
        if (mountedRef.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [bidsPage, capacity, category, city, enabled, filter, oppPage, search, type],
  );

  useEffect(() => {
    fetchData('initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, category, filter, search, city, type, capacity]);

  const hasMoreOpps =
    typeof oppMeta.hasNext === 'boolean'
      ? oppMeta.hasNext
      : typeof oppMeta.totalPages === 'number'
        ? oppPage < oppMeta.totalPages
        : false;

  const hasMoreBids =
    typeof bidsMeta.hasNext === 'boolean'
      ? bidsMeta.hasNext
      : typeof bidsMeta.totalPages === 'number'
        ? bidsPage < bidsMeta.totalPages
        : false;

  const hasMore =
    filter === 'New'
      ? hasMoreOpps
      : filter === 'All'
        ? hasMoreOpps || hasMoreBids
        : hasMoreBids;

  const items = useMemo<UnifiedOpportunityCardItem[]>(() => {
    const bidsByReq = new Map<string, VendorBid>();
    for (const b of myBids) {
      if (b.requirementId && !bidsByReq.has(b.requirementId)) {
        bidsByReq.set(b.requirementId, b);
      }
    }

    const q = search.trim().toLowerCase();
    const matchesSearch = (item: UnifiedOpportunityCardItem) => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.code ? item.code.toLowerCase().includes(q) : false)
      );
    };

    if (filter === 'New') {
      return opportunities
        .filter(o => o.category === category)
        .map(o => mapOpportunityToCardItem(o, bidsByReq.get(o.requirementId)))
        .filter(matchesSearch);
    }

    if (filter === 'Pending') {
      return myBids
        .filter(
          b =>
            b.category === category &&
            b.status !== 'won' &&
            b.status !== 'lost',
        )
        .map(mapBidToCardItem)
        .filter(matchesSearch);
    }

    if (filter === 'Won') {
      return myBids
        .filter(b => b.category === category && b.status === 'won')
        .map(mapBidToCardItem)
        .filter(matchesSearch);
    }

    if (filter === 'Lost') {
      return myBids
        .filter(b => b.category === category && b.status === 'lost')
        .map(mapBidToCardItem)
        .filter(matchesSearch);
    }

    // 'All': combine open opportunities and vendor's bids without duplicates
    const combined: UnifiedOpportunityCardItem[] = [];
    const seenReqIds = new Set<string>();

    for (const opp of opportunities) {
      if (opp.category !== category) continue;
      seenReqIds.add(opp.requirementId);
      combined.push(
        mapOpportunityToCardItem(opp, bidsByReq.get(opp.requirementId)),
      );
    }

    for (const bid of myBids) {
      if (bid.category !== category) continue;
      if (bid.requirementId && seenReqIds.has(bid.requirementId)) continue;
      combined.push(mapBidToCardItem(bid));
    }

    return combined.filter(matchesSearch);
  }, [category, filter, myBids, opportunities, search]);

  const counts = useMemo(() => {
    const newCount = opportunities.filter(o => o.category === category).length;
    const catBids = myBids.filter(b => b.category === category);
    const pendingCount = catBids.filter(
      b => b.status !== 'won' && b.status !== 'lost',
    ).length;
    const wonCount = catBids.filter(b => b.status === 'won').length;
    const lostCount = catBids.filter(b => b.status === 'lost').length;
    return { newCount, pendingCount, wonCount, lostCount };
  }, [category, myBids, opportunities]);

  const toggleSave = useCallback(
    async (item: UnifiedOpportunityCardItem) => {
      const targetId = item.requirementId || item.id;
      if (!targetId || savingMap[targetId]) return;

      const nextSaved = !item.saved;
      setActionError(null);
      setSavingMap(prev => ({ ...prev, [targetId]: true }));

      // Optimistic update
      setOpportunities(prev =>
        prev.map(o =>
          o.requirementId === targetId || o.id === targetId
            ? { ...o, saved: nextSaved }
            : o,
        ),
      );
      setMyBids(prev =>
        prev.map(b =>
          b.requirementId === targetId ? { ...b, saved: nextSaved } : b,
        ),
      );

      try {
        if (nextSaved) {
          await saveOpportunity(targetId);
        } else {
          await unsaveOpportunity(targetId);
        }
      } catch (err) {
        // Revert optimistic update
        setOpportunities(prev =>
          prev.map(o =>
            o.requirementId === targetId || o.id === targetId
              ? { ...o, saved: !nextSaved }
              : o,
          ),
        );
        setMyBids(prev =>
          prev.map(b =>
            b.requirementId === targetId ? { ...b, saved: !nextSaved } : b,
          ),
        );
        setActionError(getBidErrorMessage(err));
      } finally {
        if (mountedRef.current) {
          setSavingMap(prev => ({ ...prev, [targetId]: false }));
        }
      }
    },
    [savingMap],
  );

  const refresh = useCallback(() => fetchData('refresh'), [fetchData]);
  const retry = useCallback(() => fetchData('initial'), [fetchData]);
  const loadMore = useCallback(() => {
    if (!hasMore || loading || refreshing || loadingMoreRef.current) return;
    fetchData('more');
  }, [fetchData, hasMore, loading, refreshing]);

  return {
    items,
    counts,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    actionError,
    clearActionError: () => setActionError(null),
    refresh,
    retry,
    loadMore,
    toggleSave,
  };
}

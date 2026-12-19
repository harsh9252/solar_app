import { useCallback, useEffect, useRef, useState } from 'react';
import { PagedResult, PaginationMeta } from '../api/client';

export interface UsePagedOptions {
  limit?: number;
  enabled?: boolean;
  deps?: ReadonlyArray<unknown>;
}

export interface UsePagedResult<T> {
  items: T[];
  meta: PaginationMeta;
  page: number;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
}

export function usePaged<T>(
  fetcher: (
    page: number,
    limit: number,
    signal: AbortSignal,
  ) => Promise<PagedResult<T>>,
  options: UsePagedOptions = {},
): UsePagedResult<T> {
  const { limit = 20, enabled = true, deps = [] } = options;

  const [items, setItems] = useState<T[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const hasMore =
    typeof meta.hasNext === 'boolean'
      ? meta.hasNext
      : typeof meta.totalPages === 'number'
        ? page < meta.totalPages
        : typeof meta.total === 'number'
          ? items.length < meta.total
          : false;

  const fetchPage = useCallback(
    async (targetPage: number, mode: 'initial' | 'refresh' | 'more') => {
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
        const res = await fetcherRef.current(
          targetPage,
          limit,
          controller.signal,
        );
        if (!mountedRef.current || controller.signal.aborted) return;

        setItems(prev =>
          targetPage === 1 ? res.items : [...prev, ...res.items],
        );
        setMeta(res.meta ?? {});
        setPage(targetPage);
      } catch (err) {
        if (mountedRef.current && !controller.signal.aborted) {
          setError(err instanceof Error ? err : new Error(String(err)));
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
    [limit],
  );

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    fetchPage(1, 'initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, fetchPage, ...deps]);

  const refresh = useCallback(async () => {
    await fetchPage(1, 'refresh');
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading || refreshing || loadingMoreRef.current) {
      return;
    }
    await fetchPage(page + 1, 'more');
  }, [fetchPage, hasMore, loading, page, refreshing]);

  const reset = useCallback(() => {
    setItems([]);
    setMeta({});
    setPage(1);
    setError(null);
  }, []);

  return {
    items,
    meta,
    page,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    refresh,
    loadMore,
    reset,
  };
}

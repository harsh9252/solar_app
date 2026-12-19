import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseApiOptions<T> {
  enabled?: boolean;
  initialData?: T;
  deps?: ReadonlyArray<unknown>;
}

export interface UseApiResult<T> {
  data: T | undefined;
  error: Error | null;
  loading: boolean;
  refreshing: boolean;
  refetch: () => Promise<T | undefined>;
  refresh: () => Promise<T | undefined>;
  setData: React.Dispatch<React.SetStateAction<T | undefined>>;
}

export function useApi<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  options: UseApiOptions<T> = {},
): UseApiResult<T> {
  const { enabled = true, initialData, deps = [] } = options;

  const [data, setData] = useState<T | undefined>(initialData);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const run = useCallback(async (isRefresh = false): Promise<T | undefined> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (mountedRef.current) {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
    }

    try {
      const result = await fetcherRef.current(controller.signal);
      if (mountedRef.current && !controller.signal.aborted) {
        setData(result);
        setLoading(false);
        setRefreshing(false);
      }
      return result;
    } catch (err) {
      if (
        mountedRef.current &&
        !controller.signal.aborted &&
        !(err instanceof Error && err.message === 'Request was cancelled.')
      ) {
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
        setRefreshing(false);
      }
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    run(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, run, ...deps]);

  const refetch = useCallback(() => run(false), [run]);
  const refresh = useCallback(() => run(true), [run]);

  return {
    data,
    error,
    loading,
    refreshing,
    refetch,
    refresh,
    setData,
  };
}

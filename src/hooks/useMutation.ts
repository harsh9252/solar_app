import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables) => void;
}

export interface UseMutationResult<TData, TVariables> {
  data: TData | undefined;
  error: Error | null;
  loading: boolean;
  mutate: (variables: TVariables) => Promise<TData | undefined>;
  reset: () => void;
}

/**
 * Mutation hook that blocks re-entry while a request is already in flight.
 */
export function useMutation<TData = unknown, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseMutationOptions<TData, TVariables> = {},
): UseMutationResult<TData, TVariables> {
  const [data, setData] = useState<TData | undefined>(undefined);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(false);

  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const fnRef = useRef(mutationFn);
  fnRef.current = mutationFn;
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const mutate = useCallback(
    async (variables: TVariables): Promise<TData | undefined> => {
      if (inFlightRef.current) {
        return undefined;
      }

      inFlightRef.current = true;
      if (mountedRef.current) {
        setLoading(true);
        setError(null);
      }

      try {
        const result = await fnRef.current(variables);
        if (mountedRef.current) {
          setData(result);
          setLoading(false);
        }
        optionsRef.current.onSuccess?.(result, variables);
        return result;
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error(String(err));
        if (mountedRef.current) {
          setError(normalized);
          setLoading(false);
        }
        optionsRef.current.onError?.(normalized, variables);
        return undefined;
      } finally {
        inFlightRef.current = false;
      }
    },
    [],
  );

  const reset = useCallback(() => {
    if (mountedRef.current) {
      setData(undefined);
      setError(null);
      setLoading(false);
    }
  }, []);

  return {
    data,
    error,
    loading,
    mutate,
    reset,
  };
}

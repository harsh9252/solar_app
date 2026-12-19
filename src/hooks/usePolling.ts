import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

export interface UsePollingOptions {
  intervalMs: number;
  enabled?: boolean;
  runImmediately?: boolean;
}

/**
 * Runs a polling callback at `intervalMs` while the app is in the foreground.
 * Automatically pauses when AppState moves to background/inactive.
 */
export function usePolling(
  callback: () => void | Promise<void>,
  { intervalMs, enabled = true, runImmediately = false }: UsePollingOptions,
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<string>(AppState.currentState ?? 'active');

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    const startTimer = () => {
      clearTimer();
      if (!enabled || intervalMs <= 0) return;
      if (appStateRef.current !== 'active') return;

      if (runImmediately) {
        Promise.resolve(callbackRef.current()).catch(() => {});
      }

      timerRef.current = setInterval(() => {
        if (appStateRef.current === 'active') {
          Promise.resolve(callbackRef.current()).catch(() => {});
        }
      }, intervalMs);
    };

    startTimer();

    const subscription = AppState.addEventListener('change', nextState => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (nextState === 'active' && prevState !== 'active') {
        startTimer();
      } else if (nextState !== 'active') {
        clearTimer();
      }
    });

    return () => {
      clearTimer();
      subscription.remove();
    };
  }, [enabled, intervalMs, runImmediately]);
}

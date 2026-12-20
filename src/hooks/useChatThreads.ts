import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CHAT_THREADS_POLL_INTERVAL_MS,
  ChatThread,
  getChatErrorMessage,
  getThreads,
  getTotalUnreadCount,
  markThreadRead,
} from '../api/chat';
import { useOptionalChat } from '../controllers/ChatContext';
import { usePolling } from './usePolling';

export interface UseChatThreadsOptions {
  enabled?: boolean;
}

export interface UseChatThreadsResult {
  threads: ChatThread[];
  totalUnread: number;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<ChatThread[]>;
  markRead: (threadId: string) => Promise<void>;
}

/**
 * Returns live chat threads + unread total from ChatProvider when mounted,
 * or falls back to local foreground-polled state when rendered standalone.
 */
export function useChatThreads({
  enabled = true,
}: UseChatThreadsOptions = {}): UseChatThreadsResult {
  const ctx = useOptionalChat();

  const [localThreads, setLocalThreads] = useState<ChatThread[]>([]);
  const [localLoading, setLocalLoading] = useState<boolean>(!ctx && enabled);
  const [localRefreshing, setLocalRefreshing] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const localThreadsRef = useRef(localThreads);
  localThreadsRef.current = localThreads;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchLocal = useCallback(async (silent = false): Promise<ChatThread[]> => {
    if (!silent) {
      if (localThreadsRef.current.length > 0) {
        setLocalRefreshing(true);
      } else {
        setLocalLoading(true);
      }
      setLocalError(null);
    }

    try {
      const list = await getThreads();
      if (mountedRef.current) {
        setLocalThreads(list);
        setLocalError(null);
        setLocalLoading(false);
        setLocalRefreshing(false);
      }
      return list;
    } catch (err) {
      if (mountedRef.current && !silent) {
        setLocalError(getChatErrorMessage(err));
        setLocalLoading(false);
        setLocalRefreshing(false);
      }
      return [];
    }
  }, []);

  // Refresh on focus when enabled
  useEffect(() => {
    if (!enabled) return;
    if (ctx) {
      ctx.refreshThreads({ silent: ctx.threads.length > 0 }).catch(() => {});
    } else {
      fetchLocal(false).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // Standalone fallback 60s foreground polling (ChatProvider polls when ctx exists)
  usePolling(
    () => fetchLocal(true),
    {
      intervalMs: CHAT_THREADS_POLL_INTERVAL_MS,
      enabled: !ctx && enabled,
      runImmediately: false,
    },
  );

  const localMarkRead = useCallback(async (threadId: string) => {
    if (!threadId) return;
    setLocalThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? { ...t, unreadCount: 0, isPriority: false }
          : t,
      ),
    );
    try {
      await markThreadRead(threadId);
    } catch {
      // Non-fatal
    }
  }, []);

  if (ctx) {
    return {
      threads: ctx.threads,
      totalUnread: ctx.totalUnread,
      loading: ctx.loading,
      refreshing: ctx.refreshing,
      error: ctx.error,
      refresh: () => ctx.refreshThreads({ silent: false }),
      markRead: ctx.markRead,
    };
  }

  return {
    threads: localThreads,
    totalUnread: getTotalUnreadCount(localThreads),
    loading: localLoading,
    refreshing: localRefreshing,
    error: localError,
    refresh: () => fetchLocal(false),
    markRead: localMarkRead,
  };
}

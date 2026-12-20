import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CHAT_THREADS_POLL_INTERVAL_MS,
  ChatMessage,
  ChatThread,
  getChatErrorMessage,
  getThreads,
  getTotalUnreadCount,
  markThreadRead,
} from '../api/chat';
import { usePolling } from '../hooks/usePolling';
import { useAuth } from './AuthContext';

export interface RefreshThreadsOptions {
  silent?: boolean;
}

export interface ChatContextValue {
  threads: ChatThread[];
  totalUnread: number;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refreshThreads: (options?: RefreshThreadsOptions) => Promise<ChatThread[]>;
  markRead: (threadId: string) => Promise<void>;
  updateThreadLastMessage: (threadId: string, message: ChatMessage) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { status, activeRole } = useAuth();
  const isSignedIn =
    status === 'signedIn' &&
    (activeRole === 'customer' || activeRole === 'vendor');

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const threadsRef = useRef(threads);
  threadsRef.current = threads;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshThreads = useCallback(
    async (options: RefreshThreadsOptions = {}): Promise<ChatThread[]> => {
      if (!isSignedIn) {
        return [];
      }
      if (inFlightRef.current && options.silent) {
        return threadsRef.current;
      }
      inFlightRef.current = true;
      const silent = Boolean(options.silent);
      if (mountedRef.current && !silent) {
        if (threadsRef.current.length > 0) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError(null);
      }

      try {
        const result = await getThreads();
        if (mountedRef.current) {
          setThreads(result);
          setError(null);
          setLoading(false);
          setRefreshing(false);
        }
        return result;
      } catch (err) {
        if (mountedRef.current && !silent) {
          setError(getChatErrorMessage(err));
          setLoading(false);
          setRefreshing(false);
        }
        return [];
      } finally {
        inFlightRef.current = false;
      }
    },
    [isSignedIn],
  );

  // Reset on sign-out or role change, fetch on sign-in
  useEffect(() => {
    if (!isSignedIn) {
      setThreads([]);
      setError(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    refreshThreads({ silent: false }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn, activeRole]);

  // Refresh thread list & unread badge every 60s while app is in foreground
  usePolling(
    () => {
      return refreshThreads({ silent: true });
    },
    {
      intervalMs: CHAT_THREADS_POLL_INTERVAL_MS,
      enabled: isSignedIn,
      runImmediately: false,
    },
  );

  const markRead = useCallback(async (threadId: string) => {
    if (!threadId) return;
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? { ...t, unreadCount: 0, isPriority: false }
          : t,
      ),
    );
    try {
      await markThreadRead(threadId);
    } catch {
      // Non-fatal; next threads refresh will reconcile unread count
    }
  }, []);

  const updateThreadLastMessage = useCallback(
    (threadId: string, message: ChatMessage) => {
      if (!threadId) return;
      const preview =
        message.text.trim() ||
        (message.attachments.length > 0
          ? `Sent ${message.attachments[0].name}`
          : '');
      if (!preview) return;
      setThreads(prev =>
        prev.map(t =>
          t.id === threadId
            ? {
                ...t,
                lastMessageId: message.id,
                message: preview,
                time: message.time || t.time,
                lastMessageAt: message.createdAt || t.lastMessageAt,
              }
            : t,
        ),
      );
    },
    [],
  );

  const totalUnread = useMemo(() => getTotalUnreadCount(threads), [threads]);

  const value = useMemo<ChatContextValue>(
    () => ({
      threads,
      totalUnread,
      loading,
      refreshing,
      error,
      refreshThreads,
      markRead,
      updateThreadLastMessage,
    }),
    [
      threads,
      totalUnread,
      loading,
      refreshing,
      error,
      refreshThreads,
      markRead,
      updateThreadLastMessage,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return ctx;
}

export function useOptionalChat(): ChatContextValue | null {
  return useContext(ChatContext);
}

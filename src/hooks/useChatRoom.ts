import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildLocalAttachmentPreviews,
  CHAT_POLL_INTERVAL_MS,
  ChatMessage,
  formatChatTime,
  getChatErrorMessage,
  getThreadMessages,
  markThreadRead,
  mergeAndDedupeMessages,
  sendMessage,
  validateChatAttachment,
} from '../api/chat';
import {
  pickCamera,
  pickDocument,
  PickedFile,
  pickImage,
} from '../api/upload';
import { useOptionalAuth } from '../controllers/AuthContext';
import { useOptionalChat } from '../controllers/ChatContext';
import { usePolling } from './usePolling';

export interface UseChatRoomOptions {
  threadId?: string | null;
  isFocused?: boolean;
  defaultRole?: 'customer' | 'vendor';
  initialMessages?: ChatMessage[];
  onMessagesRead?: (threadId: string) => void;
  onMessageSent?: (message: ChatMessage) => void;
}

export interface UseChatRoomResult {
  messages: ChatMessage[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  sendError: string | null;
  pendingAttachments: PickedFile[];
  sending: boolean;
  clearError: () => void;
  clearSendError: () => void;
  refresh: () => Promise<void>;
  send: (text: string, overrideAttachments?: PickedFile[]) => Promise<boolean>;
  retryMessage: (clientTempId: string) => Promise<void>;
  addAttachments: (files: PickedFile[]) => void;
  removeAttachment: (index: number) => void;
  pickFromCamera: () => Promise<void>;
  pickFromGallery: () => Promise<void>;
  pickFromDocuments: () => Promise<void>;
}

function getLatestServerMessageId(messages: ChatMessage[]): string | undefined {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg.status === 'sent' && !msg.id.startsWith('temp-')) {
      return msg.id;
    }
  }
  return undefined;
}

export function useChatRoom({
  threadId,
  isFocused = true,
  defaultRole,
  initialMessages = [],
  onMessagesRead,
  onMessageSent,
}: UseChatRoomOptions): UseChatRoomResult {
  const auth = useOptionalAuth();
  const user = auth?.user ?? null;
  const activeRole = auth?.activeRole ?? defaultRole ?? null;
  const chatCtx = useOptionalChat();

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [loading, setLoading] = useState<boolean>(Boolean(threadId));
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<PickedFile[]>([]);
  const [sendingCount, setSendingCount] = useState<number>(0);

  const mountedRef = useRef(true);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  const pollingInFlightRef = useRef(false);
  const retryingIdsRef = useRef<Set<string>>(new Set());
  const onMessagesReadRef = useRef(onMessagesRead);
  onMessagesReadRef.current = onMessagesRead;
  const onMessageSentRef = useRef(onMessageSent);
  onMessageSentRef.current = onMessageSent;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const notifyRead = useCallback(
    async (id: string) => {
      if (!id) return;
      if (chatCtx) {
        await chatCtx.markRead(id);
      } else {
        try {
          await markThreadRead(id);
        } catch {
          // Non-fatal
        }
      }
      onMessagesReadRef.current?.(id);
    },
    [chatCtx],
  );

  const loadHistory = useCallback(
    async (isRefresh = false) => {
      if (!threadId) {
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const list = await getThreadMessages(threadId, {
          limit: 50,
          currentUserId: user?.id,
          currentRole: activeRole,
        });
        if (!mountedRef.current) return;
        setMessages(prev => mergeAndDedupeMessages(prev, list));
        setLoading(false);
        setRefreshing(false);
        notifyRead(threadId);
      } catch (err) {
        if (!mountedRef.current) return;
        setError(getChatErrorMessage(err));
        setLoading(false);
        setRefreshing(false);
      }
    },
    [threadId, user?.id, activeRole, notifyRead],
  );

  useEffect(() => {
    if (!threadId) {
      setMessages(initialMessages);
      setLoading(false);
      setError(null);
      return;
    }
    setMessages([]);
    loadHistory(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  const pollNewMessages = useCallback(async () => {
    if (!threadId || !isFocused || pollingInFlightRef.current) {
      return;
    }
    pollingInFlightRef.current = true;
    try {
      const after = getLatestServerMessageId(messagesRef.current);
      const incoming = await getThreadMessages(threadId, {
        after,
        limit: 50,
        currentUserId: user?.id,
        currentRole: activeRole,
      });
      if (!mountedRef.current || incoming.length === 0) return;

      const existingIds = new Set(messagesRef.current.map(m => m.id));
      const genuinelyNew = incoming.filter(m => !existingIds.has(m.id));
      if (genuinelyNew.length === 0) return;

      setMessages(prev => mergeAndDedupeMessages(prev, genuinelyNew));

      const latest = genuinelyNew[genuinelyNew.length - 1];
      if (latest) {
        chatCtx?.updateThreadLastMessage(threadId, latest);
      }
      if (genuinelyNew.some(m => m.sender !== 'user')) {
        notifyRead(threadId);
      }
    } catch {
      // Background poll keeps existing messages without disrupting composer
    } finally {
      pollingInFlightRef.current = false;
    }
  }, [threadId, isFocused, user?.id, activeRole, chatCtx, notifyRead]);

  // 5-second foreground-only polling when room is focused
  usePolling(pollNewMessages, {
    intervalMs: CHAT_POLL_INTERVAL_MS,
    enabled: Boolean(threadId) && isFocused,
    runImmediately: false,
  });

  const addAttachments = useCallback((files: PickedFile[]) => {
    if (!files || files.length === 0) return;
    setSendError(null);
    const validFiles: PickedFile[] = [];
    for (const file of files) {
      try {
        validateChatAttachment(file);
        validFiles.push(file);
      } catch (err) {
        setSendError(getChatErrorMessage(err));
        return;
      }
    }
    if (validFiles.length > 0) {
      setPendingAttachments(prev => [...prev, ...validFiles]);
    }
  }, []);

  const removeAttachment = useCallback((index: number) => {
    setPendingAttachments(prev => prev.filter((_, idx) => idx !== index));
  }, []);

  const pickFromCamera = useCallback(async () => {
    setSendError(null);
    try {
      const files = await pickCamera({ quality: 0.7, maxWidth: 1600, maxHeight: 1600 });
      addAttachments(files);
    } catch (err) {
      setSendError(getChatErrorMessage(err));
    }
  }, [addAttachments]);

  const pickFromGallery = useCallback(async () => {
    setSendError(null);
    try {
      const files = await pickImage({
        allowMultiple: true,
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      addAttachments(files);
    } catch (err) {
      setSendError(getChatErrorMessage(err));
    }
  }, [addAttachments]);

  const pickFromDocuments = useCallback(async () => {
    setSendError(null);
    try {
      const files = await pickDocument({ allowMultiple: true });
      addAttachments(files);
    } catch (err) {
      setSendError(getChatErrorMessage(err));
    }
  }, [addAttachments]);

  const executeSend = useCallback(
    async (
      tempId: string,
      text: string,
      attachments: PickedFile[],
    ): Promise<boolean> => {
      if (!threadId) return false;
      setSendingCount(c => c + 1);
      try {
        const sent = await sendMessage(threadId, {
          text,
          attachments,
          currentUserId: user?.id,
          currentRole: activeRole,
        });
        if (!mountedRef.current) return true;
        setMessages(prev => {
          const withoutTemp = prev.filter(
            m => m.id !== tempId && m.clientTempId !== tempId,
          );
          return mergeAndDedupeMessages(withoutTemp, [sent]);
        });
        chatCtx?.updateThreadLastMessage(threadId, sent);
        onMessageSentRef.current?.(sent);
        return true;
      } catch (err) {
        if (!mountedRef.current) return false;
        const msg = getChatErrorMessage(err);
        setSendError(msg);
        setMessages(prev =>
          prev.map(m =>
            m.id === tempId || m.clientTempId === tempId
              ? { ...m, status: 'failed', errorMessage: msg }
              : m,
          ),
        );
        return false;
      } finally {
        if (mountedRef.current) {
          setSendingCount(c => Math.max(0, c - 1));
        }
      }
    },
    [threadId, user?.id, activeRole, chatCtx],
  );

  const send = useCallback(
    async (
      rawText: string,
      overrideAttachments?: PickedFile[],
    ): Promise<boolean> => {
      if (!threadId) return false;
      const trimmedText = rawText.trim();
      const attachmentsToSend = overrideAttachments ?? pendingAttachments;

      if (!trimmedText && attachmentsToSend.length === 0) {
        return false;
      }

      setSendError(null);
      for (const file of attachmentsToSend) {
        try {
          validateChatAttachment(file);
        } catch (err) {
          setSendError(getChatErrorMessage(err));
          return false;
        }
      }

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const optimistic: ChatMessage = {
        id: tempId,
        clientTempId: tempId,
        threadId,
        sender: 'user',
        senderId: user?.id ?? null,
        senderRole: activeRole ?? null,
        senderName: user?.name ?? null,
        text: trimmedText,
        attachments: buildLocalAttachmentPreviews(attachmentsToSend),
        createdAt: new Date().toISOString(),
        time: formatChatTime(new Date(), false),
        status: 'sending',
        localAttachments: attachmentsToSend,
      };

      if (!overrideAttachments) {
        setPendingAttachments([]);
      }
      setMessages(prev => [...prev, optimistic]);
      return executeSend(tempId, trimmedText, attachmentsToSend);
    },
    [
      threadId,
      pendingAttachments,
      user?.id,
      user?.name,
      activeRole,
      executeSend,
    ],
  );

  const retryMessage = useCallback(
    async (clientTempId: string) => {
      if (!threadId || retryingIdsRef.current.has(clientTempId)) {
        return;
      }
      const target = messagesRef.current.find(
        m => m.id === clientTempId || m.clientTempId === clientTempId,
      );
      if (!target || target.status === 'sending') {
        return;
      }

      retryingIdsRef.current.add(clientTempId);
      setSendError(null);
      setMessages(prev =>
        prev.map(m =>
          m.id === clientTempId || m.clientTempId === clientTempId
            ? { ...m, status: 'sending', errorMessage: undefined }
            : m,
        ),
      );

      try {
        await executeSend(
          clientTempId,
          target.text,
          target.localAttachments ?? [],
        );
      } finally {
        retryingIdsRef.current.delete(clientTempId);
      }
    },
    [threadId, executeSend],
  );

  return {
    messages,
    loading,
    refreshing,
    error,
    sendError,
    pendingAttachments,
    sending: sendingCount > 0,
    clearError: () => setError(null),
    clearSendError: () => setSendError(null),
    refresh: () => loadHistory(true),
    send,
    retryMessage,
    addAttachments,
    removeAttachment,
    pickFromCamera,
    pickFromGallery,
    pickFromDocuments,
  };
}

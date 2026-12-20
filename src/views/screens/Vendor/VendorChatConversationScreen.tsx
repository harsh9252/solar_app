import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageSourcePropType,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowLeft, Paperclip, RotateCw, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChatMessage as ApiChatMessage,
  ChatThread,
  makeMonogram,
} from '../../../api/chat';
import { useChatRoom } from '../../../hooks/useChatRoom';
import AuthImage from '../../components/common/AuthImage';
import {
  ChatMessageAttachments,
  PendingAttachmentsStrip,
} from '../../components/common/ChatMessageAttachments';
import StatusBanner from '../../components/common/StatusBanner';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const AVATAR_BORDER = '#E0DDD5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type VendorChatMessage = {
  id: string;
  sender: 'user' | 'customer';
  text: string;
};

export type VendorChatConversationScreenProps = {
  onBack?: () => void;
  threadId?: string;
  thread?: ChatThread;
  customerName?: string;
  customerTag?: string;
  customerAvatar?: ImageSourcePropType;
  customerAvatarUrl?: string | null;
  customerMonogram?: string;
  initialMessages?: VendorChatMessage[];
  isFocused?: boolean;
  onMessagesRead?: (threadId: string) => void;
};

export default function VendorChatConversationScreen({
  onBack,
  threadId,
  thread,
  customerName,
  customerTag,
  customerAvatar,
  customerAvatarUrl,
  customerMonogram,
  initialMessages = [],
  isFocused = true,
  onMessagesRead,
}: VendorChatConversationScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const initialHeightRef = useRef<number | null>(null);
  const currentHeightRef = useRef<number>(0);
  const keyboardOpenRef = useRef(false);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const [inputText, setInputText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);

  const resolvedThreadId = threadId ?? thread?.id;
  const resolvedCustomerName = customerName ?? thread?.name ?? 'Customer';
  const resolvedCustomerTag = customerTag ?? thread?.tag ?? 'Solar Project';
  const resolvedAvatarUrl = customerAvatarUrl ?? thread?.avatarUrl ?? null;
  const resolvedMonogram =
    customerMonogram ?? thread?.avatar ?? makeMonogram(resolvedCustomerName, 'ZB');

  const normalizedInitialMessages = useMemo<ApiChatMessage[]>(
    () =>
      initialMessages.map(msg => ({
        id: msg.id,
        threadId: resolvedThreadId ?? '',
        sender: msg.sender === 'user' ? 'user' : 'other',
        senderId: null,
        senderRole: msg.sender === 'user' ? 'vendor' : 'customer',
        senderName: null,
        text: msg.text,
        attachments: [],
        createdAt: null,
        time: '',
        status: 'sent',
      })),
    [initialMessages, resolvedThreadId],
  );

  const {
    messages,
    loading,
    refreshing,
    error,
    sendError,
    pendingAttachments,
    clearError,
    clearSendError,
    refresh,
    send,
    retryMessage,
    removeAttachment,
    pickFromCamera,
    pickFromGallery,
    pickFromDocuments,
  } = useChatRoom({
    threadId: resolvedThreadId,
    isFocused,
    defaultRole: 'vendor',
    initialMessages: normalizedInitialMessages,
    onMessagesRead,
  });

  /* Keep the input bar above the on-screen keyboard and keep the thread clear
     of it. On Android with `adjustResize` the window may already shrink, so only
     the remaining (uncovered) keyboard height is applied as bottom offset. */
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    let timer: ReturnType<typeof setTimeout> | null = null;
    const showSub = Keyboard.addListener('keyboardDidShow', event => {
      if (keyboardOpenRef.current) {
        return;
      }
      keyboardOpenRef.current = true;
      const kbHeight = event.endCoordinates.height;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        if (!keyboardOpenRef.current) {
          return;
        }
        const initialH = initialHeightRef.current;
        const currentH = currentHeightRef.current;
        const shrunkBy =
          initialH !== null ? Math.max(0, initialH - currentH) : 0;
        const needed = Math.max(0, kbHeight - shrunkBy);
        setAndroidKeyboardHeight(needed);
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 60);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      keyboardOpenRef.current = false;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      setAndroidKeyboardHeight(0);
    });
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [messages.length]);

  const handleSend = async () => {
    const trimmed = inputText.trim();
    if (!trimmed && pendingAttachments.length === 0) return;

    setInputText('');
    await send(trimmed);
  };

  const handleAttachFile = () => {
    Alert.alert('Add Attachment', 'Choose attachment source (max 10 MB)', [
      {
        text: 'Camera',
        onPress: () => {
          pickFromCamera().catch(() => {});
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickFromGallery().catch(() => {});
        },
      },
      {
        text: 'PDF / Document',
        onPress: () => {
          pickFromDocuments().catch(() => {});
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const canSend =
    Boolean(resolvedThreadId) &&
    (inputText.trim().length > 0 || pendingAttachments.length > 0);

  return (
    <View
      style={styles.root}
      onLayout={e => {
        const h = e.nativeEvent.layout.height;
        currentHeightRef.current = h;
        if (initialHeightRef.current === null) {
          initialHeightRef.current = h;
        }
      }}
    >
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER BLOCK (back button 36x36 radius 44 + profile image 44x44)
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color={INK_DARK} strokeWidth={2.4} />
        </Pressable>

        <View style={styles.avatarWrapper}>
          {resolvedAvatarUrl ? (
            <AuthImage
              source={{ uri: resolvedAvatarUrl }}
              style={styles.avatarImage}
              fallback={
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarFallbackText}>
                    {resolvedMonogram}
                  </Text>
                </View>
              }
            />
          ) : customerAvatar ? (
            <Image source={customerAvatar} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarFallbackText}>{resolvedMonogram}</Text>
            </View>
          )}
        </View>

        <View style={styles.headerInfoCol}>
          <Text style={styles.customerNameText} numberOfLines={1}>
            {resolvedCustomerName}
          </Text>
          <Text style={styles.customerTagText} numberOfLines={1}>
            {resolvedCustomerTag}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                refresh().catch(() => {});
              }}
              tintColor={GREEN}
              colors={[GREEN]}
            />
          }
        >
          {error ? (
            <View style={styles.bannerWrap}>
              <StatusBanner
                message={error}
                variant="error"
                onRetry={() => {
                  refresh().catch(() => {});
                }}
                onDismiss={clearError}
              />
            </View>
          ) : null}

          {sendError ? (
            <View style={styles.bannerWrap}>
              <StatusBanner
                message={sendError}
                variant="error"
                onDismiss={clearSendError}
              />
            </View>
          ) : null}

          {loading && messages.length === 0 ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={GREEN} />
              <Text style={styles.stateText}>Loading messages...</Text>
            </View>
          ) : messages.length === 0 && !error ? (
            <View style={styles.stateBox}>
              <Text style={styles.stateText}>
                No messages yet. Say hello to start the conversation.
              </Text>
            </View>
          ) : (
            messages.map(msg => {
              const isUser = msg.sender === 'user';
              const isSending = msg.status === 'sending';
              const isFailed = msg.status === 'failed';

              return (
                <View
                  key={msg.id}
                  style={[
                    styles.bubbleRow,
                    isUser ? styles.bubbleRowUser : styles.bubbleRowCustomer,
                  ]}
                >
                  <View
                    style={[
                      styles.bubble,
                      isUser ? styles.bubbleUser : styles.bubbleCustomer,
                      isSending && styles.bubbleSending,
                      isFailed && styles.bubbleFailed,
                    ]}
                  >
                    <ChatMessageAttachments
                      attachments={msg.attachments}
                      isOwnMessage={isUser}
                      isSent={msg.status === 'sent'}
                    />
                    {msg.text ? (
                      <Text
                        style={[
                          styles.bubbleText,
                          isUser
                            ? styles.bubbleTextUser
                            : styles.bubbleTextCustomer,
                          msg.attachments.length > 0 && styles.bubbleTextGap,
                        ]}
                      >
                        {msg.text}
                      </Text>
                    ) : null}
                  </View>

                  <View
                    style={[
                      styles.statusRow,
                      isUser ? styles.timestampUser : styles.timestampCustomer,
                    ]}
                  >
                    {isSending ? (
                      <>
                        <ActivityIndicator size="small" color={MUTED_GRAY} />
                        <Text style={styles.timestampText}>Sending...</Text>
                      </>
                    ) : isFailed ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Retry sending message"
                        onPress={() => {
                          retryMessage(msg.clientTempId || msg.id).catch(
                            () => {},
                          );
                        }}
                        style={styles.retryRow}
                      >
                        <RotateCw size={12} color="#B91C1C" strokeWidth={2.2} />
                        <Text style={styles.failedText}>
                          Failed · Tap to retry
                        </Text>
                      </Pressable>
                    ) : msg.time ? (
                      <Text style={styles.timestampText}>{msg.time}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        <PendingAttachmentsStrip
          attachments={pendingAttachments}
          onRemove={removeAttachment}
        />

        {/* ==================================================================
            2. BOTTOM INPUT BAR (message frame + send button)
           ================================================================== */}
        <View
          style={[
            styles.bottomInputBar,
            {
              paddingBottom:
                androidKeyboardHeight > 0
                  ? 10
                  : Math.max(insets.bottom, 16) + 6,
              marginBottom: androidKeyboardHeight,
            },
          ]}
        >
          <View
            style={[
              styles.typeMessageFrame,
              inputFocused && styles.typeMessageFrameFocused,
            ]}
          >
            <TextInput
              style={[styles.textInput, inputFocused && styles.textInputFocused]}
              placeholder="Type message here..."
              placeholderTextColor={
                inputFocused ? 'rgba(255, 255, 255, 0.75)' : '#9CA3AF'
              }
              value={inputText}
              onChangeText={setInputText}
              onFocus={() => {
                setInputFocused(true);
                setTimeout(() => {
                  scrollViewRef.current?.scrollToEnd({ animated: true });
                }, 80);
              }}
              onBlur={() => setInputFocused(false)}
              blurOnSubmit={false}
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />

            <Pressable
              accessibilityLabel="Attach file"
              accessibilityRole="button"
              hitSlop={8}
              onPress={handleAttachFile}
              style={({ pressed }) => [styles.attachBtn, pressed && styles.pressed]}
            >
              <Paperclip
                size={20}
                color={inputFocused ? '#FFFFFF' : '#6B7280'}
                strokeWidth={2}
              />
            </Pressable>
          </View>

          <Pressable
            accessibilityLabel="Send message"
            accessibilityRole="button"
            disabled={!canSend}
            onPress={handleSend}
            style={({ pressed }) => [
              styles.sendBtn,
              !canSend && styles.sendBtnDisabled,
              pressed && canSend && styles.pressed,
            ]}
          >
            <Send size={19} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardView: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  /* Back button box: width 36, height 36, radius 44, padding 10 */
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* Profile image: 44 x 44, radius 20, border 1px #E0DDD5 */
  avatarWrapper: {
    width: 44,
    height: 44,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AVATAR_BORDER,
    overflow: 'hidden',
    backgroundColor: '#F4F5F2',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 126, 62, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    color: GREEN,
    includeFontPadding: false,
  },
  headerInfoCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  customerNameText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  customerTagText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: GREEN,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 12,
  },

  bannerWrap: {
    marginBottom: 4,
  },
  stateBox: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  stateText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: MUTED_GRAY,
    textAlign: 'center',
  },

  bubbleRow: {
    maxWidth: '82%',
    gap: 4,
  },
  bubbleRowUser: {
    alignSelf: 'flex-end',
  },
  bubbleRowCustomer: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  bubbleUser: {
    backgroundColor: GREEN,
    borderTopRightRadius: 4,
  },
  bubbleCustomer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    borderTopLeftRadius: 4,
  },
  bubbleSending: {
    opacity: 0.72,
  },
  bubbleFailed: {
    borderWidth: 1.5,
    borderColor: '#DC2626',
  },
  bubbleText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bubbleTextGap: {
    marginTop: 8,
  },
  bubbleTextUser: {
    color: '#FFFFFF',
  },
  bubbleTextCustomer: {
    color: INK_DARK,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timestampText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    color: MUTED_GRAY,
  },
  failedText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 14,
    color: '#B91C1C',
  },
  timestampUser: {
    alignSelf: 'flex-end',
  },
  timestampCustomer: {
    alignSelf: 'flex-start',
  },

  bottomInputBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 12,
  },
  typeMessageFrame: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  /* Focused: border + background #007E3E, shadow 0 8 20 #007E3E29 */
  typeMessageFrameFocused: {
    borderColor: GREEN,
    backgroundColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
  textInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    color: MUTED_GRAY,
    padding: 0,
  },
  textInputFocused: {
    color: '#FFFFFF',
  },
  attachBtn: {
    padding: 4,
  },
  sendBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
});

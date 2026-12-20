import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Paperclip,
  RotateCw,
  Send,
  ShieldCheck,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatMessage as ApiChatMessage, ChatThread } from '../../../api/chat';
import { useChatRoom } from '../../../hooks/useChatRoom';
import AuthImage from '../../components/common/AuthImage';
import {
  ChatMessageAttachments,
  PendingAttachmentsStrip,
} from '../../components/common/ChatMessageAttachments';
import StatusBanner from '../../components/common/StatusBanner';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_EXTRABOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export type ChatMessage = ApiChatMessage;

export type ChatConversationScreenProps = {
  onBack?: () => void;
  onFinalizeVendor?: () => void;
  threadId?: string;
  thread?: ChatThread;
  vendorName?: string;
  vendorTag?: string;
  vendorAvatar?: string;
  vendorAvatarUrl?: string | null;
  priceEstimate?: string;
  subsidyEstimate?: string;
  isFocused?: boolean;
  onMessagesRead?: (threadId: string) => void;
};

export default function ChatConversationScreen({
  onBack,
  onFinalizeVendor,
  threadId,
  thread,
  vendorName,
  vendorTag,
  vendorAvatar,
  vendorAvatarUrl,
  priceEstimate,
  subsidyEstimate,
  isFocused = true,
  onMessagesRead,
}: ChatConversationScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const initialHeightRef = useRef<number | null>(null);
  const currentHeightRef = useRef<number>(0);
  const keyboardOpenRef = useRef(false);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const [inputText, setInputText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [estimateExpanded, setEstimateExpanded] = useState(false);

  const resolvedThreadId = threadId ?? thread?.id;
  const resolvedVendorName = vendorName ?? thread?.name ?? 'Solar Vendor';
  const resolvedVendorTag = vendorTag ?? thread?.tag ?? 'Solar Project';
  const resolvedVendorAvatar = vendorAvatar ?? thread?.avatar ?? 'ZB';
  const resolvedAvatarUrl = vendorAvatarUrl ?? thread?.avatarUrl ?? null;
  const resolvedPriceEstimate = priceEstimate ?? thread?.priceEstimate;
  const resolvedSubsidyEstimate = subsidyEstimate ?? thread?.subsidyEstimate;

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
    defaultRole: 'customer',
    onMessagesRead,
  });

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
          1. HEADER BLOCK (width: 390, height: 135, background: #FFFFFF, borderBottom: 1px solid #E5E5E5)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top + 10,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back trigger layout (background: #F4F5F2) */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backTrigger,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          {/* Avatar wrapper (width: 44, height: 44, radius: 22, background: #007E3E) */}
          <View style={styles.avatarWrapper}>
            {resolvedAvatarUrl ? (
              <AuthImage
                source={{ uri: resolvedAvatarUrl }}
                style={styles.avatarImage}
                fallback={
                  <Text style={styles.avatarText}>{resolvedVendorAvatar}</Text>
                }
              />
            ) : (
              <Text style={styles.avatarText}>{resolvedVendorAvatar}</Text>
            )}
          </View>

          {/* Vendor Info Column */}
          <View style={styles.headerInfoCol}>
            <Text style={styles.headerVendorName} numberOfLines={1}>
              {resolvedVendorName}
            </Text>
            <Text style={styles.headerVendorTag} numberOfLines={1}>
              {resolvedVendorTag}
            </Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 24 },
          ]}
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
          {/* ==================================================================
              2. TOP PINNED ESTIMATE CARD (only when server/prop data exists)
             ================================================================== */}
          {resolvedPriceEstimate ? (
            <View style={styles.estimateCard}>
              <View style={styles.estimateTopRow}>
                <Text style={styles.estimatePriceText}>
                  {resolvedPriceEstimate}
                </Text>

                <Pressable
                  accessibilityLabel={
                    estimateExpanded ? 'Collapse estimate' : 'Expand estimate'
                  }
                  accessibilityRole="button"
                  onPress={() => setEstimateExpanded(prev => !prev)}
                  style={({ pressed }) => [
                    styles.dropdownBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  {estimateExpanded ? (
                    <ChevronUp size={20} color="#6B7280" strokeWidth={2.2} />
                  ) : (
                    <ChevronDown size={20} color="#6B7280" strokeWidth={2.2} />
                  )}
                </Pressable>
              </View>

              {resolvedSubsidyEstimate ? (
                <Text style={styles.estimateSubsidyText}>
                  {resolvedSubsidyEstimate}
                </Text>
              ) : null}

              {estimateExpanded && (
                <View style={styles.expandedContent}>
                  {(thread?.panelBrand ||
                    thread?.inverterBrand ||
                    thread?.cableBrand) && (
                    <View style={styles.specsWrap}>
                      {thread?.panelBrand ? (
                        <View style={styles.specBadge}>
                          <Text style={styles.specBadgeLabel}>Panel: </Text>
                          <Text style={styles.specBadgeValue}>
                            {thread.panelBrand}
                          </Text>
                        </View>
                      ) : null}
                      {thread?.inverterBrand ? (
                        <View style={styles.specBadge}>
                          <Text style={styles.specBadgeLabel}>Inverter: </Text>
                          <Text style={styles.specBadgeValue}>
                            {thread.inverterBrand}
                          </Text>
                        </View>
                      ) : null}
                      {thread?.cableBrand ? (
                        <View style={styles.specBadge}>
                          <Text style={styles.specBadgeLabel}>Cable: </Text>
                          <Text style={styles.specBadgeValue}>
                            {thread.cableBrand}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  )}

                  {(thread?.warrantyLabel ||
                    thread?.installTimeLabel ||
                    thread?.financingAssist !== null) && (
                    <View style={styles.highlightsRow}>
                      {thread?.warrantyLabel ? (
                        <View style={styles.highlightItem}>
                          <ShieldCheck
                            size={18}
                            color={GREEN}
                            strokeWidth={2.2}
                          />
                          <Text style={styles.highlightText}>
                            {thread.warrantyLabel}
                          </Text>
                        </View>
                      ) : null}

                      {thread?.installTimeLabel ? (
                        <View style={styles.highlightItem}>
                          <Clock size={18} color={GREEN} strokeWidth={2.2} />
                          <Text style={styles.highlightText}>
                            {thread.installTimeLabel}
                          </Text>
                        </View>
                      ) : null}

                      {thread?.financingAssist ? (
                        <View style={styles.highlightItem}>
                          <CreditCard
                            size={18}
                            color={GREEN}
                            strokeWidth={2.2}
                          />
                          <Text style={styles.highlightText}>EMI available</Text>
                        </View>
                      ) : null}
                    </View>
                  )}

                  {onFinalizeVendor ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Finalize Vendor"
                      onPress={onFinalizeVendor}
                      style={({ pressed }) => [
                        styles.finalizeBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.finalizeBtnText}>Finalize Vendor</Text>
                    </Pressable>
                  ) : null}
                </View>
              )}
            </View>
          ) : null}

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

          {/* ==================================================================
              3. MESSAGES FLOW
             ================================================================== */}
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
            <View style={styles.messagesContainer}>
              {messages.map(msg => {
                const isUser = msg.sender === 'user';
                const isSending = msg.status === 'sending';
                const isFailed = msg.status === 'failed';

                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.messageGroup,
                      isUser
                        ? styles.messageGroupUser
                        : styles.messageGroupVendor,
                    ]}
                  >
                    {/* Message Bubble */}
                    <View
                      style={[
                        styles.bubble,
                        isUser ? styles.bubbleUser : styles.bubbleVendor,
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
                              : styles.bubbleTextVendor,
                            msg.attachments.length > 0 && styles.bubbleTextGap,
                          ]}
                        >
                          {msg.text}
                        </Text>
                      ) : null}
                    </View>

                    {/* Timestamp / Optimistic Status + Retry */}
                    <View
                      style={[
                        styles.statusRow,
                        isUser ? styles.timestampUser : styles.timestampVendor,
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
                          <RotateCw
                            size={12}
                            color="#B91C1C"
                            strokeWidth={2.2}
                          />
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
              })}
            </View>
          )}
        </ScrollView>

        <PendingAttachmentsStrip
          attachments={pendingAttachments}
          onRemove={removeAttachment}
        />

        {/* ==================================================================
            4. BOTTOM INPUT BAR (Type a message frame + Send button)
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
          {/* Input Frame: width 276 (flex: 1), height: 54, radius: 16, border #E5E5E5 */}
          <View
            style={[
              styles.typeMessageFrame,
              (inputFocused || inputText.length > 0) &&
                styles.typeMessageFrameFocused,
            ]}
          >
            <TextInput
              style={styles.textInput}
              placeholder="Type message here..."
              placeholderTextColor="#9CA3AF"
              value={inputText}
              onChangeText={setInputText}
              onFocus={() => {
                setInputFocused(true);
                setTimeout(() => {
                  scrollViewRef.current?.scrollToEnd({ animated: true });
                }, 80);
              }}
              onBlur={() => setInputFocused(false)}
              multiline={false}
              blurOnSubmit={false}
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />

            <Pressable
              accessibilityLabel="Attach file"
              accessibilityRole="button"
              hitSlop={8}
              onPress={handleAttachFile}
              style={({ pressed }) => [
                styles.attachBtn,
                pressed && styles.pressed,
              ]}
            >
              <Paperclip size={20} color="#6B7280" strokeWidth={2} />
            </Pressable>
          </View>

          {/* Send Button: width 50, height 50, radius 25, background #007E3E */}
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

  /* Header Block: width 390, background #FFFFFF, borderBottom 1px solid #E5E5E5 */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_LIGHT,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  /* Back trigger: background #F4F5F2 */
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Avatar wrapper: width 44, height 44, radius 22, background #007E3E */
  avatarWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: Platform.select<'700' | undefined>({
      ios: '700',
      default: undefined,
    }),
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Vendor Info in Header */
  headerInfoCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  /* GreenPower India: Manrope, Bold 700, 14px, color #3E3E3E */
  headerVendorName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_DARK,
  },
  /* Battery Storage - 5kW: Manrope, SemiBold 600, 12px, color #007E3E */
  headerVendorTag: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: GREEN,
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flexGrow: 1,
  },

  bannerWrap: {
    marginBottom: 12,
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

  /* Top Estimate Card */
  estimateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 18,
    marginBottom: 20,
    gap: 4,
  },
  estimateTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  estimatePriceText: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 32,
    lineHeight: 32,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  dropdownBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  estimateSubsidyText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: GREEN,
  },

  /* Expanded Content */
  expandedContent: {
    marginTop: 14,
    gap: 14,
  },
  specsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  specBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  specBadgeLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#6B7280',
  },
  specBadgeValue: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#000000',
  },
  highlightsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  highlightItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  highlightText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: INK_DARK,
  },
  finalizeBtn: {
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginTop: 2,
  },
  finalizeBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },

  /* Messages Flow */
  messagesContainer: {
    gap: 16,
  },
  messageGroup: {
    maxWidth: '82%',
    gap: 4,
  },
  messageGroupUser: {
    alignSelf: 'flex-end',
  },
  messageGroupVendor: {
    alignSelf: 'flex-start',
  },

  /* Bubbles */
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  bubbleUser: {
    backgroundColor: GREEN,
    borderTopRightRadius: 4,
  },
  bubbleVendor: {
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

  /* Bubble Texts */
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
  bubbleTextVendor: {
    color: INK_DARK,
  },

  /* Timestamps & Status */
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
  timestampVendor: {
    alignSelf: 'flex-start',
  },

  /* Bottom Input Bar: width 276 for input frame, send layout 50x50 */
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
  typeMessageFrameFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  textInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    color: INK_DARK,
    padding: 0,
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

import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
  Briefcase,
  FileText,
  Home,
  Search,
  User,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatThread } from '../../../api/chat';
import { useChatThreads } from '../../../hooks/useChatThreads';
import AuthImage from '../../components/common/AuthImage';
import ChatTabIcon from '../../components/common/ChatTabIcon';
import StatusBanner from '../../components/common/StatusBanner';
import VendorChatConversationScreen from './VendorChatConversationScreen';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_PRIORITY = 'rgba(0, 126, 62, 0.24)'; // #007E3E3D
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

type ChatFilter = 'All' | 'Ongoing' | 'Completed';

export type VendorChatItem = ChatThread;

export type VendorChatScreenProps = {
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateProfile?: () => void;
  onSelectChat?: (chat: VendorChatItem) => void;
  onSearch?: () => void;
  initialProjectCode?: string;
  initialThreadId?: string;
  onClearInitialTarget?: () => void;
  isFocused?: boolean;
};

export default function VendorChatScreen({
  onNavigateHome,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateProfile,
  onSelectChat,
  onSearch,
  initialProjectCode,
  initialThreadId,
  onClearInitialTarget,
  isFocused = true,
}: VendorChatScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<ChatFilter>('All');
  const [selectedChat, setSelectedChat] = useState<VendorChatItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const autoOpenedKeyRef = useRef<string | null>(null);

  const {
    threads,
    totalUnread,
    loading,
    refreshing,
    error,
    refresh,
    markRead,
  } = useChatThreads({
    enabled: isFocused && !selectedChat,
  });

  useEffect(() => {
    setBannerDismissed(false);
  }, [error]);

  useEffect(() => {
    const targetKey = initialThreadId || initialProjectCode;
    if (!targetKey) {
      autoOpenedKeyRef.current = null;
      return;
    }
    if (autoOpenedKeyRef.current === targetKey || threads.length === 0) {
      return;
    }
    const matched = threads.find(
      item =>
        (initialThreadId && item.id === initialThreadId) ||
        (initialProjectCode &&
          (item.projectCode === initialProjectCode ||
            item.projectId === initialProjectCode)),
    );
    if (matched) {
      autoOpenedKeyRef.current = targetKey;
      setSelectedChat(matched);
      markRead(matched.id);
    }
  }, [initialThreadId, initialProjectCode, threads, markRead]);

  if (selectedChat) {
    const liveThread =
      threads.find(item => item.id === selectedChat.id) ?? selectedChat;
    return (
      <VendorChatConversationScreen
        onBack={() => {
          setSelectedChat(null);
          onClearInitialTarget?.();
          refresh().catch(() => {});
        }}
        threadId={liveThread.id}
        thread={liveThread}
        customerName={liveThread.name}
        customerTag={liveThread.tag}
        customerAvatarUrl={liveThread.avatarUrl}
        customerMonogram={liveThread.avatar}
        isFocused={isFocused}
      />
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const baseChats =
    activeFilter === 'All'
      ? threads
      : threads.filter(item => item.category === activeFilter);
  const filteredChats = normalizedQuery
    ? baseChats.filter(item =>
        [item.name, item.tag, item.message, item.projectCode ?? '']
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : baseChats;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 127, background: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: insets.top + 10, height: 100 + insets.top },
        ]}
      >
        <Text style={styles.headerTitle}>Messages</Text>

        {searchOpen ? (
          <View style={styles.searchInline}>
            <View style={styles.searchIconBadge}>
              <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
            </View>
            <TextInput
              accessibilityLabel="Search messages"
              autoFocus
              onChangeText={setQuery}
              placeholder="Search messages"
              placeholderTextColor="#9A9A9A"
              style={styles.searchInput}
              value={query}
            />
            <Pressable
              accessibilityLabel="Close search"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                setQuery('');
                setSearchOpen(false);
              }}
            >
              <X size={14} color="#8F9188" strokeWidth={2.2} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityLabel="Search messages"
            accessibilityRole="button"
            onPress={() => {
              setSearchOpen(true);
              onSearch?.();
            }}
            style={({ pressed }) => [
              styles.searchBtnBox,
              pressed && styles.pressed,
            ]}
          >
            <Search size={16} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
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
            2. FILTER PILLS (All / Ongoing / Completed)
           ================================================================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
          style={styles.filterWrap}
        >
          {(['All', 'Ongoing', 'Completed'] as ChatFilter[]).map(tab => {
            const isActive = activeFilter === tab;
            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveFilter(tab)}
                style={({ pressed }) => [
                  isActive ? styles.filterPillActive : styles.filterPillInactive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isActive
                      ? styles.filterPillTextActive
                      : styles.filterPillTextInactive,
                  ]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {error && !bannerDismissed ? (
          <View style={styles.bannerWrap}>
            <StatusBanner
              message={error}
              variant="error"
              onRetry={() => {
                refresh().catch(() => {});
              }}
              onDismiss={() => setBannerDismissed(true)}
            />
          </View>
        ) : null}

        {/* ==================================================================
            3. MESSAGE CARDS LIST (priority row layout)
           ================================================================== */}
        {loading && threads.length === 0 ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color={GREEN} />
            <Text style={styles.stateSubtitle}>Loading conversations...</Text>
          </View>
        ) : filteredChats.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateTitle}>
              {normalizedQuery || activeFilter !== 'All'
                ? 'No matching conversations'
                : 'No messages yet'}
            </Text>
            <Text style={styles.stateSubtitle}>
              {normalizedQuery || activeFilter !== 'All'
                ? 'Try clearing your search or selecting All.'
                : 'Project chat opens automatically once a customer finalizes your bid.'}
            </Text>
          </View>
        ) : (
          <View style={styles.cardsList}>
            {filteredChats.map((item, index) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.tag}`}
                onPress={() => {
                  markRead(item.id);
                  setSelectedChat(item);
                  onSelectChat?.(item);
                }}
                style={({ pressed }) => [
                  styles.chatCard,
                  (index === 0 && item.unreadCount > 0) || item.isPriority
                    ? styles.chatCardPriority
                    : null,
                  pressed && styles.pressed,
                ]}
              >
                {/* Profile image (width: 44, height: 44, radius: 20, border #E0DDD5) */}
                <View style={styles.avatarWrapper}>
                  {item.avatarUrl ? (
                    <AuthImage
                      source={{ uri: item.avatarUrl }}
                      style={styles.avatarImage}
                      fallback={
                        <View style={styles.avatarFallback}>
                          <Text style={styles.avatarFallbackText}>
                            {item.avatar}
                          </Text>
                        </View>
                      }
                    />
                  ) : (
                    <View style={styles.avatarFallback}>
                      <Text style={styles.avatarFallbackText}>
                        {item.avatar}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Chat Info Column */}
                <View style={styles.chatInfoCol}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.customerNameText} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.timeText}>{item.time}</Text>
                  </View>

                  <Text style={styles.tagGreenText} numberOfLines={1}>
                    {item.tag}
                  </Text>

                  <View style={styles.cardBottomRow}>
                    <Text style={styles.snippetGrayText} numberOfLines={1}>
                      {item.message}
                    </Text>

                    {item.unreadCount > 0 ? (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadBadgeText}>
                          {item.unreadCount}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ==================================================================
          4. FLOATING BOTTOM NAVIGATION BAR (Chats active)
         ================================================================== */}
      <View style={[styles.bottomNav, { bottom: 12 + insets.bottom }]}>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Home"
          onPress={onNavigateHome}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <Home size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Jobs"
          onPress={onNavigateJobs}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <Briefcase size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Documents"
          onPress={onNavigateDocuments}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <FileText size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Chats"
          accessibilityState={{ selected: true }}
          style={styles.navItem}
        >
          <View style={styles.activePill}>
            <ChatTabIcon
              color={GREEN}
              size={20}
              strokeWidth={2.4}
              unreadCount={totalUnread}
            />
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Profile"
          onPress={onNavigateProfile}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <User size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  /* Header Block: width 390, height 127, background #111111 */
  headerBlock: {
    width: '100%',
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  /* Messages: Bricolage Grotesque Bold 24px, line-height 100% */
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  /* Search box: width 36, height 36, radius 44, padding 10 */
  searchBtnBox: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)', // #FFFFFF14
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInline: {
    flex: 1,
    marginLeft: 14,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 8,
  },
  searchIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    color: INK_DARK,
    paddingVertical: 0,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },

  /* Filter Pills */
  filterWrap: {
    marginBottom: 16,
    flexGrow: 0,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterPillActive: {
    height: 37,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 52,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  filterPillInactive: {
    height: 37,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 52,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  filterPillTextInactive: {
    color: MUTED_GRAY,
    fontWeight: '500',
  },

  bannerWrap: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  stateBox: {
    paddingHorizontal: 24,
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stateTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: INK_DARK,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: MUTED_GRAY,
    textAlign: 'center',
    lineHeight: 19,
  },

  /* Cards List */
  cardsList: {
    paddingHorizontal: 16,
    gap: 12,
  },

  /* Priority card: width 342, radius 13, border 1px, padding 16, gap 12 */
  chatCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 94,
    alignSelf: 'center',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, // #18221E0D
    shadowRadius: 12,
    elevation: 2,
    opacity: 1,
  },
  chatCardPriority: {
    borderColor: BORDER_PRIORITY,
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

  chatInfoCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  /* Card black text: Manrope Bold 700, 16px */
  customerNameText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    flex: 1,
    marginRight: 8,
    includeFontPadding: false,
  },
  timeText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  tagGreenText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  snippetGrayText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    flex: 1,
    marginRight: 6,
    includeFontPadding: false,
  },
  unreadBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 12,
    color: '#FFFFFF',
  },

  /* Floating bottom navigation bar */
  bottomNav: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    height: 38,
  },
  activePill: {
    width: 62,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

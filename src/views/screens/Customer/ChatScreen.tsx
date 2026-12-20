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
  Home,
  Plus,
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
import ChatConversationScreen from './ChatConversationScreen';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_PRIORITY = 'rgba(0, 126, 62, 0.24)'; // #007E3E3D
const AVATAR_BG = 'rgba(0, 126, 62, 0.07)'; // #007E3E12

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type ChatFilter = 'All' | 'Awaiting Bids' | 'Ongoing' | 'Completed';

export type ChatItem = ChatThread;

export type ChatScreenProps = {
  onNavigateHome?: () => void;
  onNavigateProjects?: () => void;
  onPostRequirement?: () => void;
  onSearch?: () => void;
  onSelectChat?: (chat: ChatItem) => void;
  onOpenProfile?: () => void;
  initialProjectCode?: string;
  initialThreadId?: string;
  onClearInitialTarget?: () => void;
  isFocused?: boolean;
};

export default function ChatScreen({
  onNavigateHome,
  onNavigateProjects,
  onPostRequirement,
  onSearch,
  onSelectChat,
  onOpenProfile,
  initialProjectCode,
  initialThreadId,
  onClearInitialTarget,
  isFocused = true,
}: ChatScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<ChatFilter>('All');
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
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
      <ChatConversationScreen
        onBack={() => {
          setSelectedChat(null);
          onClearInitialTarget?.();
          refresh().catch(() => {});
        }}
        threadId={liveThread.id}
        thread={liveThread}
        vendorName={liveThread.name}
        vendorTag={liveThread.tag}
        vendorAvatar={liveThread.avatar}
        vendorAvatarUrl={liveThread.avatarUrl}
        priceEstimate={liveThread.priceEstimate ?? undefined}
        subsidyEstimate={liveThread.subsidyEstimate ?? undefined}
        isFocused={isFocused}
      />
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filteredChats = (
    activeFilter === 'All'
      ? threads
      : threads.filter(item => item.category === activeFilter)
  ).filter(item =>
    normalizedQuery
      ? [item.name, item.tag, item.message, item.projectCode ?? '']
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)
      : true,
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 127, background: #111111)
         ================================================================== */}
      <View style={styles.headerBlock}>
        <View style={styles.header}>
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
                onSearch?.();
                setSearchOpen(true);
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
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 96 },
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
            2. FILTER PILLS ROW
           ================================================================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
          style={styles.filterWrap}
        >
          {/* "All" Pill */}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: activeFilter === 'All' }}
            onPress={() => setActiveFilter('All')}
            style={({ pressed }) => [
              activeFilter === 'All'
                ? styles.filterPillAllActive
                : styles.filterPillInactive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.filterPillText,
                activeFilter === 'All'
                  ? styles.filterPillTextActive
                  : styles.filterPillTextInactive,
              ]}
            >
              All
            </Text>
          </Pressable>

          {/* Other Filter Pills */}
          {(['Awaiting Bids', 'Ongoing', 'Completed'] as ChatFilter[]).map(
            tab => {
              const isActive = activeFilter === tab;
              return (
                <Pressable
                  key={tab}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setActiveFilter(tab)}
                  style={({ pressed }) => [
                    isActive
                      ? styles.filterPillOtherActive
                      : styles.filterPillInactive,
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
            },
          )}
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
            3. MESSAGES CARDS LIST (priority row layout)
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
                : 'Project chat opens automatically once you finalize a vendor.'}
            </Text>
          </View>
        ) : (
          <View style={styles.cardsList}>
            {filteredChats.map(item => (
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
                  item.isPriority && styles.chatCardPriority,
                  pressed && styles.pressed,
                ]}
              >
                {/* Avatar Wrapper (width: 44, height: 44, radius: 22, bg: #007E3E12) */}
                <View style={styles.avatarWrapper}>
                  {item.avatarUrl ? (
                    <AuthImage
                      source={{ uri: item.avatarUrl }}
                      style={styles.avatarImage}
                      fallback={
                        <Text style={styles.avatarText}>{item.avatar}</Text>
                      }
                    />
                  ) : (
                    <Text style={styles.avatarText}>{item.avatar}</Text>
                  )}
                </View>

                {/* Chat Info Column */}
                <View style={styles.chatInfoCol}>
                  {/* Top Row: Name + Time */}
                  <View style={styles.cardTopRow}>
                    <Text style={styles.vendorNameText} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.timeText}>{item.time}</Text>
                  </View>

                  {/* Middle Row: Green Tag */}
                  <Text style={styles.tagGreenText} numberOfLines={1}>
                    {item.tag}
                  </Text>

                  {/* Bottom Row: Message Snippet + Unread Badge */}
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
          4. FLOATING BOTTOM NAVIGATION BAR (Chats is Active)
         ================================================================== */}
      <View style={[styles.tabBar, { bottom: 12 + insets.bottom }]}>
        {/* Home */}
        <Pressable
          accessibilityLabel="Home"
          accessibilityRole="button"
          onPress={onNavigateHome}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <Home size={20} color="#8F9188" strokeWidth={1.9} />
        </Pressable>

        {/* My Projects */}
        <Pressable
          accessibilityLabel="My Projects"
          accessibilityRole="button"
          onPress={onNavigateProjects}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <Briefcase size={20} color="#8F9188" strokeWidth={1.9} />
        </Pressable>

        {/* Center Plus FAB */}
        <Pressable
          accessibilityLabel="Post a requirement"
          accessibilityRole="button"
          onPress={onPostRequirement}
          style={({ pressed }) => [styles.tabFab, pressed && styles.pressed]}
        >
          <Plus size={22} color="#FFFFFF" strokeWidth={2.8} />
        </Pressable>

        {/* Chats (ACTIVE TAB - 4th Item) */}
        <Pressable
          accessibilityLabel="Chats"
          accessibilityRole="button"
          accessibilityState={{ selected: true }}
          style={[styles.tabItem, styles.tabItemActive]}
        >
          <ChatTabIcon
            color={GREEN}
            size={20}
            strokeWidth={2.2}
            unreadCount={totalUnread}
          />
        </Pressable>

        {/* Profile */}
        <Pressable
          accessibilityLabel="Profile"
          accessibilityRole="button"
          onPress={onOpenProfile}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <User size={20} color="#8F9188" strokeWidth={1.9} />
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
    height: 127,
    backgroundColor: '#111111',
    justifyContent: 'flex-end',
    opacity: 1,
  },
  header: {
    width: '100%',
    height: 68,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingRight: 24,
    paddingBottom: 20,
    paddingLeft: 24,
    opacity: 1,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  searchIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007E3E',
  },
  searchInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    width: 192,
    minWidth: 192,
    maxWidth: 192,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    flex: 1,
    padding: 0,
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    includeFontPadding: false,
  },
  searchBtnBox: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)', // #FFFFFF14
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterPillAllActive: {
    height: 37,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  filterPillOtherActive: {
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

  /* Priority Row / Chat Card: width 342, height 91, gap 12, radius 13, padding 16 */
  chatCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 91,
    alignSelf: 'center',
    borderRadius: 13,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECECEC',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    opacity: 1,
  },
  chatCardPriority: {
    borderColor: BORDER_PRIORITY, // #007E3E3D
  },

  /* Avatar Wrapper: width 44, height 44, radius 22, bg #007E3E12 */
  avatarWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AVATAR_BG,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },

  /* Chat Info Column */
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

  /* Black Text Typography: Manrope, Bold 700, 14px, color #3E3E3E */
  vendorNameText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    flex: 1,
    marginRight: 8,
    includeFontPadding: false,
  },

  /* Grey Text Typography: Manrope, Medium 500, 12px, color #787A76 */
  timeText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },

  /* Green Text Typography: Manrope, SemiBold 600, 12px, color #007E3E */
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

  /* Snippet Grey Text */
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

  /* Unread Badge */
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
    color: '#FFFFFF',
    lineHeight: 12,
  },

  /* Floating Bottom Navigation Bar */
  tabBar: {
    position: 'absolute',
    alignSelf: 'center',
    width: 340,
    height: 64,
    backgroundColor: '#FFFFFFCC',
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    opacity: 1,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  tabItem: {
    width: 60,
    height: 38,
    borderRadius: 50,
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItemActive: {
    width: 60,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
    gap: 4,
  },
  tabFab: {
    width: 48,
    height: 48,
    borderRadius: 100,
    padding: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
});

import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  Text,
  View,
} from 'react-native';
import {
  BatteryCharging,
  Briefcase,
  Home,
  Plus,
  Search,
  X,
  SolarPanel,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getMyRequirements,
  RequirementSummary,
} from '../../../../api/requirements';
import { usePaged } from '../../../../hooks/usePaged';
import { getStatusStyle } from '../../../../utils/statusMap';
import PagedList from '../../../components/common/PagedList';
import ChatTabIcon from '../../../components/common/ChatTabIcon';
import OngoingScreen from './ongoingScreen';
import CompletedScreen from './completedScreen';

const GREEN = '#007E3E';
const DARK_TEXT = '#3E3E3E';
const MUTED = '#787A76';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

const MANROPE_MEDIUM_FONT = Platform.select({
  android: 'Manrope-Medium',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_MEDIUM_WEIGHT = Platform.select<'500' | undefined>({
  ios: '500',
  default: undefined,
});

type AwaitingBidsScreenProps = {
  onNavigateHome?: () => void;
  onPostRequirement?: () => void;
  onOpenRequests?: () => void;
  onOpenPending?: () => void;
  onOpenOngoing?: () => void;
  onOpenCompleted?: () => void;
  onOpenCancelled?: () => void;
  onOpenChats?: () => void;
  onOpenProfile?: () => void;
  onCardPress?: (project: RequirementSummary) => void;
};

export default function AwaitingBidsScreen({
  onNavigateHome,
  onPostRequirement,
  onOpenRequests,
  onOpenPending,
  onOpenOngoing,
  onOpenCompleted,
  onOpenCancelled,
  onOpenChats,
  onOpenProfile,
  onCardPress,
}: AwaitingBidsScreenProps) {
  const insets = useSafeAreaInsets();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const {
    items,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    refresh,
    loadMore,
  } = usePaged<RequirementSummary>(
    (page, limit, signal) =>
      getMyRequirements(
        {
          status: 'open_for_bidding',
          page,
          limit,
          search: debouncedQuery || undefined,
        },
        signal,
      ),
    { deps: [debouncedQuery] },
  );

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = normalizedQuery
    ? items.filter(item =>
        [item.title, item.propertyType, item.city, item.state, item.code]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : items;
  const filterScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [viewingOngoing, setViewingOngoing] = useState(false);
  const [viewingCompleted, setViewingCompleted] = useState(false);

  if (viewingCompleted) {
    return (
      <CompletedScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onOpenRequests={onOpenRequests}
        onOpenPending={onOpenPending}
        onOpenOngoing={() => {
          setViewingCompleted(false);
          setViewingOngoing(true);
        }}
        onOpenAwaitingBids={() => setViewingCompleted(false)}
        onOpenCancelled={onOpenCancelled}
      />
    );
  }

  if (viewingOngoing) {
    return (
      <OngoingScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onOpenRequests={onOpenRequests}
        onOpenPending={onOpenPending}
        onOpenAwaitingBids={() => setViewingOngoing(false)}
        onOpenCompleted={() => {
          setViewingOngoing(false);
          setViewingCompleted(true);
        }}
        onOpenCancelled={onOpenCancelled}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Header Block */}
      <View style={[styles.headerBlock, { paddingTop: insets.top }]}>
        {/* Header Action Row */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Projects</Text>
          {searchOpen ? (
            <View style={styles.searchInline}>
              <View style={styles.searchIconBadge}>
                <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <TextInput
                accessibilityLabel="Search projects"
                autoFocus
                onChangeText={setQuery}
                placeholder="Search projects"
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
              accessibilityLabel="Search projects"
              accessibilityRole="button"
              onPress={() => setSearchOpen(true)}
              style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}
            >
              <Search size={16} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          )}
        </View>


      </View>

      <PagedList
        data={visibleProjects}
        keyExtractor={item => item.id}
        loading={loading}
        refreshing={refreshing}
        loadingMore={loadingMore}
        hasMore={hasMore}
        error={error}
        onRefresh={refresh}
        onRetry={refresh}
        onLoadMore={loadMore}
        emptyText={
          normalizedQuery
            ? `No open requirements found for "${query.trim()}"`
            : 'No requirements currently open for bidding.'
        }
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <ScrollView
            ref={filterScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
            style={styles.filterWrap}
          >
            <Pressable
              accessibilityRole="button"
              onPress={onOpenRequests}
              style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
            >
              <Text style={styles.filterText}>Requests</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onOpenPending}
              style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
            >
              <Text style={styles.filterText}>Pending</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: true }}
              onLayout={(e) => {
                const x = e.nativeEvent.layout.x;
                filterScrollRef.current?.scrollTo({
                  x: Math.max(0, x - 16),
                  animated: false,
                });
              }}
              style={[styles.filterPill, styles.filterPillSelected]}
            >
              <Text style={[styles.filterText, styles.filterTextSelected]}>
                Awaiting Bids ({visibleProjects.length})
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (onOpenOngoing) {
                  onOpenOngoing();
                } else {
                  setViewingOngoing(true);
                }
              }}
              style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
            >
              <Text style={styles.filterText}>Ongoing</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (onOpenCompleted) {
                  onOpenCompleted();
                } else {
                  setViewingCompleted(true);
                }
              }}
              style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
            >
              <Text style={styles.filterText}>Completed</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onOpenCancelled}
              style={({ pressed }) => [styles.filterPill, pressed && styles.pressed]}
            >
              <Text style={styles.filterText}>Cancelled</Text>
            </Pressable>
          </ScrollView>
        }
        renderItem={({ item }) => {
          const isBattery = item.solutionTypes.some(s =>
            s.includes('battery'),
          );
          const propertyLabel =
            item.propertyType.charAt(0).toUpperCase() + item.propertyType.slice(1);
          const capacityLabel = item.capacityKw
            ? `${item.capacityKw} kW`
            : item.suggestedCapacityKw
              ? `${item.suggestedCapacityKw} kW`
              : 'Capacity TBD';
          const badge = getStatusStyle(item.status);
          return (
            <View style={styles.cardWrap}>
              <Pressable
                accessibilityRole="button"
                onPress={() => onCardPress?.(item)}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <View style={styles.cardAccent} />

                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <View style={styles.iconBox}>
                      {isBattery ? (
                        <BatteryCharging size={22} color="#153B73" strokeWidth={2} />
                      ) : (
                        <SolarPanel size={22} color="#153B73" strokeWidth={2} />
                      )}
                    </View>

                    <View style={styles.projectInfo}>
                      <Text style={styles.projectTitle}>{item.title}</Text>
                      <View style={styles.subtitleRow}>
                        <Text style={styles.projectSubtitle}>{capacityLabel}</Text>
                        <View style={styles.ellipseDot} />
                        <Text style={styles.projectSubtitle}>{propertyLabel}</Text>
                        {item.city ? (
                          <>
                            <View style={styles.ellipseDot} />
                            <Text style={styles.projectSubtitle}>{item.city}</Text>
                          </>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.cardBottom}>
                    <Text style={styles.bidsText}>
                      {item.bidsCount} bid{item.bidsCount === 1 ? '' : 's'} received · {item.code}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: badge.backgroundColor },
                      ]}
                    >
                      <Text style={[styles.statusBadgeText, { color: badge.color }]}>
                        {badge.label}
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            </View>
          );
        }}
      />

      {/* Floating Bottom Navigation Bar */}
      <View style={[styles.tabBar, { bottom: 12 + insets.bottom }]}>
        <Pressable
          accessibilityLabel="Home"
          accessibilityRole="button"
          onPress={onNavigateHome}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <Home size={20} color="#8F9188" strokeWidth={1.9} />
        </Pressable>

        <Pressable
          accessibilityLabel="My Projects"
          accessibilityRole="button"
          accessibilityState={{ selected: true }}
          style={[styles.tabItem, styles.tabItemActive]}
        >
          <Briefcase size={22} color={GREEN} strokeWidth={2.2} />
        </Pressable>

        <Pressable
          accessibilityLabel="Post a requirement"
          accessibilityRole="button"
          onPress={onPostRequirement}
          style={({ pressed }) => [styles.tabFab, pressed && styles.pressed]}
        >
          <Plus size={22} color="#FFFFFF" strokeWidth={2.8} />
        </Pressable>

        {/* Chats */}
        <Pressable
          accessibilityLabel="Chats"
          accessibilityRole="button"
          onPress={onOpenChats}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <ChatTabIcon color="#8F9188" size={20} strokeWidth={1.9} />
        </Pressable>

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
    backgroundColor: '#F7F7F7',
  },
  pressed: {
    opacity: 0.88,
  },

  /* Dark Header */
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
    gap: 16,
    paddingTop: 12,
    paddingRight: 20,
    paddingBottom: 20,
    paddingLeft: 20,
    opacity: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: 0,
    includeFontPadding: false,
    flexShrink: 0,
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
    flex: 1,
    maxWidth: 170,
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
  emptyText: {
    marginTop: 24,
    textAlign: 'center',
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
  },
  searchButton: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    opacity: 1,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },

  /* Filter Tabs */
  filterWrap: {
    marginBottom: 16,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterPillSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  filterText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* Cards */
  cardWrap: {
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  statusBadge: {
    borderRadius: 100,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
  },
  cardsList: {
    paddingHorizontal: 16,
    gap: 14,
  },
  card: {
    minHeight: 136,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 6,
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: '#153B73',
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  cardBody: {
    paddingLeft: 18,
    paddingRight: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#EAF1FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectInfo: {
    flex: 1,
    gap: 6,
  },
  projectTitle: {
    color: '#000000',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  ellipseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: MUTED,
    opacity: 1,
  },
  projectSubtitle: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E5E5E5',
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  biddersWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#E5E7EB',
  },
  avatarStack: {
    marginLeft: -8,
  },
  avatarBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 4,
    backgroundColor: '#E9EDF3',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadgeText: {
    color: '#33465E',
    fontFamily: 'Manrope',
    fontSize: 9,
    fontWeight: '700',
  },
  bidsText: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  amountText: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'right',
    includeFontPadding: false,
  },

  /* Bottom Navigation Bar */
  tabBar: {
    position: 'absolute',
    alignSelf: 'center',
    width: 340,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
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

import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  BatteryCharging,
  Briefcase,
  Home,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getMyRequirements,
  REQUIREMENT_STATUS_CHIPS,
  RequirementSummary,
} from '../../../../api/requirements';
import { usePaged } from '../../../../hooks/usePaged';
import { getStatusStyle } from '../../../../utils/statusMap';
import PagedList from '../../../components/common/PagedList';
import ChatTabIcon from '../../../components/common/ChatTabIcon';
import CompletedScreen from './completedScreen';
import PendingScreen from './PendingScreen';
import AwaitingBidsScreen from './AwaitingBidsScreen';
import OngoingScreen from './ongoingScreen';
import CancelledScreen from './CancelledScreen';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';
const PAGE = 16;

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

const MANROPE_SEMIBOLD_FONT = Platform.select({
  android: 'Manrope-SemiBold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

export type TabFilter =
  | 'requests'
  | 'pending'
  | 'awaitingBids'
  | 'ongoing'
  | 'completed'
  | 'cancelled';

export type ProjectItem = RequirementSummary;

export type RequestScreenProps = {
  initialTab?: TabFilter;
  onNavigateHome?: () => void;
  onPostRequirement?: () => void;
  onSearch?: () => void;
  onOpenPending?: () => void;
  onOpenAwaitingBids?: () => void;
  onOpenOngoing?: () => void;
  onOpenCompleted?: () => void;
  onOpenCancelled?: () => void;
  onOpenChats?: () => void;
  onOpenProfile?: () => void;
  onCardPress?: (project: RequirementSummary) => void;
  onOpenReview?: (project: RequirementSummary) => void;
  onOpenUnderReview?: (project: RequirementSummary) => void;
  onRepostRequirement?: (req: any) => void;
};

export default function RequestScreen({
  initialTab = 'requests',
  onNavigateHome,
  onPostRequirement,
  onSearch,
  onOpenPending,
  onOpenAwaitingBids,
  onOpenOngoing,
  onOpenCompleted,
  onOpenCancelled,
  onOpenChats,
  onOpenProfile,
  onCardPress,
  onOpenReview,
  onOpenUnderReview,
  onRepostRequirement,
}: RequestScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<TabFilter>(initialTab);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const {
    items: requirements,
    meta,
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
          status: statusFilter,
          page,
          limit,
          search: debouncedQuery || undefined,
        },
        signal,
      ),
    {
      enabled: activeFilter === 'requests',
      deps: [statusFilter, debouncedQuery],
    },
  );

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = normalizedQuery
    ? requirements.filter(item =>
        [item.title, item.propertyType, item.city, item.state, item.code, item.status]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : requirements;

  if (activeFilter === 'pending') {
    return (
      <PendingScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onOpenRequests={() => setActiveFilter('requests')}
        onOpenAwaitingBids={() => setActiveFilter('awaitingBids')}
        onOpenOngoing={() => setActiveFilter('ongoing')}
        onOpenCompleted={() => setActiveFilter('completed')}
        onOpenCancelled={() => setActiveFilter('cancelled')}
        onOpenChats={onOpenChats}
        onOpenProfile={onOpenProfile}
        onCardPress={onCardPress as any}
      />
    );
  }

  if (activeFilter === 'awaitingBids') {
    return (
      <AwaitingBidsScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onOpenRequests={() => setActiveFilter('requests')}
        onOpenPending={() => setActiveFilter('pending')}
        onOpenOngoing={() => setActiveFilter('ongoing')}
        onOpenCompleted={() => setActiveFilter('completed')}
        onOpenCancelled={() => setActiveFilter('cancelled')}
        onOpenChats={onOpenChats}
        onOpenProfile={onOpenProfile}
        onCardPress={onCardPress as any}
      />
    );
  }

  if (activeFilter === 'ongoing') {
    return (
      <OngoingScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onSearch={onSearch}
        onOpenRequests={() => setActiveFilter('requests')}
        onOpenPending={() => setActiveFilter('pending')}
        onOpenAwaitingBids={() => setActiveFilter('awaitingBids')}
        onOpenCompleted={() => setActiveFilter('completed')}
        onOpenCancelled={() => setActiveFilter('cancelled')}
        onOpenChats={onOpenChats}
        onOpenProfile={onOpenProfile}
        onCardPress={onCardPress as any}
      />
    );
  }

  if (activeFilter === 'completed') {
    return (
      <CompletedScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onSearch={onSearch}
        onOpenRequests={() => setActiveFilter('requests')}
        onOpenPending={() => setActiveFilter('pending')}
        onOpenAwaitingBids={() => setActiveFilter('awaitingBids')}
        onOpenOngoing={() => setActiveFilter('ongoing')}
        onOpenCancelled={() => setActiveFilter('cancelled')}
        onOpenChats={onOpenChats}
        onOpenProfile={onOpenProfile}
        onCardPress={onCardPress as any}
      />
    );
  }

  if (activeFilter === 'cancelled') {
    return (
      <CancelledScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onSearch={onSearch}
        onOpenRequests={() => setActiveFilter('requests')}
        onOpenPending={() => setActiveFilter('pending')}
        onOpenAwaitingBids={() => setActiveFilter('awaitingBids')}
        onOpenOngoing={() => setActiveFilter('ongoing')}
        onOpenCompleted={() => setActiveFilter('completed')}
        onOpenChats={onOpenChats}
        onOpenProfile={onOpenProfile}
        onCardPress={onCardPress as any}
        onRepostRequirement={onRepostRequirement}
      />
    );
  }

  const totalLabel =
    typeof meta.total === 'number' ? ` (${meta.total})` : '';

  const filterTabs: { key: TabFilter; label: string }[] = [
    { key: 'requests', label: `Requests${totalLabel}` },
    { key: 'pending', label: 'Pending' },
    { key: 'awaitingBids', label: 'Awaiting Bids' },
    { key: 'ongoing', label: 'Ongoing' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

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
            ? `No requirements found for "${query.trim()}"`
            : 'No requirements posted yet. Tap + to post your first requirement.'
        }
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Horizontal Filter Tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
              style={styles.filterWrap}
            >
              {filterTabs.map((tab) => {
                const isSelected = activeFilter === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      if (tab.key === 'pending' && onOpenPending) {
                        onOpenPending();
                        return;
                      }
                      if (tab.key === 'awaitingBids' && onOpenAwaitingBids) {
                        onOpenAwaitingBids();
                        return;
                      }
                      if (tab.key === 'ongoing' && onOpenOngoing) {
                        onOpenOngoing();
                        return;
                      }
                      if (tab.key === 'completed' && onOpenCompleted) {
                        onOpenCompleted();
                        return;
                      }
                      if (tab.key === 'cancelled' && onOpenCancelled) {
                        onOpenCancelled();
                        return;
                      }
                      setActiveFilter(tab.key);
                    }}
                    style={({ pressed }) => [
                      styles.filterPill,
                      isSelected && styles.filterPillSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        isSelected && styles.filterTextSelected,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Requirement Status Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.statusChipsScroll}
              style={styles.statusChipsWrap}
            >
              {REQUIREMENT_STATUS_CHIPS.map(chip => {
                const selected = statusFilter === chip.key;
                return (
                  <Pressable
                    key={chip.key}
                    accessibilityRole="button"
                    accessibilityLabel={`Filter by ${chip.label}`}
                    accessibilityState={{ selected }}
                    onPress={() => setStatusFilter(chip.key)}
                    style={({ pressed }) => [
                      styles.statusChip,
                      selected && styles.statusChipSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        selected && styles.statusChipTextSelected,
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => {
          const badge = getStatusStyle(item.status);
          const propertyLabel =
            item.propertyType.charAt(0).toUpperCase() + item.propertyType.slice(1);
          return (
            <View style={styles.cardWrap}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  if (onCardPress) {
                    onCardPress(item);
                  } else if (item.suggestedCapacityKw) {
                    onOpenReview?.(item);
                  } else {
                    onOpenUnderReview?.(item);
                  }
                }}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <View style={styles.cardAccent} />

                <View style={styles.cardContent}>
                  <View style={styles.iconBox}>
                    <BatteryCharging size={24} color="#F7BA47" strokeWidth={2} />
                  </View>

                  <View style={styles.projectInfo}>
                    <Text style={styles.projectTitle}>{item.title}</Text>
                    <View style={styles.subtitleRow}>
                      <Text style={styles.projectSubtitle}>{propertyLabel}</Text>
                      {item.city ? (
                        <>
                          <View style={styles.ellipseDot} />
                          <Text style={styles.projectSubtitle}>{item.city}</Text>
                        </>
                      ) : null}
                    </View>
                    <View style={styles.subtitleRow}>
                      <View style={styles.ellipseDot} />
                      <Text style={styles.projectSubtitle}>
                        ID: {item.code}
                      </Text>
                      {item.bidsCount > 0 ? (
                        <>
                          <View style={styles.ellipseDot} />
                          <Text style={styles.projectSubtitle}>
                            {item.bidsCount} bid{item.bidsCount > 1 ? 's' : ''}
                          </Text>
                        </>
                      ) : null}
                    </View>
                  </View>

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
              </Pressable>
            </View>
          );
        }}
      />

      {/* Floating Bottom Navigation Bar */}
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

        {/* My Projects (Active) */}
        <Pressable
          accessibilityLabel="My Projects"
          accessibilityRole="button"
          accessibilityState={{ selected: true }}
          style={[styles.tabItem, styles.tabItemActive]}
        >
          <Briefcase size={22} color={GREEN} strokeWidth={2.2} />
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

        {/* Chats */}
        <Pressable
          accessibilityLabel="Chats"
          accessibilityRole="button"
          onPress={onOpenChats}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <ChatTabIcon color="#8F9188" size={20} strokeWidth={1.9} />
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
    lineHeight: 28,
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
    color: MUTED,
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
    marginBottom: 10,
  },
  statusChipsWrap: {
    marginBottom: 14,
  },
  statusChipsScroll: {
    paddingHorizontal: PAGE,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusChipSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: GREEN,
  },
  statusChipText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: MUTED,
  },
  statusChipTextSelected: {
    color: GREEN,
    fontWeight: '700',
  },
  cardWrap: {
    paddingHorizontal: PAGE,
    marginBottom: 12,
  },
  filterScroll: {
    paddingHorizontal: PAGE,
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
    textTransform: 'capitalize',
    color: MUTED,
    includeFontPadding: false,
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* Cards List */
  cardsList: {
    paddingHorizontal: PAGE,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    position: 'relative',
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#FFA726',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF8E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectInfo: {
    flex: 1,
    gap: 4,
  },
  projectTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },
  statusBadge: {
    minWidth: 83,
    height: 22,
    borderRadius: 100,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    opacity: 1,
    backgroundColor: '#F7B53A26',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadgeText: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 11,
    lineHeight: 14,
    color: '#E09819',
    includeFontPadding: false,
  },
  capacityWrap: {
    alignItems: 'flex-end',
    gap: 6,
  },
  capacityLabel: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'right',
    includeFontPadding: false,
  },
  capacityValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: GREEN,
    textAlign: 'right',
    includeFontPadding: false,
  },

  /* Floating Bottom Navigation Bar */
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

import React, { useState } from 'react';
import {
  Image,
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
  Bookmark,
  Briefcase,
  ChevronRight,
  Clock,
  FileText,
  Home,
  MessageSquare,
  Plus,
  Search,
  Sun,
  User,
  X,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const BID_PROFILES = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
];

type OppType = 'new_request' | 'pending_bid' | 'bid_won' | 'bid_lost';
type FilterKey = 'All' | 'New' | 'Pending' | 'Won' | 'Lost';

interface MarketplaceOpportunity {
  id: string;
  type: OppType;
  badgeText: string;
  timeText: string;
  title: string;
  unit: string;
  city: string;
  bidLabel?: string;
  bidAmount?: string;
}

const OPPORTUNITIES: MarketplaceOpportunity[] = [
  {
    id: 'mp-1',
    type: 'new_request',
    badgeText: 'NEW REQUEST',
    timeText: 'Today',
    title: 'Solar Array - 10 kW',
    unit: '5 Unit',
    city: 'Chandigarh',
  },
  {
    id: 'mp-2',
    type: 'pending_bid',
    badgeText: 'PENDING BID',
    timeText: '2 Days Ago',
    title: 'Solar Array - 10 kW',
    unit: '5 Unit',
    city: 'Chandigarh',
    bidLabel: 'Your Bid:',
    bidAmount: '4.5 Lakh',
  },
  {
    id: 'mp-3',
    type: 'bid_won',
    badgeText: 'BID WON',
    timeText: '4 Days Ago',
    title: 'Solar Array - 10 kW',
    unit: '5 Unit',
    city: 'Chandigarh',
    bidLabel: 'Winning Bid:',
    bidAmount: '4.5 Lakh',
  },
  {
    id: 'mp-4',
    type: 'bid_lost',
    badgeText: 'BID LOST',
    timeText: '7 Days Ago',
    title: 'Solar Array - 10 kW',
    unit: '5 Unit',
    city: 'Chandigarh',
    bidLabel: 'Your Bid:',
    bidAmount: '4.5 Lakh',
  },
];

export interface MyMarketplaceScreenProps {
  onViewDetails?: (item: MarketplaceOpportunity) => void;
  onSubmitBid?: (item: MarketplaceOpportunity) => void;
  onViewProject?: (item: MarketplaceOpportunity) => void;
  onPressRequest?: () => void;
  onCompletedCardPress?: () => void;
  onCancelledCardPress?: () => void;
  onPostRequirement?: () => void;
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateChats?: () => void;
  onNavigateProfile?: () => void;
}

export default function MyMarketplaceScreen({
  onViewDetails,
  onSubmitBid,
  onViewProject,
  onPressRequest,
  onCompletedCardPress,
  onCancelledCardPress,
  onPostRequirement,
  onNavigateHome,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateChats,
  onNavigateProfile,
}: MyMarketplaceScreenProps) {
  const insets = useSafeAreaInsets();
  const [topTab, setTopTab] = useState<'new' | 'requests'>('new');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');
  const [requestFilter, setRequestFilter] = useState<'awaiting' | 'completed' | 'cancelled'>('awaiting');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});

  const toggleSave = (id: string) => {
    setSavedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredItems = OPPORTUNITIES.filter((item) => {
    if (activeFilter === 'New' && item.type !== 'new_request') return false;
    if (activeFilter === 'Pending' && item.type !== 'pending_bid') return false;
    if (activeFilter === 'Won' && item.type !== 'bid_won') return false;
    if (activeFilter === 'Lost' && item.type !== 'bid_lost') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filterChips: { key: FilterKey; label: string }[] = [
    { key: 'All', label: 'All' },
    { key: 'New', label: 'New (4)' },
    { key: 'Pending', label: 'Pending (4)' },
    { key: 'Won', label: 'Won (4)' },
    { key: 'Lost', label: 'Lost (4)' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Dark Header Block */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: Math.max(insets.top + 22, 34) },
        ]}
      >
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>My MarketPlace</Text>

          {searchOpen ? (
            <View style={styles.searchInline}>
              <View style={styles.searchIconBadge}>
                <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <TextInput
                accessibilityLabel="Search marketplace"
                autoFocus
                onChangeText={setSearchQuery}
                placeholder="Search opportunities"
                placeholderTextColor="#9A9A9A"
                style={styles.searchInput}
                value={searchQuery}
              />
              <Pressable
                accessibilityLabel="Close search"
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
              >
                <X size={14} color="#8F9188" strokeWidth={2.2} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search opportunities"
              onPress={() => setSearchOpen(true)}
              style={styles.searchBtnBox}
            >
              <Search size={15} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
          )}
        </View>

        {/* Segmented Switcher */}
        <View style={styles.segmentedTrack}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: topTab === 'new' }}
            onPress={() => setTopTab('new')}
            style={[
              styles.segmentedTab,
              topTab === 'new' && styles.segmentedTabActive,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                topTab === 'new' && styles.segmentedTextActive,
              ]}
            >
              New Opportunities
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: topTab === 'requests' }}
            onPress={() => setTopTab('requests')}
            style={[
              styles.segmentedTab,
              topTab === 'requests' && styles.segmentedTabActive,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                topTab === 'requests' && styles.segmentedTextActive,
              ]}
            >
              My Requests
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {topTab === 'requests'
            ? (
                [
                  { key: 'awaiting', label: 'Awaiting Bids (2)' },
                  { key: 'completed', label: 'Completed (1)' },
                  { key: 'cancelled', label: 'Cancelled (1)' },
                ] as const
              ).map((chip) => {
                const active = requestFilter === chip.key;
                return (
                  <Pressable
                    key={chip.key}
                    onPress={() => setRequestFilter(chip.key)}
                    style={[
                      styles.filterChip,
                      active ? styles.filterChipActive : styles.filterChipInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active
                          ? styles.filterChipTextActive
                          : styles.filterChipTextInactive,
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </Pressable>
                );
              })
            : filterChips.map((chip) => {
                const active = activeFilter === chip.key;
                return (
                  <Pressable
                    key={chip.key}
                    onPress={() => setActiveFilter(chip.key)}
                    style={[
                      styles.filterChip,
                      active ? styles.filterChipActive : styles.filterChipInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active
                          ? styles.filterChipTextActive
                          : styles.filterChipTextInactive,
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </Pressable>
                );
              })}
        </ScrollView>
      </View>

      {/* Cards List */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 100, 118) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {topTab === 'requests' ? (
          requestFilter === 'completed' ? (
            <Pressable
              accessibilityRole="button"
              onPress={onCompletedCardPress}
              style={({ pressed }) => [
                styles.requestCard,
                styles.completedCard,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.cardTitle}>Solar Roof -5kW</Text>
              <View style={styles.subtitleRow}>
                <Text style={styles.subtitleText}>4 Units</Text>
                <View style={styles.ellipseDot} />
                <Text style={styles.subtitleText}>Chandigarh</Text>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.completedMetaRow}>
                <View style={styles.completedDateCol}>
                  <Text style={styles.completedLabel}>Completed on</Text>
                  <Text style={styles.completedDate}>12 Aug 2026</Text>
                </View>
                <Text style={styles.completedPct}>100% Completed</Text>
              </View>

              <View style={styles.completedBar} />
            </Pressable>
          ) : requestFilter === 'cancelled' ? (
            <Pressable
              accessibilityRole="button"
              onPress={onCancelledCardPress}
              style={({ pressed }) => [
                styles.requestCard,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.cardTitle}>Solar Roof -5kW</Text>
              <View style={styles.subtitleRow}>
                <Text style={styles.subtitleText}>4 Units</Text>
                <View style={styles.ellipseDot} />
                <Text style={styles.subtitleText}>Chandigarh</Text>
              </View>
            </Pressable>
          ) : (
            [
              { id: 'req-1', title: 'Solar Roof -5kW', meta: '4 Units • Chandigarh • 2 Days Ago', price: '₹12,48,000' },
              { id: 'req-2', title: 'Solar Roof -5kW', meta: '4 Units • Chandigarh • 2 Days Ago', price: '₹12,48,000' },
            ].map((req) => (
            <Pressable
              key={req.id}
              onPress={onPressRequest}
              style={({ pressed }) => [styles.requestCard, pressed && styles.pressed]}
            >
              <Text style={styles.cardTitle}>{req.title}</Text>
              <Text style={styles.subtitleText}>{req.meta}</Text>

              <View style={styles.specChipsRow}>
                <View style={styles.specChip}>
                  <Zap size={12} color={GREEN} strokeWidth={2} />
                  <Text style={styles.specChipText}>Inverter (10)</Text>
                </View>
                <View style={styles.specChip}>
                  <Sun size={12} color={GREEN} strokeWidth={2} />
                  <Text style={styles.specChipText}>Rooftop Solar (2kWh)</Text>
                </View>
                <View style={styles.moreChip}>
                  <Text style={styles.moreChipText}>+2 more</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.reqBottomRow}>
                <View style={styles.avatarStack}>
                  <Image
                    source={{ uri: BID_PROFILES[0] }}
                    style={[styles.avatarImg, { zIndex: 2 }]}
                  />
                  <Image
                    source={{ uri: BID_PROFILES[1] }}
                    style={[styles.avatarImg, { zIndex: 1, marginLeft: -8 }]}
                  />
                  <View style={styles.bidsReceivedPill}>
                    <Text style={styles.bidsReceivedText}>+4 Bids Received</Text>
                  </View>
                </View>
                <Text style={styles.reqPriceText}>{req.price}</Text>
              </View>
            </Pressable>
          ))
          )
        ) : (
        filteredItems.map((item) => {
          const isNew = item.type === 'new_request';
          const isPending = item.type === 'pending_bid';
          const isWon = item.type === 'bid_won';

          return (
            <View key={item.id} style={styles.mainBidCard}>
              {/* Top Badge + Time Row */}
              <View style={styles.cardTopMetaRow}>
                <View
                  style={[
                    styles.statusBadge,
                    isNew && styles.badgeNew,
                    isPending && styles.badgePending,
                    isWon && styles.badgeWon,
                    item.type === 'bid_lost' && styles.badgeLost,
                  ]}
                >
                  {isWon && (
                    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 59 24" preserveAspectRatio="none">
                      <Defs>
                        <LinearGradient id="bidWonGrad" x1="1" y1="0" x2="0" y2="1">
                          <Stop offset="0.2" stopColor="#77C34B" />
                          <Stop offset="0.63" stopColor="#469319" />
                        </LinearGradient>
                      </Defs>
                      <Rect x="0" y="0" width="59" height="24" rx="14" fill="url(#bidWonGrad)" />
                    </Svg>
                  )}
                  <Text
                    style={[
                      styles.statusBadgeText,
                      isNew && styles.badgeTextNew,
                      isPending && styles.badgeTextPending,
                      (isWon || item.type === 'bid_lost') && styles.badgeTextWhite,
                    ]}
                  >
                    {item.badgeText}
                  </Text>
                </View>

                <View style={styles.timePill}>
                  <Clock size={12} color={GREEN} strokeWidth={2} />
                  <Text style={styles.timeText}>{item.timeText}</Text>
                </View>
              </View>

              {/* Title + Subtitle + Optional Avatars */}
              <View style={styles.titleRow}>
                <View style={styles.titleCol}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <View style={styles.subtitleRow}>
                    <Text style={styles.subtitleText}>{item.unit}</Text>
                    <View style={styles.ellipseDot} />
                    <Text style={styles.subtitleText}>{item.city}</Text>
                  </View>
                </View>

                {isNew && (
                  <View style={styles.avatarStack}>
                    <Image
                      source={{ uri: BID_PROFILES[0] }}
                      style={[styles.avatarImg, { zIndex: 2 }]}
                    />
                    <Image
                      source={{ uri: BID_PROFILES[1] }}
                      style={[styles.avatarImg, { zIndex: 1, marginLeft: -8 }]}
                    />
                    <View style={styles.bidsBadge}>
                      <Text style={styles.bidsBadgeText}>+4 bids</Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Spec Chips for New Request */}
              {isNew ? (
                <View style={styles.specChipsRow}>
                  <View style={styles.specChip}>
                    <Zap size={12} color={GREEN} strokeWidth={2} />
                    <Text style={styles.specChipText}>Inverter (10)</Text>
                  </View>
                  <View style={styles.specChip}>
                    <Sun size={12} color={GREEN} strokeWidth={2} />
                    <Text style={styles.specChipText}>Rooftop Solar (2kWh)</Text>
                  </View>
                  <View style={styles.moreChip}>
                    <Text style={styles.moreChipText}>+2 more</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.bidInfoRow}>
                  {isPending && (
                    <View style={styles.avatarStack}>
                      <Image
                        source={{ uri: BID_PROFILES[0] }}
                        style={[styles.avatarImg, { zIndex: 2 }]}
                      />
                      <Image
                        source={{ uri: BID_PROFILES[1] }}
                        style={[styles.avatarImg, { zIndex: 1, marginLeft: -8 }]}
                      />
                      <View style={styles.bidsBadge}>
                        <Text style={styles.bidsBadgeText}>+4 bids</Text>
                      </View>
                    </View>
                  )}
                  <View style={styles.bidAmountWrap}>
                    <Text style={styles.bidLabelText}>{item.bidLabel} </Text>
                    <Text
                      style={[
                        styles.bidValueText,
                        isWon && { color: GREEN },
                      ]}
                    >
                      {item.bidAmount}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.cardDivider} />

              {/* Bottom Action Row */}
              {isNew ? (
                <View style={styles.actionRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="View Details"
                    onPress={() => onViewDetails?.(item)}
                    style={({ pressed }) => [
                      styles.viewDetailsBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.viewDetailsText}>View Details</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Submit Bid"
                    onPress={() => onSubmitBid?.(item)}
                    style={({ pressed }) => [
                      styles.submitBidBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.submitBidText}>Submit Bid</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Save opportunity"
                    onPress={() => toggleSave(item.id)}
                    style={({ pressed }) => [
                      styles.saveBadgeBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Bookmark
                      size={14}
                      color="#F7B53A"
                      fill={savedMap[item.id] ? '#F7B53A' : 'transparent'}
                      strokeWidth={2}
                    />
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isWon ? 'View Project' : 'View Details'}
                  onPress={() =>
                    isWon ? onViewProject?.(item) : onViewDetails?.(item)
                  }
                  style={({ pressed }) => [
                    styles.fullActionBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.fullActionText}>
                    {isWon ? 'View Project' : 'View Details'}
                  </Text>
                  <ChevronRight size={16} color="#FFFFFF" strokeWidth={2.2} />
                </Pressable>
              )}
            </View>
          );
        })
        )}
      </ScrollView>

      {/* Floating + FAB */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Post a New Requirement"
        onPress={onPostRequirement}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(insets.bottom + 84, 96) },
          pressed && styles.pressed,
        ]}
      >
        <Plus size={24} color="#FFFFFF" strokeWidth={2.5} />
      </Pressable>

      {/* Floating Bottom Navigation */}
      <View
        style={[
          styles.bottomNav,
          { bottom: Math.max(insets.bottom + 12, 20) },
        ]}
      >
        <Pressable accessibilityRole="tab" onPress={onNavigateHome} style={styles.navItem}>
          <Home size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: true }}
          onPress={onNavigateJobs}
          style={styles.activePill}
        >
          <Briefcase size={20} color={GREEN} strokeWidth={2.2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateDocuments} style={styles.navItem}>
          <FileText size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateChats} style={styles.navItem}>
          <MessageSquare size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateProfile} style={styles.navItem}>
          <User size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  pressed: {
    opacity: 0.8,
  },
  headerBlock: {
    width: 390,
    maxWidth: '100%',
    minHeight: 170,
    alignSelf: 'center',
    backgroundColor: '#141414',
    paddingHorizontal: 24,
    paddingBottom: 16,
    justifyContent: 'flex-end',
    gap: 14,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    color: '#FFFFFF',
  },
  searchBtnBox: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    backgroundColor: '#FFFFFF14',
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
    color: '#141414',
    paddingVertical: 0,
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF1A',
    borderRadius: 6,
    padding: 4,
    gap: 4,
  },
  segmentedTab: {
    flex: 1,
    height: 31,
    borderRadius: 4,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentedText: {
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Medium',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontWeight: Platform.select<'500' | undefined>({
      ios: '500',
      default: undefined,
    }),
    fontSize: 16,
    textAlign: 'center',
    color: '#D1D5DB',
  },
  segmentedTextActive: {
    color: '#141414',
    fontWeight: '700',
  },
  filterWrap: {
    paddingVertical: 12,
  },
  filterContent: {
    paddingHorizontal: 24,
    gap: 8,
  },
  filterChip: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: GREEN,
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
  },
  filterChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipTextInactive: {
    color: '#787A76',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 14,
  },
  mainBidCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 168,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 12,
    gap: 8,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  cardTopMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    minWidth: 87,
    height: 24,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeNew: {
    backgroundColor: '#E8F5E9',
  },
  badgePending: {
    backgroundColor: '#FFF1D6',
  },
  badgeWon: {
    width: 59,
    minWidth: 59,
    height: 24,
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 8,
    overflow: 'hidden',
    backgroundColor: '#469319',
  },
  badgeLost: {
    width: 61,
    minWidth: 61,
    height: 24,
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: '#F7B53A',
  },
  statusBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  badgeTextNew: {
    color: GREEN,
  },
  badgeTextPending: {
    color: '#D97706',
  },
  badgeTextWhite: {
    color: '#FFFFFF',
  },
  timePill: {
    minWidth: 69,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#3E3E3E0F',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  timeText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: '#3E3E3E',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleCol: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subtitleText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  ellipseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#787A76',
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarImg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  bidsBadge: {
    width: 47,
    height: 24,
    marginLeft: -6,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    backgroundColor: '#F7B53A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidsBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#FFFFFF',
  },
  specChipsRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    gap: 4,
  },
  specChip: {
    height: 24,
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 26,
    backgroundColor: '#007E3E1A',
    flexDirection: 'row',
    alignItems: 'center',
  },
  specChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    color: GREEN,
  },
  moreChip: {
    width: 61,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreChipText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#FFFFFF',
  },
  bidInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  bidAmountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bidLabelText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  bidValueText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    color: '#3E3E3E',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  viewDetailsBtn: {
    width: 103,
    height: 32,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: GREEN,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: GREEN,
  },
  submitBidBtn: {
    flex: 1,
    height: 32,
    borderRadius: 100,
    backgroundColor: GREEN,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBidText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  saveBadgeBtn: {
    width: 32,
    height: 32,
    borderRadius: 100,
    padding: 8,
    borderWidth: 0.8,
    borderColor: '#F7B53A',
    backgroundColor: '#FFF1D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullActionBtn: {
    width: 310,
    maxWidth: '100%',
    height: 32,
    alignSelf: 'center',
    borderRadius: 100,
    backgroundColor: GREEN,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fullActionText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#FFFFFF',
  },
  fab: {
    position: 'absolute',
    right: 24,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 998,
  },
  bottomNav: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
    paddingHorizontal: 16,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 10,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  reqBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bidsReceivedPill: {
    marginLeft: -6,
    minWidth: 96,
    paddingHorizontal: 6,
    height: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#007E3E',
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidsReceivedText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: GREEN,
  },
  reqPriceText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    textAlign: 'right',
    color: '#141414',
  },
  completedCard: {
    minHeight: 143,
    padding: 16,
    gap: 12,
  },
  completedMetaRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  completedDateCol: {
    gap: 2,
  },
  completedLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  completedDate: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#3E3E3E',
  },
  completedPct: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
  },
  completedBar: {
    width: 302,
    maxWidth: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
  },
});

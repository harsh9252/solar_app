import React, { useState, useEffect } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  ArrowLeft,
  Search,
  Clock,
  Bookmark,
  ChevronRight,
  Home,
  Briefcase,
  FileText,
  MessageSquare,
  User,
  X,
} from 'lucide-react-native';
import AMCScreen from './AMC';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const INK_DARK = '#141414';
const TEXT_MUTED = '#787A76';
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

const BRICOLAGE_MEDIUM_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_MEDIUM_WEIGHT = Platform.select<'500' | undefined>({
  ios: '500',
  default: undefined,
});

// Real profile pictures for avatar stacks
const AVATAR_URLS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
];

export type OpportunityItem = {
  id: string;
  title: string;
  subtitle: string;
  type: 'new_request' | 'pending' | 'won' | 'lost';
  pendingStatus?: 'approval_pending' | 'approved';
  timeBadge: string;
  category: 'new_jobs' | 'amc';
  bidsCount?: number;
  yourBid?: string;
  winningBid?: string;
  saved?: boolean;
};

const INITIAL_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'opp-1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    type: 'new_request',
    timeBadge: 'Today',
    category: 'new_jobs',
    bidsCount: 4,
    saved: true,
  },
  {
    id: 'opp-2a',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    type: 'pending',
    pendingStatus: 'approval_pending',
    timeBadge: '2 Days Ago',
    category: 'new_jobs',
    bidsCount: 4,
    yourBid: '4.5 Lakh',
    saved: false,
  },
  {
    id: 'opp-2b',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    type: 'pending',
    pendingStatus: 'approved',
    timeBadge: '2 Days Ago',
    category: 'new_jobs',
    bidsCount: 4,
    yourBid: '4.5 Lakh',
    saved: false,
  },
  {
    id: 'opp-3',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    type: 'won',
    timeBadge: '4 Days Ago',
    category: 'new_jobs',
    winningBid: '4.5 Lakh',
    saved: false,
  },
  {
    id: 'opp-4',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    type: 'lost',
    timeBadge: '7 Days Ago',
    category: 'new_jobs',
    yourBid: '4.5 Lakh',
    saved: false,
  },
  {
    id: 'opp-5',
    title: 'AMC Solar System - 15 kW',
    subtitle: '15 kW • Commercial • Mohali',
    type: 'new_request',
    timeBadge: 'Today',
    category: 'amc',
    bidsCount: 3,
    saved: false,
  },
  {
    id: 'opp-6',
    title: 'Annual Maintenance - 8 kW',
    subtitle: '8 kW • Residential • Panchkula',
    type: 'pending',
    pendingStatus: 'approval_pending',
    timeBadge: '1 Day Ago',
    category: 'amc',
    bidsCount: 2,
    yourBid: '45,000 / yr',
    saved: true,
  },
];

export type NewJobsScreenProps = {
  initialFilter?: 'All' | 'New' | 'Pending' | 'Won' | 'Lost';
  initialTab?: 'new_jobs' | 'amc';
  showBackButton?: boolean;
  onBack?: () => void;
  onTabChange?: (tab: 'new_jobs' | 'amc') => void;
  onFilterChange?: (filter: 'All' | 'New' | 'Pending' | 'Won' | 'Lost') => void;
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateChats?: () => void;
  onNavigateProfile?: () => void;
  onViewDetails?: (item: OpportunityItem) => void;
  onSubmitBid?: (item: OpportunityItem) => void;
  onViewProject?: (item: OpportunityItem) => void;
};

export default function NewJobsScreen({
  initialFilter = 'All',
  initialTab = 'new_jobs',
  showBackButton = false,
  onBack,
  onTabChange,
  onFilterChange,
  onNavigateHome,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateChats,
  onNavigateProfile,
  onViewDetails,
  onSubmitBid,
  onViewProject,
}: NewJobsScreenProps) {
  const insets = useSafeAreaInsets();
  const [topTab, setTopTab] = useState<'new_jobs' | 'amc'>(initialTab);
  const [activeFilter, setActiveFilter] = useState<'All' | 'New' | 'Pending' | 'Won' | 'Lost'>(initialFilter);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBottomTab, setActiveBottomTab] = useState<'home' | 'jobs' | 'docs' | 'chats' | 'profile'>('jobs');
  const [savedItems, setSavedItems] = useState<Record<string, boolean>>({
    'opp-1': true,
    'opp-6': true,
  });

  useEffect(() => {
    if (initialFilter && initialFilter !== activeFilter) {
      setActiveFilter(initialFilter);
    }
  }, [initialFilter]);

  useEffect(() => {
    if (initialTab && initialTab !== topTab) {
      setTopTab(initialTab);
      if (initialTab === 'amc') {
        setActiveFilter('All');
      }
    }
  }, [initialTab]);

  if (topTab === 'amc') {
    return (
      <AMCScreen
        initialFilter={activeFilter}
        onFilterChange={(filter) => {
          setActiveFilter(filter);
          onFilterChange?.(filter);
        }}
        showBackButton={showBackButton}
        onBack={onBack}
        onTabChange={(tab) => {
          setTopTab(tab);
          onTabChange?.(tab);
        }}
        onNavigateHome={onNavigateHome}
        onNavigateJobs={onNavigateJobs}
        onNavigateDocuments={onNavigateDocuments}
        onNavigateChats={onNavigateChats}
        onNavigateProfile={onNavigateProfile}
        onViewDetails={onViewDetails}
        onSubmitBid={onSubmitBid}
        onViewProject={onViewProject}
      />
    );
  }

  const toggleSave = (id: string) => {
    setSavedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter chips configuration
  const filterChips = [
    { key: 'All', label: 'All' },
    { key: 'New', label: 'New (4)' },
    { key: 'Pending', label: 'Pending (4)' },
    { key: 'Won', label: 'Won (4)' },
    { key: 'Lost', label: 'Lost' },
  ] as const;

  // Filter items by category (New Jobs vs AMC), filter chip, and search query
  const filteredOpportunities = INITIAL_OPPORTUNITIES.filter((item) => {
    if (item.category !== topTab) return false;

    if (activeFilter === 'New' && item.type !== 'new_request') return false;
    if (activeFilter === 'Pending' && item.type !== 'pending') return false;
    if (activeFilter === 'Won' && item.type !== 'won') return false;
    if (activeFilter === 'Lost' && item.type !== 'lost') return false;

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    }

    return true;
  });

  return (
    <View style={styles.root}>
      {/* ==================================================================
          1. BLACK HEADER FRAME (width: 390, height: 170, bg: #111111)
         ================================================================== */}
      <View style={[styles.headerFrame, { paddingTop: insets.top }]}>
        {/* Top Header Row: Back button, Title & Search Button */}
        <View style={styles.headerTopRow}>
          <View style={styles.headerLeftGroup}>
            {showBackButton && onBack && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={onBack}
                style={styles.backBtnBox}
              >
                <ArrowLeft size={16} color="#FFFFFF" strokeWidth={2.4} />
              </Pressable>
            )}
            <Text style={styles.headerTitle}>My Opportunities</Text>
          </View>

          {searchOpen ? (
            <View style={styles.searchInline}>
              <View style={styles.searchIconBadge}>
                <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <TextInput
                accessibilityLabel="Search opportunities"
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
              <Search size={14} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          )}
        </View>

        {/* Segmented Switcher: New Jobs (167x31) & AMC (167x31) */}
        <View style={styles.segmentedTabsContainer}>
          {/* Tab 1: New Jobs */}
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="New Jobs tab"
            onPress={() => setTopTab('new_jobs')}
            style={[
              styles.segmentTab,
              styles.newJobSegment,
              topTab === 'new_jobs' ? styles.segmentTabActive : styles.segmentTabInactive,
            ]}
          >
            <Text
              style={[
                styles.segmentTabText,
                topTab === 'new_jobs' ? styles.segmentTabTextActive : styles.segmentTabTextInactive,
              ]}
            >
              New Jobs
            </Text>
          </Pressable>

          {/* Tab 2: AMC */}
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="AMC tab"
            onPress={() => {
              setActiveFilter('All');
              onFilterChange?.('All');
              setTopTab('amc');
              onTabChange?.('amc');
            }}
            style={[
              styles.segmentTab,
              styles.amcSegment,
              styles.segmentTabInactive,
            ]}
          >
            <Text
              style={[
                styles.segmentTabText,
                styles.segmentTabTextInactive,
              ]}
            >
              AMC
            </Text>
          </Pressable>
        </View>
      </View>

      {/* ==================================================================
          2. FILTER CHIPS ROW (All, New (4), Pending (4), Won (4), Lost)
         ================================================================== */}
      <View style={styles.filterBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsScroll}
        >
          {filterChips.map((chip) => {
            const isActive = activeFilter === chip.key;
            return (
              <Pressable
                key={chip.key}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${chip.label}`}
                onPress={() => setActiveFilter(chip.key as any)}
                style={[
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive ? styles.filterChipTextActive : styles.filterChipTextInactive,
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* ==================================================================
          3. OPPORTUNITY CARDS LIST
         ================================================================== */}
      <ScrollView
        style={styles.cardsScroll}
        contentContainerStyle={[
          styles.cardsScrollContent,
          { paddingBottom: Math.max(insets.bottom + 90, 110) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filteredOpportunities.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyTitle}>No Opportunities Found</Text>
            <Text style={styles.emptySubtitle}>
              Try changing your filter or search query.
            </Text>
          </View>
        ) : (
          filteredOpportunities.map((item) => (
            <View key={item.id} style={styles.opportunityCard}>
              {/* Card Top Row: Badges */}
              <View style={styles.cardTopRow}>
                {/* Status Badge */}
                {item.type === 'new_request' && (
                  <View style={styles.newRequestBadge}>
                    <Text style={styles.newRequestText}>NEW REQUEST</Text>
                  </View>
                )}
                {item.type === 'pending' && item.pendingStatus === 'approved' && (
                  <View style={styles.approvedBadge}>
                    <Text style={styles.approvedText}>APPROVED</Text>
                  </View>
                )}
                {item.type === 'pending' && item.pendingStatus !== 'approved' && (
                  <View style={styles.approvalPendingBadge}>
                    <Text style={styles.approvalPendingText}>PENDING BID</Text>
                  </View>
                )}
                {item.type === 'won' && (
                  <View style={styles.wonBadge}>
                    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
                      <Defs>
                        <LinearGradient id={`wonBadgeGradNew-${item.id}`} x1="83%" y1="0%" x2="17%" y2="100%">
                          <Stop offset="19.78%" stopColor="#77C34B" />
                          <Stop offset="62.66%" stopColor="#469319" />
                        </LinearGradient>
                      </Defs>
                      <Rect width="100%" height="100%" rx={14} fill={`url(#wonBadgeGradNew-${item.id})`} />
                    </Svg>
                    <Text style={styles.wonText}>BID WON</Text>
                  </View>
                )}
                {item.type === 'lost' && (
                  <View style={styles.lostBadge}>
                    <Text style={styles.lostText}>BID LOST</Text>
                  </View>
                )}

                {/* Time Badge (today layout: width: 69, height: 24, bg: #3E3E3E0F, timer icon: #007E3E, text: #3E3E3E) */}
                <View style={styles.timeBadgeBox}>
                  <Clock size={14} color={GREEN} strokeWidth={2} />
                  <Text style={styles.timeBadgeText}>{item.timeBadge}</Text>
                </View>
              </View>

              {/* Title & Subtitle */}
              <View style={styles.cardTitleCol}>
                <Text style={styles.projectTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.subtitleRow}>
                  {item.subtitle.split('•').map((part, idx, arr) => (
                    <React.Fragment key={`${item.id}-sub-${idx}`}>
                      <Text style={styles.projectSubtitle} numberOfLines={1}>
                        {part.trim()}
                      </Text>
                      {idx < arr.length - 1 && <View style={styles.ellipseDot} />}
                    </React.Fragment>
                  ))}
                </View>
              </View>

              {/* Meta Row: Avatars / Bid Information */}
              <View style={styles.metaRow}>
                {/* Vendor Avatars stack */}
                {item.type === 'new_request' || item.type === 'pending' ? (
                  <View style={styles.avatarStack}>
                    <Image
                      source={{ uri: AVATAR_URLS[0] }}
                      style={[styles.miniAvatar, { zIndex: 2 }]}
                    />
                    <Image
                      source={{ uri: AVATAR_URLS[1] }}
                      style={[styles.miniAvatar, { zIndex: 1, marginLeft: -8 }]}
                    />
                    <View style={styles.bidsBadge}>
                      <Text style={styles.bidsBadgeText}>+4 bids</Text>
                    </View>
                  </View>
                ) : null}

                {/* Bid details for Pending, Won, Lost */}
                {item.type === 'pending' && (
                  <Text style={styles.bidMetaText}>
                    Your Bid: <Text style={styles.bidMetaHighlight}>{item.yourBid}</Text>
                  </Text>
                )}

                {item.type === 'won' && (
                  <Text style={styles.bidMetaText}>
                    Winning Bid: <Text style={styles.bidWonHighlight}>{item.winningBid}</Text>
                  </Text>
                )}

                {item.type === 'lost' && (
                  <Text style={styles.bidMetaText}>
                    Your Bid: <Text style={styles.bidMetaHighlight}>{item.yourBid}</Text>
                  </Text>
                )}
              </View>

              {/* Divider Line */}
              <View style={styles.cardDivider} />

              {/* Bottom Actions Row */}
              {item.type === 'new_request' ? (
                <View style={styles.actionButtonsRow}>
                  {/* View Details Button */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="View Details"
                    onPress={() => onViewDetails?.(item)}
                    style={styles.viewDetailsBtn}
                  >
                    <Text style={styles.viewDetailsBtnText} numberOfLines={1}>View Details</Text>
                  </Pressable>

                  {/* Submit Bid Button */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Submit Bid"
                    onPress={() => onSubmitBid?.(item)}
                    style={styles.submitBidBtn}
                  >
                    <Text style={styles.submitBidBtnText} numberOfLines={1}>Submit Bid</Text>
                  </Pressable>

                  {/* Bookmark Save Button */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Save opportunity"
                    onPress={() => toggleSave(item.id)}
                    style={styles.saveBadgeBtn}
                  >
                    <Bookmark
                      size={16}
                      color="#F7B53A"
                      fill={savedItems[item.id] !== false ? '#F7B53A' : 'transparent'}
                      strokeWidth={1.8}
                    />
                  </Pressable>
                </View>
              ) : item.type === 'won' ? (
                /* Full-width View Project button (solid green #007E3E) */
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View Project"
                  onPress={() => onViewProject?.(item)}
                  style={styles.fullActionBtn}
                >
                  <Text style={styles.fullActionBtnText}>View Project</Text>
                  <ChevronRight size={14} color="#FFFFFF" strokeWidth={2.2} />
                </Pressable>
              ) : (
                /* Full-width View Details button for Pending and Lost (solid green #007E3E) */
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View Details"
                  onPress={() => onViewDetails?.(item)}
                  style={styles.fullActionBtn}
                >
                  <Text style={styles.fullActionBtnText}>View Details</Text>
                  <ChevronRight size={14} color="#FFFFFF" strokeWidth={2.2} />
                </Pressable>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* ==================================================================
          4. FLOATING BOTTOM NAVIGATION BAR (342x64, radius 32, bg #FFFFFFCC)
         ================================================================== */}
      <View
        style={[
          styles.bottomNav,
          { bottom: Math.max(insets.bottom + 16, 32) },
        ]}
      >
        {/* Tab 1: Home */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Home"
          onPress={() => {
            setActiveBottomTab('home');
            onNavigateHome?.();
          }}
          style={styles.navItem}
        >
          {activeBottomTab === 'home' ? (
            <View style={styles.activePill}>
              <Home size={20} color={GREEN} strokeWidth={2.4} />
            </View>
          ) : (
            <Home size={20} color={TEXT_MUTED} strokeWidth={2} />
          )}
        </Pressable>

        {/* Tab 2: Jobs (Active by default on this screen) */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Jobs"
          onPress={() => {
            setActiveBottomTab('jobs');
            onNavigateJobs?.();
          }}
          style={styles.navItem}
        >
          {activeBottomTab === 'jobs' ? (
            <View style={styles.activePill}>
              <Briefcase size={20} color={GREEN} strokeWidth={2.4} />
            </View>
          ) : (
            <Briefcase size={20} color={TEXT_MUTED} strokeWidth={2} />
          )}
        </Pressable>

        {/* Tab 3: Documents */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Documents"
          onPress={() => {
            setActiveBottomTab('docs');
            onNavigateDocuments?.();
          }}
          style={styles.navItem}
        >
          {activeBottomTab === 'docs' ? (
            <View style={styles.activePill}>
              <FileText size={20} color={GREEN} strokeWidth={2.4} />
            </View>
          ) : (
            <FileText size={20} color={TEXT_MUTED} strokeWidth={2} />
          )}
        </Pressable>

        {/* Tab 4: Chats */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Chats"
          onPress={() => {
            setActiveBottomTab('chats');
            onNavigateChats?.();
          }}
          style={styles.navItem}
        >
          {activeBottomTab === 'chats' ? (
            <View style={styles.activePill}>
              <MessageSquare size={20} color={GREEN} strokeWidth={2.4} />
            </View>
          ) : (
            <MessageSquare size={20} color={TEXT_MUTED} strokeWidth={2} />
          )}
        </Pressable>

        {/* Tab 5: Profile */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Profile"
          onPress={() => {
            setActiveBottomTab('profile');
            onNavigateProfile?.();
          }}
          style={styles.navItem}
        >
          {activeBottomTab === 'profile' ? (
            <View style={styles.activePill}>
              <User size={20} color={GREEN} strokeWidth={2.4} />
            </View>
          ) : (
            <User size={20} color={TEXT_MUTED} strokeWidth={2} />
          )}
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

  /* ==================================================================
      1. HEADER FRAME (black frame: width: 390, height: 170, bg: #111111)
     ================================================================== */
  headerFrame: {
    width: '100%',
    height: 170,
    opacity: 1,
    backgroundColor: '#111111',
    paddingHorizontal: 16,
    paddingBottom: 16,
    justifyContent: 'flex-end',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  headerFrameExpanded: {
    height: undefined,
    minHeight: 170,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtnBox: {
    width: 36,
    height: 36,
    borderRadius: 44,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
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
  segmentedTabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF1A',
    borderRadius: 6,
    padding: 4,
    width: '100%',
    maxWidth: 342,
    height: 39,
    opacity: 1,
    alignSelf: 'center',
  },
  segmentTab: {
    flex: 1,
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newJobSegment: {
    borderRadius: 4,
  },
  amcSegment: {
    borderRadius: 6,
  },
  segmentTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentTabInactive: {
    backgroundColor: 'transparent',
  },
  segmentTabText: {
    fontFamily: BRICOLAGE_MEDIUM_FONT,
    fontWeight: BRICOLAGE_MEDIUM_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  segmentTabTextActive: {
    color: '#111111',
  },
  segmentTabTextInactive: {
    color: '#9CA3AF',
  },

  /* ==================================================================
      2. FILTER CHIPS ROW
     ================================================================== */
  filterBarContainer: {
    paddingVertical: 12,
    backgroundColor: '#FAFAFA',
  },
  filterChipsScroll: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: GREEN,
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  filterChipTextInactive: {
    color: '#4B5563',
  },

  /* ==================================================================
      3. OPPORTUNITY CARDS (width: 342, minHeight: 199, radius: 24, padding: 16)
     ================================================================== */
  cardsScroll: {
    flex: 1,
  },
  cardsScrollContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  opportunityCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 199,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 12,
    alignSelf: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    overflow: 'hidden',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newRequestBadge: {
    width: 87,
    height: 24,
    paddingTop: 5,
    paddingRight: 8,
    paddingBottom: 5,
    paddingLeft: 8,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newRequestText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: GREEN,
    includeFontPadding: false,
  },
  approvalPendingBadge: {
    height: 24,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#FFF8EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  approvalPendingText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: '#D99413',
    includeFontPadding: false,
  },
  approvedBadge: {
    minWidth: 70,
    height: 24,
    opacity: 1,
    paddingTop: 5,
    paddingRight: 8,
    paddingBottom: 5,
    paddingLeft: 8,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  approvedText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    color: GREEN,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  pendingBadge: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: '#FFF1D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10.5,
    color: '#D97706',
    letterSpacing: 0.2,
  },
  wonBadge: {
    minWidth: 59,
    height: 24,
    opacity: 1,
    borderRadius: 14,
    paddingTop: 5,
    paddingRight: 8,
    paddingBottom: 5,
    paddingLeft: 8,
    backgroundColor: '#5BA932',
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wonText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    color: '#FFFFFF',
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
    zIndex: 2,
  },
  lostBadge: {
    minWidth: 61,
    height: 24,
    opacity: 1,
    borderRadius: 14,
    paddingTop: 5,
    paddingRight: 8,
    paddingBottom: 5,
    paddingLeft: 8,
    backgroundColor: '#F7B53A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    color: '#FFFFFF',
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  timeBadgeBox: {
    height: 24,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    gap: 4,
    opacity: 1,
    borderRadius: 6,
    backgroundColor: '#3E3E3E0F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  cardTitleCol: {
    gap: 6,
  },
  projectTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'nowrap',
  },
  ellipseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 1,
    backgroundColor: TEXT_MUTED,
  },
  projectSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 24,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
  },
  miniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  bidsBadge: {
    backgroundColor: '#F7B53A',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: -6,
    zIndex: 1,
  },
  bidsBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  bidMetaText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: TEXT_MUTED,
  },
  bidMetaHighlight: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 13,
    color: INK_DARK,
  },
  bidWonHighlight: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 13,
    color: GREEN,
  },
  cardDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 4,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 4,
  },
  viewDetailsBtn: {
    width: 104,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  viewDetailsBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
    textAlign: 'center',
  },
  submitBidBtn: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  submitBidBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
    textAlign: 'center',
  },
  saveBadgeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F7B53A',
    backgroundColor: '#FFF1D6',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  fullActionBtn: {
    width: '100%',
    maxWidth: 310,
    height: 36,
    opacity: 1,
    borderRadius: 100,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
    alignSelf: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  wonActionBtn: {
    backgroundColor: '#469319',
  },
  bidLostBtn: {
    backgroundColor: '#F7B53A',
  },
  fullActionBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  emptyStateContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 16,
    color: INK_DARK,
  },
  emptySubtitle: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: TEXT_MUTED,
  },

  /* ==================================================================
      4. BOTTOM NAVIGATION BAR (Floating Pill: 342x64, radius 32, #FFFFFFCC)
     ================================================================== */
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
    elevation: 8,
    zIndex: 999,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    width: 62,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

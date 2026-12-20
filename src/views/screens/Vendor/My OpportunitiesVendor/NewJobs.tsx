import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Modal,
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
  Lock,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react-native';
import { useVendorStatus } from '../../../../hooks/useVendorStatus';
import {
  useVendorOpportunitiesFeed,
  type UnifiedOpportunityCardItem,
} from '../../../../hooks/useVendorOpportunitiesFeed';
import PagedList from '../../../components/common/PagedList';
import StatusBanner from '../../../components/common/StatusBanner';
import ChatTabIcon from '../../../components/common/ChatTabIcon';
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

export type OpportunityItem = UnifiedOpportunityCardItem;

export type NewJobsScreenProps = {
  initialFilter?: 'All' | 'New' | 'Pending' | 'Won' | 'Lost';
  initialTab?: 'new_jobs' | 'amc';
  showBackButton?: boolean;
  onBack?: () => void;
  onCompleteKyc?: () => void;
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
  onCompleteKyc,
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
  const vendorStatus = useVendorStatus();
  const [topTab, setTopTab] = useState<'new_jobs' | 'amc'>(initialTab);
  const [activeFilter, setActiveFilter] = useState<'All' | 'New' | 'Pending' | 'Won' | 'Lost'>(initialFilter);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [cityFilter, setCityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftType, setDraftType] = useState('');
  const [draftCapacity, setDraftCapacity] = useState('');
  const [activeBottomTab, setActiveBottomTab] = useState<'home' | 'jobs' | 'docs' | 'chats' | 'profile'>('jobs');

  const feed = useVendorOpportunitiesFeed({
    category: 'new_jobs',
    filter: activeFilter,
    search: searchQuery,
    city: cityFilter,
    type: typeFilter,
    capacity: capacityFilter,
    enabled: topTab === 'new_jobs' && vendorStatus.canAccessOpportunities,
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
        onCompleteKyc={onCompleteKyc}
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

  const hasApiFilters = Boolean(cityFilter || typeFilter || capacityFilter);

  const filterChips = [
    { key: 'All', label: 'All' },
    { key: 'New', label: `New (${feed.counts.newCount})` },
    { key: 'Pending', label: `Pending (${feed.counts.pendingCount})` },
    { key: 'Won', label: `Won (${feed.counts.wonCount})` },
    { key: 'Lost', label: `Lost (${feed.counts.lostCount})` },
  ] as const;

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
                onPress={() => {
                  setActiveFilter(chip.key as any);
                  onFilterChange?.(chip.key as any);
                }}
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter by city, type, or capacity"
            onPress={() => {
              setDraftCity(cityFilter);
              setDraftType(typeFilter);
              setDraftCapacity(capacityFilter);
              setFilterModalOpen(true);
            }}
            style={[
              styles.filterChip,
              hasApiFilters ? styles.filterChipActive : styles.filterChipInactive,
              styles.apiFilterChip,
            ]}
          >
            <SlidersHorizontal
              size={12}
              color={hasApiFilters ? '#FFFFFF' : '#4B5563'}
              strokeWidth={2}
            />
            <Text
              style={[
                styles.filterChipText,
                hasApiFilters ? styles.filterChipTextActive : styles.filterChipTextInactive,
              ]}
            >
              {hasApiFilters ? 'Filters Active' : 'Filters'}
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      {/* ==================================================================
          3. OPPORTUNITY CARDS LIST
         ================================================================== */}
      {vendorStatus.loading ? (
        <View style={styles.emptyStateContainer}>
          <ActivityIndicator size="small" color={GREEN} />
        </View>
      ) : !vendorStatus.canAccessOpportunities ? (
        <ScrollView
          style={styles.cardsScroll}
          contentContainerStyle={[
            styles.cardsScrollContent,
            { paddingBottom: Math.max(insets.bottom + 90, 110) },
          ]}
        >
          <View style={styles.emptyStateContainer}>
            <Lock size={28} color="#B45309" strokeWidth={2} />
            <Text style={[styles.emptyTitle, { marginTop: 10 }]}>
              {vendorStatus.isSuspended
                ? 'Account Suspended'
                : 'Verification pending'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {vendorStatus.bannerMessage ||
                'Opportunities and bidding are locked until your KYC is approved.'}
            </Text>
            {vendorStatus.bannerMessage ? (
              <StatusBanner
                message={vendorStatus.bannerMessage}
                variant={vendorStatus.bannerVariant}
                retryLabel={
                  vendorStatus.isSuspended
                    ? undefined
                    : vendorStatus.isRejected
                      ? 'Resubmit KYC'
                      : 'Complete KYC'
                }
                onRetry={!vendorStatus.isSuspended ? onCompleteKyc : undefined}
                style={{ marginTop: 14, width: '100%' }}
              />
            ) : null}
          </View>
        </ScrollView>
      ) : (
        <PagedList
          data={feed.items}
          keyExtractor={(item) => `${item.type}-${item.id}-${item.bidId || 'req'}`}
          loading={feed.loading}
          refreshing={feed.refreshing}
          loadingMore={feed.loadingMore}
          hasMore={feed.hasMore}
          error={feed.error}
          onRefresh={feed.refresh}
          onRetry={feed.retry}
          onLoadMore={feed.loadMore}
          emptyText="No Opportunities Found. Try changing your filter or search query."
          style={styles.cardsScroll}
          contentContainerStyle={[
            styles.cardsScrollContent,
            { paddingBottom: Math.max(insets.bottom + 90, 110) },
          ]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            feed.actionError ? (
              <StatusBanner
                message={feed.actionError}
                variant="error"
                onDismiss={feed.clearActionError}
              />
            ) : null
          }
          renderItem={({ item }) => {
            const chip = item.statusChip;
            const hasExistingBid = Boolean(item.bidId || item.existingBid);
            const bidActionLabel = hasExistingBid ? 'Edit Bid' : 'Submit Bid';
            const deadlineDisabled = Boolean(item.isDeadlineExpired);

            return (
              <View style={styles.opportunityCard}>
                {/* Card Top Row: Badges */}
                <View style={styles.cardTopRow}>
                  {item.type === 'new_request' ? (
                    <View style={styles.newRequestBadge}>
                      <Text style={styles.newRequestText}>NEW REQUEST</Text>
                    </View>
                  ) : item.type === 'won' ? (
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
                  ) : item.type === 'lost' ? (
                    <View style={styles.lostBadge}>
                      <Text style={styles.lostText}>BID LOST</Text>
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.statusChipBadge,
                        chip ? { backgroundColor: chip.backgroundColor } : styles.approvalPendingBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusChipText,
                          chip ? { color: chip.color } : styles.approvalPendingText,
                        ]}
                      >
                        {chip?.label || 'PENDING VERIFICATION'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.timeBadgeBox}>
                    <Clock size={14} color={GREEN} strokeWidth={2} />
                    <Text style={styles.timeBadgeText}>
                      {item.deadlineLabel || item.timeBadge}
                    </Text>
                  </View>
                </View>

                {/* Title & Subtitle (never customer name/phone/bills) */}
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

                {/* Rejection reason when rejected */}
                {item.bidStatus === 'rejected' && item.rejectionReason ? (
                  <Text style={styles.rejectionReasonText}>
                    Rejected: {item.rejectionReason}
                  </Text>
                ) : null}

                {/* Meta Row */}
                <View style={styles.metaRow}>
                  {typeof item.bidsCount === 'number' && (
                    <View style={styles.bidsBadge}>
                      <Text style={styles.bidsBadgeText}>+{item.bidsCount} bids</Text>
                    </View>
                  )}

                  {item.type === 'pending' && item.yourBid ? (
                    <Text style={styles.bidMetaText}>
                      Your Bid: <Text style={styles.bidMetaHighlight}>{item.yourBid}</Text>
                    </Text>
                  ) : null}

                  {item.type === 'won' && item.winningBid ? (
                    <Text style={styles.bidMetaText}>
                      Winning Bid: <Text style={styles.bidWonHighlight}>{item.winningBid}</Text>
                    </Text>
                  ) : null}

                  {item.type === 'lost' && item.yourBid ? (
                    <Text style={styles.bidMetaText}>
                      Your Bid: <Text style={styles.bidMetaHighlight}>{item.yourBid}</Text>
                    </Text>
                  ) : null}
                </View>

                {/* Divider Line */}
                <View style={styles.cardDivider} />

                {/* Bottom Actions Row */}
                {item.type === 'new_request' ? (
                  <View style={styles.actionButtonsRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="View Details"
                      onPress={() => onViewDetails?.(item)}
                      style={styles.viewDetailsBtn}
                    >
                      <Text style={styles.viewDetailsBtnText} numberOfLines={1}>View Details</Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={bidActionLabel}
                      disabled={deadlineDisabled}
                      onPress={() => onSubmitBid?.(item)}
                      style={[
                        styles.submitBidBtn,
                        deadlineDisabled && { opacity: 0.45 },
                      ]}
                    >
                      <Text style={styles.submitBidBtnText} numberOfLines={1}>
                        {bidActionLabel}
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Save opportunity"
                      onPress={() => feed.toggleSave(item)}
                      style={styles.saveBadgeBtn}
                    >
                      <Bookmark
                        size={16}
                        color="#F7B53A"
                        fill={item.saved ? '#F7B53A' : 'transparent'}
                        strokeWidth={1.8}
                      />
                    </Pressable>
                  </View>
                ) : item.type === 'won' ? (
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
            );
          }}
        />
      )}

      {/* Filter Modal (city / type / capacity) */}
      <Modal
        visible={filterModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalOpen(false)}
      >
        <Pressable
          style={styles.filterModalOverlay}
          onPress={() => setFilterModalOpen(false)}
        >
          <Pressable style={styles.filterModalCard} onPress={() => {}}>
            <Text style={styles.filterModalTitle}>Filter Opportunities</Text>

            <View style={styles.filterFieldGroup}>
              <Text style={styles.filterFieldLabel}>City</Text>
              <TextInput
                value={draftCity}
                onChangeText={setDraftCity}
                placeholder="e.g. Chandigarh"
                placeholderTextColor="#9CA3AF"
                style={styles.filterTextInput}
              />
            </View>

            <View style={styles.filterFieldGroup}>
              <Text style={styles.filterFieldLabel}>Property / Solution Type</Text>
              <TextInput
                value={draftType}
                onChangeText={setDraftType}
                placeholder="e.g. residential, rooftop-solar"
                placeholderTextColor="#9CA3AF"
                style={styles.filterTextInput}
              />
            </View>

            <View style={styles.filterFieldGroup}>
              <Text style={styles.filterFieldLabel}>Capacity (kW)</Text>
              <TextInput
                value={draftCapacity}
                onChangeText={setDraftCapacity}
                placeholder="e.g. 5"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                style={styles.filterTextInput}
              />
            </View>

            <View style={styles.filterModalActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear filters"
                onPress={() => {
                  setDraftCity('');
                  setDraftType('');
                  setDraftCapacity('');
                  setCityFilter('');
                  setTypeFilter('');
                  setCapacityFilter('');
                  setFilterModalOpen(false);
                }}
                style={styles.filterClearBtn}
              >
                <Text style={styles.filterClearBtnText}>Clear</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Apply filters"
                onPress={() => {
                  setCityFilter(draftCity.trim());
                  setTypeFilter(draftType.trim());
                  setCapacityFilter(draftCapacity.trim());
                  setFilterModalOpen(false);
                }}
                style={styles.filterApplyBtn}
              >
                <Text style={styles.filterApplyBtnText}>Apply</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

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
              <ChatTabIcon color={GREEN} size={20} strokeWidth={2.4} />
            </View>
          ) : (
            <ChatTabIcon color={TEXT_MUTED} size={20} strokeWidth={2} />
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
  apiFilterChip: {
    flexDirection: 'row',
    gap: 5,
  },
  statusChipBadge: {
    height: 24,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChipText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  rejectionReasonText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: '#B91C1C',
  },
  filterModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  filterModalCard: {
    width: '100%',
    maxWidth: 342,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  filterModalTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: INK_DARK,
  },
  filterFieldGroup: {
    gap: 6,
  },
  filterFieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#3E3E3E',
  },
  filterTextInput: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 12,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: INK_DARK,
    backgroundColor: '#FFFFFF',
  },
  filterModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  filterClearBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterClearBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: TEXT_MUTED,
  },
  filterApplyBtn: {
    height: 40,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterApplyBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#FFFFFF',
  },
});

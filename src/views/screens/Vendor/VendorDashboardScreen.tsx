import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Bell,
  Bookmark,
  Briefcase,
  CalendarClock,
  ChevronRight,
  Clock,
  FileText,
  Home,
  Lock,
  MoreHorizontal,
  Plus,
  ShoppingBag,
  Star,
  Sun,
  Tag,
  User,
  Wallet,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useSettings } from '../../../controllers/SettingsContext';
import { useVendorStatus } from '../../../hooks/useVendorStatus';
import {
  getCachedVendorProfile,
  getVendorProfile,
  type VendorProfile,
} from '../../../api/vendor';
import {
  getOpportunities,
  saveOpportunity,
  unsaveOpportunity,
  type VendorOpportunity,
} from '../../../api/bids';
import { getVendorSummary, type VendorSummary } from '../../../api/payments';
import StatusBanner from '../../components/common/StatusBanner';
import ChatTabIcon from '../../components/common/ChatTabIcon';
import VendorB2BDashboardScreen from './B2B/VendorB2BDashboardScreen';

function DocumentBadgeIcon() {
  return (
    <Svg width={13} height={15} viewBox="0 0 14 16" fill="none">
      <Path
        d="M2 0C0.895431 0 0 0.895431 0 2V14C0 15.1046 0.895431 16 2 16H12C13.1046 16 14 15.1046 14 14V4.5L9.5 0H2Z"
        fill="#007E3E"
      />
      <Path d="M9.5 0V3.5C9.5 4.05228 9.94772 4.5 10.5 4.5H14L9.5 0Z" fill="#7AC79A" />
      <Rect x={3} y={7} width={8} height={1.3} rx={0.65} fill="#FFFFFF" />
      <Rect x={3} y={9.6} width={8} height={1.3} rx={0.65} fill="#FFFFFF" />
      <Rect x={3} y={12.2} width={5.2} height={1.3} rx={0.65} fill="#FFFFFF" />
    </Svg>
  );
}

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const INK_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const GOLD = '#EAA018';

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

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BID_PROFILES = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
];

export type VendorDashboardScreenProps = {
  onOpenNotifications?: () => void;
  onCompleteKyc?: () => void;
  onOpenRevenue?: () => void;
  onViewAllOpportunities?: (filter?: 'All' | 'New' | 'Pending' | 'Won' | 'Lost') => void;
  onViewAllAMC?: () => void;
  onViewAllDLP?: () => void;
  onViewAllMarketplace?: () => void;
  onPostRequirement?: () => void;
  onCreateAvailableWanted?: () => void;
  onViewDetails?: (item: any) => void;
  onSubmitBid?: (item: any) => void;
  onNavigateHome?: () => void;
  onNavigateMarketplace?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateChats?: () => void;
  onNavigateProfile?: () => void;
};

export default function VendorDashboardScreen({
  onOpenNotifications,
  onCompleteKyc,
  onOpenRevenue,
  onViewAllOpportunities,
  onViewAllAMC,
  onViewAllDLP,
  onViewAllMarketplace,
  onPostRequirement,
  onCreateAvailableWanted,
  onViewDetails,
  onSubmitBid,
  onNavigateHome,
  onNavigateMarketplace,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateChats,
  onNavigateProfile,
}: VendorDashboardScreenProps) {
  const insets = useSafeAreaInsets();
  const { refreshSettings } = useSettings();
  const vendorStatus = useVendorStatus();
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(() =>
    getCachedVendorProfile(),
  );
  const [newJobOpps, setNewJobOpps] = useState<VendorOpportunity[]>([]);
  const [amcOpps, setAmcOpps] = useState<VendorOpportunity[]>([]);
  const [vendorSummary, setVendorSummary] = useState<VendorSummary | null>(null);
  const [oppsLoading, setOppsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [b2bTab, setB2bTab] = useState<'B2C' | 'B2B'>('B2C');

  const fetchDashboardOpportunities = useCallback(async () => {
    if (!vendorStatus.canAccessOpportunities) {
      setNewJobOpps([]);
      setAmcOpps([]);
      return;
    }
    setOppsLoading(true);
    try {
      const [jobsRes, amcRes] = await Promise.all([
        getOpportunities({ category: 'new_jobs' }, 1, 5),
        getOpportunities({ category: 'amc' }, 1, 5),
      ]);
      setNewJobOpps(jobsRes.items.filter(o => o.category === 'new_jobs'));
      setAmcOpps(amcRes.items.filter(o => o.category === 'amc'));
    } catch {
      // Keep current list on transient error
    } finally {
      setOppsLoading(false);
    }
  }, [vendorStatus.canAccessOpportunities]);

  useEffect(() => {
    let active = true;
    getVendorProfile()
      .then(profile => {
        if (active) setVendorProfile(profile);
      })
      .catch(() => {});
    getVendorSummary()
      .then(summary => {
        if (active) setVendorSummary(summary);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    fetchDashboardOpportunities();
  }, [fetchDashboardOpportunities]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshSettings(true),
        vendorStatus.refresh(),
        getVendorProfile()
          .then(profile => setVendorProfile(profile))
          .catch(() => {}),
        getVendorSummary()
          .then(summary => setVendorSummary(summary))
          .catch(() => {}),
        fetchDashboardOpportunities(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [fetchDashboardOpportunities, refreshSettings, vendorStatus]);

  const companyName = vendorProfile?.companyName || 'SolarTech Solutions';
  const monogram = companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('') || 'ST';
  const ratingValue = vendorProfile?.rating ?? 4.8;
  const reviewsValue = vendorProfile?.reviewsCount ?? 126;
  const expValue = vendorProfile?.experience ?? 8;
  const opportunitiesLocked = !vendorStatus.loading && !vendorStatus.canAccessOpportunities;

  const guardedAction = (fn?: () => void) => {
    if (opportunitiesLocked) {
      if (!vendorStatus.isSuspended) {
        onCompleteKyc?.();
      }
      return;
    }
    fn?.();
  };
  const [activeFilter, setActiveFilter] = useState<'All' | 'New Jobs' | 'AMC' | 'DLP'>('All');
  const [activeBottomTab, setActiveBottomTab] = useState<'home' | 'jobs' | 'docs' | 'chats' | 'profile'>('home');
  const [savedBids, setSavedBids] = useState<Record<string, boolean>>({});

  const toggleSaveBid = async (id: string, opp?: VendorOpportunity) => {
    if (opp) {
      const targetId = opp.requirementId || opp.id;
      const nextSaved = !opp.saved;
      setNewJobOpps(prev =>
        prev.map(o => (o.id === opp.id ? { ...o, saved: nextSaved } : o)),
      );
      setAmcOpps(prev =>
        prev.map(o => (o.id === opp.id ? { ...o, saved: nextSaved } : o)),
      );
      try {
        if (nextSaved) {
          await saveOpportunity(targetId);
        } else {
          await unsaveOpportunity(targetId);
        }
      } catch {
        setNewJobOpps(prev =>
          prev.map(o => (o.id === opp.id ? { ...o, saved: !nextSaved } : o)),
        );
        setAmcOpps(prev =>
          prev.map(o => (o.id === opp.id ? { ...o, saved: !nextSaved } : o)),
        );
      }
      return;
    }
    setSavedBids((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filterOptions = [
    { key: 'All', label: 'All' },
    { key: 'New Jobs', label: `New Jobs (${newJobOpps.length})` },
    { key: 'AMC', label: `AMC (${amcOpps.length})` },
    { key: 'DLP', label: 'DLP' },
  ];

  const isB2BMode = (b2bTab as string) === 'B2B';
  if (isB2BMode) {
    return (
      <VendorB2BDashboardScreen
        onSwitchToB2C={() => setB2bTab('B2C')}
        onOpenNotifications={onOpenNotifications}
        onViewAllOpportunities={onViewAllOpportunities}
        onViewAllMarketplace={onViewAllMarketplace}
        onPostRequirement={onPostRequirement}
        onCreateAvailableWanted={onCreateAvailableWanted}
        onViewDetails={onViewDetails}
        onSubmitBid={onSubmitBid}
        onNavigateHome={onNavigateHome}
        onNavigateMarketplace={onNavigateMarketplace}
        onNavigateJobs={onNavigateJobs}
        onNavigateDocuments={onNavigateDocuments}
        onNavigateChats={onNavigateChats}
        onNavigateProfile={onNavigateProfile}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={GREEN}
            colors={[GREEN]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            1. HEADER BLOCK (rectangle-18 layout: width: 390, height: 323, bg: #111111)
           ================================================================== */}
        <View style={styles.headerBlock}>
          {/* Dark Header Background Slab */}
          <View style={styles.darkHeaderBg} />

          <View style={[styles.headerContent, { paddingTop: insets.top + 10 }]}>
            {/* Top Row: Avatar + Title + Rating + Notification */}
            <View style={styles.headerTopRow}>
              {/* Vendor Avatar (ST Button: width: 48, height: 48, radius: 24, linear-gradient 213.21deg #77C34B 19.78% to #469319 62.66%) */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Vendor Profile ST"
                onPress={onNavigateProfile}
                style={({ pressed }) => [
                  styles.avatarFrame,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[StyleSheet.absoluteFill, styles.avatarGrad]}>
                  <Svg width="100%" height="100%">
                    <Defs>
                      <LinearGradient id="avatarLinear" x1="83%" y1="0%" x2="17%" y2="100%">
                        <Stop offset="19.78%" stopColor="#77C34B" />
                        <Stop offset="62.66%" stopColor="#469319" />
                      </LinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" fill="url(#avatarLinear)" rx={24} />
                  </Svg>
                </View>
                <Text style={styles.avatarText}>{monogram}</Text>
              </Pressable>

              {/* Vendor Title & Rating Col */}
              <View style={styles.vendorInfoCol}>
                <Text style={styles.vendorTitle} numberOfLines={1}>
                  {companyName}
                </Text>

                {/* Rating Experience Row: width: 129, height: 16, gap: 2 */}
                <View style={styles.ratingRow}>
                  <Star size={12} color="#F59E0B" fill="#F59E0B" />
                  <Text style={styles.ratingText}>
                    {ratingValue} ({reviewsValue}) • {expValue} yrs exp
                  </Text>
                </View>
              </View>

              {/* Notification Button (width: 40, height: 40, border: 0.4px solid #FFFFFF52) */}
              <Pressable
                accessibilityLabel="Notifications"
                accessibilityRole="button"
                onPress={onOpenNotifications}
                style={({ pressed }) => [
                  styles.notificationBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Bell size={16} color="#FFFFFF" fill="#FFFFFF" strokeWidth={1.8} />
              </Pressable>
            </View>

            {/* B2C / B2B Segmented Pill Switcher (progress track) */}
            <View style={styles.segmentedContainer}>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: b2bTab === 'B2C' }}
                onPress={() => setB2bTab('B2C')}
                style={[
                  styles.segmentedTab,
                  b2bTab === 'B2C' ? styles.segmentedTabActive : styles.segmentedTabInactive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentedTabText,
                    b2bTab === 'B2C' ? styles.segmentedTabTextActive : styles.segmentedTabTextInactive,
                  ]}
                >
                  B2C
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: b2bTab === 'B2B' }}
                onPress={() => setB2bTab('B2B')}
                style={[
                  styles.segmentedTab,
                  b2bTab === 'B2B' ? styles.segmentedTabActive : styles.segmentedTabInactive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentedTabText,
                    b2bTab === 'B2B' ? styles.segmentedTabTextActive : styles.segmentedTabTextInactive,
                  ]}
                >
                  B2B
                </Text>
              </Pressable>
            </View>

            {/* ==================================================================
                2. B2C STATS CARD OR B2B HERO
               ================================================================== */}
            {b2bTab === 'B2B' ? (
              <View style={styles.b2bHeroWrap}>
                <Text style={styles.b2bHeroTitle}>
                  Source Energy Smarter. Build With Confidence.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Post a New Requirement"
                  onPress={() => onViewAllOpportunities?.('New')}
                  style={({ pressed }) => [
                    styles.b2bPostBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Svg style={StyleSheet.absoluteFill} viewBox="0 0 342 53" preserveAspectRatio="none">
                    <Defs>
                      <RadialGradient id="b2bPostGrad" cx="50%" cy="50%" r="50%">
                        <Stop offset="0%" stopColor="#FFE2AB" />
                        <Stop offset="100%" stopColor="#F7B53A" />
                      </RadialGradient>
                    </Defs>
                    <Rect x="0" y="0" width="342" height="53" rx="42" fill="url(#b2bPostGrad)" />
                  </Svg>
                  <Plus size={18} color="#141414" strokeWidth={2.4} />
                  <Text style={styles.b2bPostBtnText}>Post a New Requirement</Text>
                </Pressable>
              </View>
            ) : (
            <View style={styles.statsCard}>
              {/* Total Revenue Header */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Total Revenue"
                onPress={onOpenRevenue}
                style={styles.statsTopCol}
              >
                <View style={styles.revenueHeaderRow}>
                  <Wallet size={16} color="#3E3E3E" strokeWidth={2} />
                  <Text style={styles.revenueLabel}>TOTAL REVENUE</Text>
                </View>

                {/* Live revenue from GET /payments/vendor/summary */}
                <Text style={styles.revenueAmount}>
                  {vendorSummary?.formattedGrossEarnings ??
                    vendorSummary?.formattedAvailableBalance ??
                    'Rs. 0'}
                </Text>
              </Pressable>

              <View style={styles.statsDivider} />

              {/* 3 Metric Columns Row */}
              <View style={styles.statsMetricsRow}>
                {/* Col 1: OPEN BIDS */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open Bids"
                  onPress={() => onViewAllOpportunities?.('Pending')}
                  style={styles.metricCol}
                >
                  <Text style={styles.metricValueGreen}>07</Text>
                  <Text style={styles.metricLabel}>OPEN BIDS</Text>
                </Pressable>

                <View style={styles.metricVerticalLine} />

                {/* Col 2: ACTIVE JOBS */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Active Jobs"
                  onPress={() => onViewAllOpportunities?.('Won')}
                  style={styles.metricCol}
                >
                  <Text style={styles.metricValueGreen}>05</Text>
                  <Text style={styles.metricLabel}>ACTIVE JOBS</Text>
                </Pressable>

                <View style={styles.metricVerticalLine} />

                {/* Col 3: DLP REQUEST */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="DLP Requests"
                  onPress={onViewAllDLP}
                  style={styles.metricCol}
                >
                  <Text style={styles.metricValueGold}>02</Text>
                  <Text style={styles.metricLabel}>DLP REQUEST</Text>
                </Pressable>
              </View>
            </View>
            )}
          </View>
        </View>

        {!vendorStatus.loading && vendorStatus.bannerMessage ? (
          <View style={{ paddingHorizontal: 24, paddingTop: 14 }}>
            <StatusBanner
              message={vendorStatus.bannerMessage}
              variant={vendorStatus.bannerVariant}
              retryLabel={
                vendorStatus.isSuspended
                  ? undefined
                  : vendorStatus.isRejected
                    ? 'Resubmit KYC'
                    : vendorStatus.isDraft
                      ? 'Complete KYC'
                      : 'View KYC'
              }
              onRetry={!vendorStatus.isSuspended ? onCompleteKyc : undefined}
            />
          </View>
        ) : null}

        {opportunitiesLocked ? (
          <View style={styles.lockedCard}>
            <Lock size={18} color="#B45309" strokeWidth={2.2} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.lockedTitle}>
                {vendorStatus.isSuspended
                  ? 'Account Suspended'
                  : 'Verification pending'}
              </Text>
              <Text style={styles.lockedSubtitle}>
                {vendorStatus.isSuspended
                  ? 'Your vendor account is suspended. Contact support.'
                  : 'Opportunities and bidding are locked until your KYC is approved.'}
              </Text>
            </View>
          </View>
        ) : null}

        {b2bTab === 'B2B' ? (
          <>
            {/* B2B SECTION 1: NEW OPPORTUNITIES */}
            <View style={styles.sectionWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View all new opportunities"
                onPress={() => onViewAllOpportunities?.('All')}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={({ pressed }) => [
                  styles.sectionHeaderRow,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.sectionTitle}>NEW OPPORTUNITIES</Text>
                <View style={styles.viewAllRow}>
                  <Text style={styles.viewAllText}>View all</Text>
                  <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
                </View>
              </Pressable>

              {[
                { id: 'b2b-opp-1', title: 'Solar Array - 10 kW' },
                { id: 'b2b-opp-2', title: 'Solar Array - 10 kW' },
              ].map((item) => (
                <View key={item.id} style={styles.b2bMainBidCard}>
                  <View style={styles.bidCardTopRow}>
                    <View style={styles.projectIconBox}>
                      <Sun size={20} color={GREEN} strokeWidth={2} />
                    </View>
                    <View style={styles.bidCardTitleCol}>
                      <Text style={styles.bidProjectTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.bidProjectSubtitle}>5 Unit • Chandigarh</Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Bookmark opportunity"
                      onPress={() => toggleSaveBid(item.id)}
                      style={({ pressed }) => [
                        styles.bookmarkBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Bookmark
                        size={16}
                        color="#F7B53A"
                        fill={savedBids[item.id] ? '#F7B53A' : 'transparent'}
                        strokeWidth={2}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.b2bMarketChipsRow}>
                    <View style={styles.b2bSpecChip}>
                      <Zap size={12} color={GREEN} strokeWidth={2} />
                      <Text style={styles.b2bSpecChipText}>Inverter (10)</Text>
                    </View>
                    <View style={styles.b2bSpecChip}>
                      <Sun size={12} color={GREEN} strokeWidth={2} />
                      <Text style={styles.b2bSpecChipText}>Rooftop Solar (2kWh)</Text>
                    </View>
                    <View style={styles.b2bMoreChip}>
                      <Text style={styles.b2bMarketBadgeText}>+2 more</Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.bidMiddleRow}>
                    <View style={styles.avatarStack}>
                      <Image
                        source={{ uri: BID_PROFILES[0] }}
                        style={[styles.bidProfileAvatar, { zIndex: 3 }]}
                      />
                      <Image
                        source={{ uri: BID_PROFILES[1] }}
                        style={[styles.bidProfileAvatar, { zIndex: 2, marginLeft: -8 }]}
                      />
                      <View style={styles.bidsBadge}>
                        <Text style={styles.bidsBadgeText}>+4 bids</Text>
                      </View>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="View Documents"
                      onPress={() => onViewDetails?.(item)}
                      style={({ pressed }) => [
                        styles.viewDocsBadge,
                        pressed && styles.pressed,
                      ]}
                    >
                      <DocumentBadgeIcon />
                      <Text style={styles.viewDocsText}>View Documents</Text>
                    </Pressable>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.bidActionsRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="View Details"
                      onPress={() => onViewDetails?.(item)}
                      style={({ pressed }) => [
                        styles.viewDetailsBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.viewDetailsBtnText}>View Details</Text>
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
                      <Text style={styles.submitBidBtnText}>Submit Bid</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>

            {/* B2B SECTION 2: EXPLORE THE MARKETPLACE */}
            <View style={styles.sectionWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View all marketplace"
                onPress={onViewAllMarketplace}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={({ pressed }) => [
                  styles.sectionHeaderRow,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.sectionTitle}>EXPLORE THE MARKETPLACE</Text>
                <View style={styles.viewAllRow}>
                  <Text style={styles.viewAllText}>View all</Text>
                  <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
                </View>
              </Pressable>

              {[
                {
                  id: 'mkt-1',
                  badge: 'Wanted' as const,
                  title: 'Mono PERC Solar',
                  meta: '2 Hours Ago • Ahmedabad',
                  chips: [] as string[],
                },
                {
                  id: 'mkt-2',
                  badge: 'Available' as const,
                  title: 'Mono PERC Solar',
                  meta: '2 Hours Ago • Ahmedabad',
                  chips: ['Solar Panels (500', '500W Mono PERC'],
                },
              ].map((post) => (
                <View key={post.id} style={styles.b2bMarketCard}>
                  <View style={styles.b2bMarketTopRow}>
                    <View
                      style={[
                        styles.b2bMarketBadge,
                        post.badge === 'Wanted'
                          ? styles.b2bWantedBadge
                          : styles.b2bAvailableBadge,
                      ]}
                    >
                      {post.badge === 'Wanted' ? (
                        <ShoppingBag size={11} color="#FFFFFF" strokeWidth={2.2} />
                      ) : (
                        <Tag size={11} color="#FFFFFF" strokeWidth={2.2} />
                      )}
                      <Text style={styles.b2bMarketBadgeText}>{post.badge}</Text>
                    </View>
                    <Pressable hitSlop={8} style={styles.b2bMoreBtn}>
                      <MoreHorizontal size={16} color="#555555" />
                    </Pressable>
                  </View>

                  <View style={styles.b2bMarketAuthorRow}>
                    <View style={styles.b2bMarketAvatar} />
                    <View style={styles.b2bMarketAuthorTextCol}>
                      <Text style={styles.b2bMarketTitle}>{post.title}</Text>
                      <Text style={styles.b2bMarketMeta}>{post.meta}</Text>
                    </View>
                  </View>

                  {post.chips.length > 0 && (
                    <View style={styles.b2bMarketChipsRow}>
                      {post.chips.map((chip) => (
                        <View key={chip} style={styles.b2bMarketChip}>
                          <Text style={styles.b2bMarketChipText}>{chip}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <View style={styles.b2bMarketDivider} />

                  <Text style={styles.b2bMarketDesc}>
                    Looking for Tier 1 solar panels with competitive pricing, standard warranty, and delivery within 2–3 weeks.
                  </Text>

                  <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80' }}
                    style={styles.b2bMarketImage}
                    resizeMode="cover"
                  />
                </View>
              ))}
            </View>
          </>
        ) : (
          <>

        {/* ==================================================================
            3. FILTER TABS ROW (All, New Jobs, AMC, DLP)
           ================================================================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsContainer}
        >
          {filterOptions.map((opt) => {
            const isActive = activeFilter === opt.key;
            return (
              <Pressable
                key={opt.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  setActiveFilter(opt.key as any);
                  if (opt.key === 'New Jobs') {
                    onViewAllOpportunities?.('New');
                  } else if (opt.key === 'AMC') {
                    onViewAllAMC?.();
                  } else if (opt.key === 'DLP') {
                    onViewAllDLP?.();
                  }
                }}
                style={({ pressed }) => [
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive ? styles.filterChipTextActive : styles.filterChipTextInactive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ==================================================================
            4. SECTION: NEW OPPORTUNITIES
           ================================================================== */}
        <View style={styles.sectionWrap}>
          {/* Section Header */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all new opportunities"
            onPress={() => onViewAllOpportunities?.('All')}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [
              styles.sectionHeaderRow,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.sectionTitle}>NEW OPPORTUNITIES</Text>
            <View style={styles.viewAllRow}>
              <Text style={styles.viewAllText}>View all</Text>
              <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
            </View>
          </Pressable>

          {newJobOpps.length === 0 ? (
            <View style={styles.mainBidCard}>
              <Text style={styles.bidProjectSubtitle}>
                {opportunitiesLocked
                  ? 'Complete KYC approval to view eligible opportunities.'
                  : oppsLoading
                    ? 'Loading opportunities...'
                    : 'No new opportunities available right now.'}
              </Text>
            </View>
          ) : (
            newJobOpps.slice(0, 2).map((opp) => {
              const hasBid = Boolean(opp.existingBidId || opp.myBid);
              return (
                <View key={opp.id} style={styles.mainBidCard}>
                  <View style={styles.bidCardTopRow}>
                    <View style={styles.projectIconBox}>
                      <Sun size={24} color={GREEN} strokeWidth={2.2} />
                    </View>

                    <View style={styles.bidCardTitleCol}>
                      <Text style={styles.bidProjectTitle} numberOfLines={1}>
                        {opp.title}
                      </Text>
                      <View style={styles.subtitleRow}>
                        {opp.subtitle.split('•').map((part, idx, arr) => (
                          <React.Fragment key={`${opp.id}-sub-${idx}`}>
                            <Text style={styles.bidProjectSubtitle} numberOfLines={1}>
                              {part.trim()}
                            </Text>
                            {idx < arr.length - 1 && <View style={styles.ellipseDot} />}
                          </React.Fragment>
                        ))}
                      </View>
                    </View>

                    <Pressable
                      hitSlop={8}
                      accessibilityLabel={opp.saved ? 'Unsave project' : 'Save project'}
                      accessibilityRole="button"
                      onPress={() => toggleSaveBid(opp.id, opp)}
                      style={styles.bookmarkBtn}
                    >
                      <Bookmark
                        size={14}
                        color="#F7B53A"
                        fill={opp.saved ? '#F7B53A' : 'transparent'}
                        strokeWidth={2}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.bidMiddleRow}>
                    <View style={styles.avatarStack}>
                      <View style={[styles.bidsBadge, { marginLeft: 0 }]}>
                        <Text style={styles.bidsBadgeText}>+{opp.bidsCount} bids</Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => guardedAction(() => onViewDetails?.(opp))}
                      style={styles.viewDocsBadge}
                    >
                      <DocumentBadgeIcon />
                      <Text style={styles.viewDocsText}>View Documents</Text>
                    </Pressable>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.bidActionsRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="View Details"
                      disabled={opportunitiesLocked}
                      onPress={() => guardedAction(() => onViewDetails?.(opp))}
                      style={({ pressed }) => [
                        styles.viewDetailsBtn,
                        opportunitiesLocked && { opacity: 0.45 },
                        pressed && !opportunitiesLocked && styles.pressed,
                      ]}
                    >
                      <Text style={styles.viewDetailsBtnText}>View Details</Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={hasBid ? 'Edit Bid' : 'Submit Bid'}
                      disabled={opportunitiesLocked}
                      onPress={() => guardedAction(() => onSubmitBid?.(opp))}
                      style={({ pressed }) => [
                        styles.submitBidBtn,
                        opportunitiesLocked && { opacity: 0.45 },
                        pressed && !opportunitiesLocked && styles.pressed,
                      ]}
                    >
                      <Text style={styles.submitBidBtnText}>
                        {hasBid ? 'Edit Bid' : 'Submit Bid'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* ==================================================================
            5. SECTION: NEW AMC OPPORTUNITY (Horizontal Scroll Cards)
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all new AMC opportunities"
            onPress={onViewAllAMC}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [
              styles.sectionHeaderRow,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.sectionTitle}>NEW AMC OPPORTUNITY</Text>
            <View style={styles.viewAllRow}>
              <Text style={styles.viewAllText}>View all</Text>
              <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
            </View>
          </Pressable>

          {amcOpps.length === 0 ? (
            <View style={styles.mainBidCard}>
              <Text style={styles.bidProjectSubtitle}>
                {opportunitiesLocked
                  ? 'Complete KYC approval to view eligible AMC opportunities.'
                  : oppsLoading
                    ? 'Loading AMC opportunities...'
                    : 'No new AMC opportunities available right now.'}
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalCardsScroll}
            >
              {amcOpps.map((opp) => {
                const hasBid = Boolean(opp.existingBidId || opp.myBid);
                return (
                  <View key={opp.id} style={styles.newAmcCard}>
                    <View style={styles.amcCardTopRow}>
                      <View style={styles.amcIconBox}>
                        <Zap size={22} color="#153B73" strokeWidth={2.2} />
                      </View>

                      <Pressable
                        hitSlop={8}
                        accessibilityLabel={opp.saved ? 'Unsave AMC' : 'Save AMC'}
                        accessibilityRole="button"
                        onPress={() => toggleSaveBid(opp.id, opp)}
                        style={styles.bookmarkBtn}
                      >
                        <Bookmark
                          size={14}
                          color="#F7B53A"
                          fill={opp.saved ? '#F7B53A' : 'transparent'}
                          strokeWidth={2}
                        />
                      </Pressable>
                    </View>

                    <View style={styles.amcTitleCol}>
                      <Text style={styles.amcTitle} numberOfLines={1}>{opp.title}</Text>
                      <View style={styles.subtitleRow}>
                        {opp.subtitle.split('•').map((part, idx, arr) => (
                          <React.Fragment key={`${opp.id}-amc-sub-${idx}`}>
                            <Text style={styles.amcSubtitle} numberOfLines={1}>
                              {part.trim()}
                            </Text>
                            {idx < arr.length - 1 && <View style={styles.ellipseDot} />}
                          </React.Fragment>
                        ))}
                      </View>
                    </View>

                    <View style={styles.bidMiddleRow}>
                      <View style={styles.avatarStack}>
                        <View style={[styles.bidsBadge, { marginLeft: 0 }]}>
                          <Text style={styles.bidsBadgeText}>+{opp.bidsCount} bids</Text>
                        </View>
                      </View>

                      <View style={styles.durationBadge}>
                        <CalendarClock size={14} color={GREEN} strokeWidth={2} />
                        <Text style={styles.durationText}>
                          {opp.contractDurationMonths || 12} Months
                        </Text>
                      </View>
                    </View>

                    <View style={styles.cardDivider} />

                    <View style={styles.bidActionsRow}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="View Details"
                        disabled={opportunitiesLocked}
                        onPress={() => guardedAction(() => onViewDetails?.(opp))}
                        style={({ pressed }) => [
                          styles.viewDetailsBtn,
                          opportunitiesLocked && { opacity: 0.45 },
                          pressed && !opportunitiesLocked && styles.pressed,
                        ]}
                      >
                        <Text style={styles.viewDetailsBtnText}>View Details</Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={hasBid ? 'Edit Bid' : 'Submit Bid'}
                        disabled={opportunitiesLocked}
                        onPress={() => guardedAction(() => onSubmitBid?.(opp))}
                        style={({ pressed }) => [
                          styles.submitBidBtn,
                          opportunitiesLocked && { opacity: 0.45 },
                          pressed && !opportunitiesLocked && styles.pressed,
                        ]}
                      >
                        <Text style={styles.submitBidBtnText}>
                          {hasBid ? 'Edit Bid' : 'Submit Bid'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* ==================================================================
            6. SECTION: DLP REQUESTS
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all DLP requests"
            onPress={onViewAllDLP}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [
              styles.sectionHeaderRow,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.sectionTitle}>DLP REQUESTS</Text>
            <View style={styles.viewAllRow}>
              <Text style={styles.viewAllText}>View all</Text>
              <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
            </View>
          </Pressable>

          {/* DLP Card 1 (dlp request card layout: width: 342, height: 163, radius: 24, padding: 16) */}
          <View style={styles.dlpCard}>
            {/* Top Badges Row */}
            <View style={styles.dlpTopRow}>
              <View style={styles.newRequestBadge}>
                <Text style={styles.newRequestBadgeText}>NEW REQUEST</Text>
              </View>

              <View style={styles.timeLeftBadge}>
                <Clock size={12} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.timeLeftText}>12:32 Hr Left</Text>
              </View>
            </View>

            {/* Title & Info */}
            <View style={styles.dlpInfoCol}>
              <Text style={styles.dlpTitle}>Solar Array - 10 kW</Text>
              <View style={styles.subtitleRow}>
                <Text style={styles.dlpSubtitle}>ID: ZBE-99201</Text>
                <View style={styles.ellipseDot} />
                <Text style={styles.dlpSubtitle}>Inverter Charging Issue</Text>
              </View>
            </View>

            {/* Divider Line above View Details */}
            <View style={styles.cardDivider} />

            {/* Full-width View Details button (310x32, radius 100, space-between) */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View DLP Details"
              onPress={() => onViewDetails?.({ id: 'dlp-1', title: 'Solar Array - 10 kW' })}
              style={({ pressed }) => [
                styles.dlpActionBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.dlpActionBtnText}>View Details</Text>
              <ChevronRight size={14} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          </View>

          {/* DLP Card 2 */}
          <View style={styles.dlpCard}>
            <View style={styles.dlpTopRow}>
              <View style={styles.newRequestBadge}>
                <Text style={styles.newRequestBadgeText}>NEW REQUEST</Text>
              </View>

              <View style={styles.timeLeftBadge}>
                <Clock size={12} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.timeLeftText}>23:32 Hr Left</Text>
              </View>
            </View>

            <View style={styles.dlpInfoCol}>
              <Text style={styles.dlpTitle}>Solar Array - 24 kW</Text>
              <View style={styles.subtitleRow}>
                <Text style={styles.dlpSubtitle}>ID: ZBE-99201</Text>
                <View style={styles.ellipseDot} />
                <Text style={styles.dlpSubtitle}>Wire Change Request</Text>
              </View>
            </View>

            {/* Divider Line above View Details */}
            <View style={styles.cardDivider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View DLP Details"
              onPress={() => onViewDetails?.({ id: 'dlp-2', title: 'Solar Array - 24 kW' })}
              style={({ pressed }) => [
                styles.dlpActionBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.dlpActionBtnText}>View Details</Text>
              <ChevronRight size={14} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {/* ==================================================================
            7. SECTION: YOUR PERFORMANCE (your perforemence layout: width: 342, height: 240, radius: 16)
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Text style={styles.sectionTitle}>YOUR PERFORMANCE</Text>

          <View style={styles.performanceCard}>
            {/* Top Score Row */}
            <View style={styles.perfTopRow}>
              <View style={styles.perfLabelCol}>
                <Text style={styles.perfLabel}>Overall Rating</Text>
                <View style={styles.reviewsBadge}>
                  <Star size={14} color={GREEN} fill="transparent" strokeWidth={1.4} />
                  <Text style={styles.reviewsBadgeText}>126 REVIEWS</Text>
                </View>
              </View>

              <View style={styles.perfScoreContainer}>
                <Text style={styles.perfScoreMain}>
                  4.8<Text style={styles.perfScoreSub}>/5</Text>
                </Text>
              </View>
            </View>

            {/* Divider Line */}
            <View style={styles.perfDivider} />

            {/* 2x2 Grid */}
            <View style={styles.perfGrid}>
              {/* Row 1 */}
              <View style={styles.perfGridRow}>
                <View style={styles.perfGridBox}>
                  <Text style={styles.perfBoxLabel} numberOfLines={1}>COMPLETED PROJECTS</Text>
                  <Text style={styles.perfBoxValue}>24</Text>
                </View>

                <View style={styles.perfGridBox}>
                  <Text style={styles.perfBoxLabel} numberOfLines={1}>SUCCESSFUL BIDS</Text>
                  <Text style={styles.perfBoxValue}>18/32</Text>
                </View>
              </View>

              {/* Row 2 */}
              <View style={styles.perfGridRow}>
                <View style={styles.perfGridBox}>
                  <Text style={styles.perfBoxLabel} numberOfLines={1}>OVERALL WIN RATE</Text>
                  <Text style={styles.perfBoxValue}>56%</Text>
                </View>

                <View style={styles.perfGridBox}>
                  <Text style={styles.perfBoxLabel} numberOfLines={1}>CUSTOMER SATISF.</Text>
                  <Text style={styles.perfBoxValue}>94%</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
        </>
        )}
      </ScrollView>

      {b2bTab === 'B2B' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post a New Requirement"
          onPress={() => onViewAllOpportunities?.('New')}
          style={({ pressed }) => [
            styles.b2bFab,
            { bottom: Math.max(insets.bottom + 84, 96) },
            pressed && styles.pressed,
          ]}
        >
          <Plus size={24} color="#FFFFFF" strokeWidth={2.5} />
        </Pressable>
      )}

      {/* ==================================================================
          8. BOTTOM NAVIGATION BAR (Floating Pill: 342x64, radius 32, #FFFFFFCC, shadow 0px 12px 24px 0px #18221E26)
         ================================================================== */}
      <View
        style={[
          styles.bottomNav,
          { bottom: Math.max(insets.bottom + 16, 32) },
        ]}
      >
        {/* Tab 1: Home (Active) */}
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

        {/* Tab 2: Jobs */}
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* ==================================================================
      1. HEADER BLOCK (rectangle-18 layout: width: 390, height: 323, bg: #111111)
     ================================================================== */
  headerBlock: {
    width: '100%',
    position: 'relative',
    backgroundColor: 'transparent',
  },
  darkHeaderBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 323,
    opacity: 1,
    backgroundColor: '#111111',
  },
  headerContent: {
    paddingHorizontal: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  avatarFrame: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarGrad: {
    borderRadius: 24,
  },
  avatarText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#FFFFFF',
  },
  vendorInfoCol: {
    flex: 1,
    gap: 3,
  },
  vendorTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  ratingRow: {
    width: 135,
    height: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    color: '#D1D5DB',
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },

  /* B2C / B2B Segmented Switcher (progress track) */
  segmentedContainer: {
    width: '100%',
    maxWidth: 342,
    height: 44,
    borderRadius: 33,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 16,
  },
  segmentedTab: {
    flex: 1,
    height: 35,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  segmentedTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  segmentedTabInactive: {
    backgroundColor: 'transparent',
  },
  segmentedTabText: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  segmentedTabTextActive: {
    color: GREEN,
  },
  segmentedTabTextInactive: {
    color: '#FFFFFF',
  },

  /* ==================================================================
      2. STATS OVERLAY CARD (width: 342, height: 180, gap 16px from progress bar, box-shadow: 0px 12px 24px 0px #00000014)
     ================================================================== */
  statsCard: {
    width: '100%',
    maxWidth: 342,
    height: 180,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 16,
    alignSelf: 'center',
    marginTop: 16, // Exactly 16px gap from progress bar
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.078, // #00000014
    shadowRadius: 24,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  statsTopCol: {
    gap: 6,
    alignItems: 'center',
  },
  revenueHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  revenueLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: TEXT_MUTED,
  },
  revenueAmount: {
    width: '100%',
    height: 36,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 32,
    lineHeight: 32,
    textAlign: 'center',
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  statsDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  statsMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metricValueGreen: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    color: GREEN,
    includeFontPadding: false,
  },
  metricValueGold: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    color: GOLD,
    includeFontPadding: false,
  },
  metricLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.5,
    textAlign: 'center',
    textTransform: 'uppercase',
    color: '#787A76',
  },
  metricVerticalLine: {
    width: 1,
    height: 28,
    backgroundColor: '#F0F0F0',
  },

  /* Spacer to account for overlapping stats card */
  overlaySpacing: {
    height: 16,
  },

  /* ==================================================================
      3. FILTER CHIPS ROW (All, New Jobs, AMC, DLP)
     ================================================================== */
  filterChipsContainer: {
    paddingHorizontal: 24,
    gap: 8,
    paddingVertical: 12,
  },
  filterChip: {
    height: 32,
    borderRadius: 100,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  filterChipText: {
    fontFamily: 'Manrope',
    fontSize: 13,
  },
  filterChipTextActive: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filterChipTextInactive: {
    fontWeight: '500',
    color: TEXT_MUTED,
  },

  /* ==================================================================
      SECTIONS COMMON
     ================================================================== */
  sectionWrap: {
    marginTop: 20,
    paddingHorizontal: 24,
    gap: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: INK_DARK,
    includeFontPadding: false,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewAllText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },

  /* ==================================================================
      4. MAIN BID CARDS (width: 342, height: 187, radius: 24)
     ================================================================== */
  mainBidCard: {
    width: 342,
    maxWidth: '100%',
    height: 187,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 12,
    opacity: 1,
    alignSelf: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  bidCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  projectIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidCardTitleCol: {
    flex: 1,
    gap: 6,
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
  bidProjectTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  bidProjectSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },
  bookmarkBtn: {
    width: 30,
    height: 30,
    borderRadius: 100,
    backgroundColor: '#FFF1D6',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  bidMiddleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bidProfileAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#E5E7EB',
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
    fontSize: 11,
    color: '#FFFFFF',
  },
  viewDocsBadge: {
    height: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#3E3E3E0F',
  },
  viewDocsText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  cardDivider: {
    width: '100%',
    maxWidth: 302,
    height: 1,
    backgroundColor: '#E5E5E5',
    alignSelf: 'center',
    marginVertical: 2,
  },
  bidActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  },
  submitBidBtn: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBidBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 14,
    color: '#FFFFFF',
  },

  /* ==================================================================
      5. NEW AMC CARDS (Horizontal Scroll, width: 296, height: 217, radius: 24)
     ================================================================== */
  horizontalCardsScroll: {
    gap: 14,
    paddingRight: 24,
  },
  newAmcCard: {
    width: 296,
    minHeight: 184,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 14,
    gap: 10,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
    justifyContent: 'space-between',
  },
  amcCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amcIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EEF2F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amcTitleCol: {
    gap: 6,
  },
  amcTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  amcSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#3E3E3E0F',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  durationText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },

  /* ==================================================================
      6. DLP REQUEST CARDS (width: 342, height: 163, radius: 24)
     ================================================================== */
  dlpCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 199,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 12,
    opacity: 1,
    alignSelf: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
    justifyContent: 'space-between',
  },
  dlpTopRow: {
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
  newRequestBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    color: GREEN,
    letterSpacing: 0,
    lineHeight: 10,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  timeLeftBadge: {
    minWidth: 107,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    opacity: 1,
    backgroundColor: '#F7B53A',
    borderRadius: 6,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
  },
  timeLeftText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  dlpInfoCol: {
    gap: 6,
  },
  dlpTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  dlpSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },
  dlpActionBtn: {
    width: '100%',
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 12,
    paddingLeft: 12,
    alignSelf: 'center',
  },
  dlpActionBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
    color: '#FFFFFF',
  },

  /* ==================================================================
      7. YOUR PERFORMANCE (your perforemence layout: width: 342, height: 240, radius: 16)
     ================================================================== */
  performanceCard: {
    width: '100%',
    maxWidth: 342,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDF0EE',
    backgroundColor: '#FFFFFF',
    padding: 16,
    alignSelf: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  perfTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  perfLabelCol: {
    gap: 6,
  },
  perfLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#787A76',
    includeFontPadding: false,
  },
  reviewsBadge: {
    minWidth: 98,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    opacity: 1,
    backgroundColor: '#E8F5E9',
    borderRadius: 14,
    paddingTop: 5,
    paddingRight: 8,
    paddingBottom: 5,
    paddingLeft: 8,
    alignSelf: 'flex-start',
  },
  reviewsBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: GREEN,
    includeFontPadding: false,
  },
  perfScoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  perfScoreMain: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: GREEN,
    includeFontPadding: false,
  },
  perfScoreSub: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 34,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  perfDivider: {
    height: 1,
    backgroundColor: '#F0F2F1',
    marginVertical: 14,
  },
  perfGrid: {
    gap: 12,
    width: '100%',
  },
  perfGridRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  perfGridBox: {
    flex: 1,
    height: 63,
    borderRadius: 8,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 10,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  perfBoxLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    lineHeight: 13,
    color: '#787A76',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  perfBoxValue: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 24,
    color: INK_DARK,
    marginTop: 4,
    includeFontPadding: false,
  },

  /* ==================================================================
      8. BOTTOM NAVIGATION BAR (Floating Pill Layout)
      width: 342; height: 64; left: 24px; padding: 12px 16px;
      border-radius: 32px; background: #FFFFFFCC;
      box-shadow: 0px 12px 24px 0px #18221E26;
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
    shadowOpacity: 0.15, // #18221E26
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
    gap: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  b2bHeaderBlock: {
    width: 390,
    maxWidth: '100%',
    height: 323,
    opacity: 1,
    alignSelf: 'center',
  },
  b2bMainBidCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 195,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    padding: 12,
    gap: 6,
    opacity: 1,
    alignSelf: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  b2bSpecChip: {
    height: 24,
    borderRadius: 26,
    backgroundColor: '#007E3E1A',
    paddingVertical: 4,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  b2bSpecChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: GREEN,
  },
  b2bMoreChip: {
    width: 61,
    height: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: GREEN,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  b2bHeroWrap: {
    marginTop: 18,
    gap: 16,
    paddingBottom: 20,
  },
  b2bHeroTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 21,
    lineHeight: 28,
    color: '#FFFFFF',
  },
  b2bPostBtn: {
    width: 342,
    maxWidth: '100%',
    height: 53,
    gap: 8,
    opacity: 1,
    borderRadius: 42,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    backgroundColor: '#F7B53A',
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6.5,
    elevation: 6,
  },
  b2bPostBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  b2bMarketCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 350,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 14,
    gap: 10,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  b2bMarketTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  b2bMarketBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  b2bWantedBadge: {
    backgroundColor: '#F7B53A',
  },
  b2bAvailableBadge: {
    backgroundColor: GREEN,
  },
  b2bMarketBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  b2bMoreBtn: {
    width: 28,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  b2bMarketAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  b2bMarketAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5F1EB',
  },
  b2bMarketAuthorTextCol: {
    flex: 1,
    gap: 2,
  },
  b2bMarketTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#141414',
    textDecorationLine: 'underline',
  },
  b2bMarketMeta: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  b2bMarketChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  b2bMarketChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  b2bMarketChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: '#3E3E3E',
  },
  b2bMarketDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  b2bMarketDesc: {
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#555555',
  },
  b2bMarketImage: {
    width: 310,
    maxWidth: '100%',
    height: 150,
    borderRadius: 12,
    alignSelf: 'center',
    backgroundColor: '#E5E7EB',
  },
  b2bFab: {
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
  lockedCard: {
    marginHorizontal: 24,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    backgroundColor: '#FFFBEB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lockedTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#92400E',
  },
  lockedSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#B45309',
  },
});

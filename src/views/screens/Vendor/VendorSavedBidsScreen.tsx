import React, { useCallback, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Bookmark, CalendarClock, Clock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getBidErrorMessage,
  getDeadlineInfo,
  getSavedOpportunities,
  saveOpportunity,
  unsaveOpportunity,
  type VendorOpportunity,
} from '../../../api/bids';
import { usePaged } from '../../../hooks/usePaged';
import { useVendorStatus } from '../../../hooks/useVendorStatus';
import PagedList from '../../components/common/PagedList';
import StatusBanner from '../../components/common/StatusBanner';

const GREEN = '#007E3E';
const INK = '#141414';
const INK_SOFT = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const GOLD = '#F7B53A';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | '800' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'700' | '800' | undefined>({
  ios: '800',
  default: undefined,
});

type TabKey = 'opportunity' | 'amc';

export type VendorSavedBidsScreenProps = {
  onBack?: () => void;
  onViewDetails?: (bid: VendorOpportunity) => void;
  onSubmitBid?: (bid: VendorOpportunity) => void;
};

export default function VendorSavedBidsScreen({
  onBack,
  onViewDetails,
  onSubmitBid,
}: VendorSavedBidsScreenProps) {
  const insets = useSafeAreaInsets();
  const vendorStatus = useVendorStatus();
  const [activeTab, setActiveTab] = useState<TabKey>('opportunity');
  const [unsavedIds, setUnsavedIds] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetcher = useCallback(
    (page: number, limit: number, signal: AbortSignal) =>
      getSavedOpportunities(page, limit, signal),
    [],
  );

  const paged = usePaged(fetcher, {
    limit: 20,
    enabled: vendorStatus.canAccessOpportunities,
  });

  const filteredBids = useMemo(() => {
    const targetCategory = activeTab === 'opportunity' ? 'new_jobs' : 'amc';
    return paged.items.filter(
      item => item.category === targetCategory && !unsavedIds[item.requirementId],
    );
  }, [activeTab, paged.items, unsavedIds]);

  const toggleSaved = async (item: VendorOpportunity) => {
    const targetId = item.requirementId || item.id;
    if (!targetId || savingId === targetId) return;

    const currentlySaved = !unsavedIds[targetId];
    setSavingId(targetId);
    setActionError(null);
    setUnsavedIds(prev => ({ ...prev, [targetId]: currentlySaved }));

    try {
      if (currentlySaved) {
        await unsaveOpportunity(targetId);
      } else {
        await saveOpportunity(targetId);
      }
    } catch (err) {
      setUnsavedIds(prev => ({ ...prev, [targetId]: !currentlySaved }));
      setActionError(getBidErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK — same as every other vendor screen
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 38 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>Saved Bids</Text>
      </View>

      {/* ==================================================================
          2. SEGMENTED SWITCH — width 169, height 35, radius 100
             active: bg #007E3E + shadow 0 4 12 #0D7C5F33
         ================================================================== */}
      <View style={styles.tabsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New Opportunity"
          accessibilityState={{ selected: activeTab === 'opportunity' }}
          onPress={() => setActiveTab('opportunity')}
          style={({ pressed }) => [
            styles.tabBtn,
            activeTab === 'opportunity' ? styles.tabBtnActive : styles.tabBtnInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={
              activeTab === 'opportunity'
                ? styles.tabTextActive
                : styles.tabTextInactive
            }
            numberOfLines={1}
          >
            New Opportunity
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New AMC"
          accessibilityState={{ selected: activeTab === 'amc' }}
          onPress={() => setActiveTab('amc')}
          style={({ pressed }) => [
            styles.tabBtn,
            activeTab === 'amc' ? styles.tabBtnActive : styles.tabBtnInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={
              activeTab === 'amc' ? styles.tabTextActive : styles.tabTextInactive
            }
            numberOfLines={1}
          >
            New AMC
          </Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. SAVED BID CARDS — same card treatment as the rest of the app
         ================================================================== */}
      <PagedList
        data={filteredBids}
        keyExtractor={(item) => item.requirementId || item.id}
        loading={paged.loading || vendorStatus.loading}
        refreshing={paged.refreshing}
        loadingMore={paged.loadingMore}
        hasMore={paged.hasMore}
        error={
          !vendorStatus.loading && !vendorStatus.canAccessOpportunities
            ? vendorStatus.bannerMessage || 'KYC approval required.'
            : paged.error
        }
        onRefresh={paged.refresh}
        onRetry={paged.refresh}
        onLoadMore={paged.loadMore}
        emptyText={
          activeTab === 'opportunity'
            ? 'No saved opportunities yet.'
            : 'No saved AMC opportunities yet.'
        }
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          actionError ? (
            <StatusBanner
              message={actionError}
              variant="error"
              onDismiss={() => setActionError(null)}
            />
          ) : null
        }
        renderItem={({ item: bid }) => {
          const deadline = getDeadlineInfo(bid.biddingDeadline);
          const hasExistingBid = Boolean(bid.existingBidId || bid.myBid);
          const isSaved = !unsavedIds[bid.requirementId];

          return (
            <View style={styles.bidCard}>
              <View style={styles.cardTopRow}>
                <View style={styles.newRequestBadge}>
                  <Text style={styles.newRequestBadgeText}>NEW REQUEST</Text>
                </View>

                <View style={styles.timeBadge}>
                  {activeTab === 'amc' ? (
                    <CalendarClock size={12} color={GREEN} strokeWidth={2.2} />
                  ) : (
                    <Clock size={12} color={GREEN} strokeWidth={2.2} />
                  )}
                  <Text style={styles.timeBadgeText}>
                    {deadline.label || bid.timeBadge}
                  </Text>
                </View>
              </View>

              <View style={styles.cardTitleCol}>
                <Text style={styles.bidTitle}>{bid.title}</Text>
                <Text style={styles.bidSpecs} numberOfLines={1}>
                  {bid.subtitle}
                </Text>
              </View>

              <View style={styles.avatarStack}>
                <View style={[styles.bidsBadge, { marginLeft: 0 }]}>
                  <Text style={styles.bidsBadgeText}>+{bid.bidsCount} bidders</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.bidActionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View Details"
                  onPress={() => onViewDetails?.(bid)}
                  style={({ pressed }) => [
                    styles.viewDetailsBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.viewDetailsBtnText}>View Details</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={hasExistingBid ? 'Edit Bid' : 'Submit Bid'}
                  disabled={deadline.isExpired || !vendorStatus.canBid}
                  onPress={() => onSubmitBid?.(bid)}
                  style={({ pressed }) => [
                    styles.submitBidBtn,
                    (deadline.isExpired || !vendorStatus.canBid) && { opacity: 0.45 },
                    pressed && !deadline.isExpired && styles.pressed,
                  ]}
                >
                  <Text style={styles.submitBidBtnText}>
                    {hasExistingBid ? 'Edit Bid' : 'Submit Bid'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isSaved ? 'Unsave bid' : 'Save bid'}
                  onPress={() => toggleSaved(bid)}
                  style={({ pressed }) => [
                    styles.bookmarkBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Bookmark
                    size={14}
                    color={GOLD}
                    fill={isSaved ? GOLD : 'transparent'}
                    strokeWidth={2}
                  />
                </Pressable>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },

  /* ---------- Segmented switch ---------- */
  tabsRow: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingTop: 20,
    paddingBottom: 16,
  },
  tabBtn: {
    width: 169,
    height: 35,
    borderRadius: 100,
    paddingTop: 8,
    paddingRight: 14,
    paddingBottom: 8,
    paddingLeft: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, // #0D7C5F33
    shadowRadius: 12,
    elevation: 4,
  },
  tabBtnInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  tabTextActive: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  tabTextInactive: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },

  /* ---------- Cards ---------- */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 12,
    paddingTop: 4,
  },
  bidCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 14,
    gap: 10,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newRequestBadge: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newRequestBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: GREEN,
    includeFontPadding: false,
  },
  timeBadge: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },
  timeBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 0,
    color: INK_SOFT,
    includeFontPadding: false,
  },
  cardTitleCol: {
    gap: 6,
  },
  bidTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  bidSpecs: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  bidProfileAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#E5E7EB',
  },
  bidsBadge: {
    backgroundColor: GOLD,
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

  bidActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  viewDetailsBtn: {
    height: 34,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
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
    height: 34,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBidBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  bookmarkBtn: {
    width: 32,
    height: 32,
    borderRadius: 100,
    borderWidth: 0.8,
    borderColor: GOLD,
    padding: 8,
    backgroundColor: '#FFF1D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

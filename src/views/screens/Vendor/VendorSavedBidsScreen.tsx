import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Bookmark, CalendarClock, Clock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const BID_PROFILES = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
];

type TabKey = 'opportunity' | 'amc';

type SavedBid = {
  id: string;
  title: string;
  specs: string;
  timeLabel: string;
  bidders: number;
};

const OPPORTUNITY_BIDS: SavedBid[] = [
  {
    id: 'saved-1',
    title: 'Solar Array - 10 kW',
    specs: '5 kW • Residential • Chandigarh',
    timeLabel: 'Today',
    bidders: 8,
  },
  {
    id: 'saved-2',
    title: 'Solar Array - 10 kW',
    specs: '5 kW • Residential • Chandigarh',
    timeLabel: 'Today',
    bidders: 8,
  },
];

const AMC_BIDS: SavedBid[] = [
  {
    id: 'saved-amc-1',
    title: 'Solar Array - 10 kW',
    specs: '5 kW • Residential • Chandigarh • 2 Days Ago',
    timeLabel: '12 Months',
    bidders: 8,
  },
];

export type VendorSavedBidsScreenProps = {
  onBack?: () => void;
  onViewDetails?: (bid: { id: string; title: string }) => void;
  onSubmitBid?: (bid: { id: string; title: string }) => void;
};

export default function VendorSavedBidsScreen({
  onBack,
  onViewDetails,
  onSubmitBid,
}: VendorSavedBidsScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('opportunity');
  const [saved, setSaved] = useState<Record<string, boolean>>({
    'saved-1': true,
    'saved-2': true,
    'saved-amc-1': true,
  });

  const bids = activeTab === 'opportunity' ? OPPORTUNITY_BIDS : AMC_BIDS;

  const toggleSaved = (id: string) => {
    setSaved((prev) => ({ ...prev, [id]: !prev[id] }));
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
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {bids.map((bid) => (
          <View key={bid.id} style={styles.bidCard}>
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
                <Text style={styles.timeBadgeText}>{bid.timeLabel}</Text>
              </View>
            </View>

            <View style={styles.cardTitleCol}>
              <Text style={styles.bidTitle}>{bid.title}</Text>
              <Text style={styles.bidSpecs} numberOfLines={1}>
                {bid.specs}
              </Text>
            </View>

            <View style={styles.avatarStack}>
              <Image
                source={{ uri: BID_PROFILES[0] }}
                style={[styles.bidProfileAvatar, { zIndex: 3 }]}
              />
              <Image
                source={{ uri: BID_PROFILES[1] }}
                style={[
                  styles.bidProfileAvatar,
                  { zIndex: 2, marginLeft: -8 },
                ]}
              />
              <View style={styles.bidsBadge}>
                <Text style={styles.bidsBadgeText}>+{bid.bidders} bidders</Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.bidActionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View Details"
                onPress={() =>
                  onViewDetails?.({ id: bid.id, title: bid.title })
                }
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
                onPress={() => onSubmitBid?.({ id: bid.id, title: bid.title })}
                style={({ pressed }) => [
                  styles.submitBidBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.submitBidBtnText}>Submit Bid</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={saved[bid.id] ? 'Unsave bid' : 'Save bid'}
                onPress={() => toggleSaved(bid.id)}
                style={({ pressed }) => [
                  styles.bookmarkBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Bookmark
                  size={14}
                  color={GOLD}
                  fill={saved[bid.id] ? GOLD : 'transparent'}
                  strokeWidth={2}
                />
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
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

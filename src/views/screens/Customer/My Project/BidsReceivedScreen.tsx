import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Lock,
  MoreHorizontal,
  ShieldCheck,
  Star,
} from 'lucide-react-native';
import Svg, { Defs, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../../../../controllers/SettingsContext';
import { formatINR } from '../../../../utils/format';
import SortingScreen, { SORT_OPTIONS } from './sortingScreen';
import ProjectMoreSheet from './ProjectMoreSheet';

const GREEN = '#007E3E';
const DARK_TEXT = '#3E3E3E';
const MUTED = '#787A76';

function ProposalDocumentIcon() {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 4.5H17C17.8 4.5 18.5 5.2 18.5 6V19C18.5 19.8 17.8 20.5 17 20.5H8C7.2 20.5 6.5 19.8 6.5 19V6C6.5 5.2 7.2 4.5 8 4.5Z"
        fill="#FFFFFF"
        stroke={GREEN}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 3H15C15.8 3 16.5 3.7 16.5 4.5V17.5C16.5 18.3 15.8 19 15 19H6C5.2 19 4.5 18.3 4.5 17.5V7L8.5 3Z"
        fill="#FFFFFF"
        stroke={GREEN}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M4.5 7H8.5V3"
        fill="#FFFFFF"
        stroke={GREEN}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line x1="7.5" y1="10" x2="13.5" y2="10" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1="7.5" y1="13" x2="13.5" y2="13" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1="7.5" y1="16" x2="11" y2="16" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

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

const MANROPE_REGULAR_FONT = Platform.select({
  android: 'Manrope-Regular',
  ios: 'Manrope',
  default: 'Manrope',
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

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface AMCBidItem {
  id: string;
  vendorName: string;
  monogram: string;
  rating: string;
  price: string;
  fullPayment?: string;
  totalVisits?: number;
  coverage?: string;
  subsidyEstimate?: string;
  panel?: string;
  inverter?: string;
  cable?: string;
  warranty?: string;
  installTime?: string;
  emiAvailable?: boolean;
}

const DEFAULT_SOLAR_BIDS: AMCBidItem[] = [
  {
    id: '1',
    vendorName: 'SunGrid Power',
    monogram: 'SG',
    rating: '4.8 (126) • 8 yrs exp',
    price: '₹2.72 L',
    subsidyEstimate: '~₹78k subsidy est.',
    panel: 'Adani 545W',
    inverter: 'Growatt',
    cable: 'Polycab',
    warranty: '25yr warranty',
    installTime: '3 week install',
    emiAvailable: true,
  },
];

const DEFAULT_AMC_BIDS: AMCBidItem[] = [
  {
    id: '1',
    vendorName: 'SunGrid Power',
    monogram: 'SG',
    rating: '4.8 (126) • 8 yrs exp',
    price: '₹2,000/mo',
    fullPayment: 'Full Payment (12 mo): ₹24,000',
    totalVisits: 7,
    coverage: 'AC, Deep Cleaning, Filters',
  },
  {
    id: '2',
    vendorName: 'EcoSpark Energy',
    monogram: 'ES',
    rating: '4.5 (98) • 6 yrs exp',
    price: '₹2,000/mo',
    fullPayment: 'Full Payment (12 mo): ₹24,000',
    totalVisits: 6,
    coverage: 'AC, Solar Panel Cleaning, Maintenance',
  },
  {
    id: '3',
    vendorName: 'WaterTech Solutions',
    monogram: 'WT',
    rating: '4.9 (150) • 10 yrs exp',
    price: '₹2,000/mo',
    fullPayment: 'Full Payment (12 mo): ₹24,000',
    totalVisits: 8,
    coverage: 'AC, Deep Cleaning, Filters',
  },
];

type BidsReceivedScreenProps = {
  bids?: AMCBidItem[];
  mode?: 'solar' | 'amc';
  projectSubtitle?: string;
  onBack?: () => void;
  onFinalize?: (bid?: AMCBidItem) => void;
  onAskQuestion?: (bid?: AMCBidItem) => void;
  onUnlockBids?: () => void;
  onSelectVendor?: (bid?: AMCBidItem) => void;
  onViewProjectDetails?: () => void;
  onCancelProject?: () => void;
  onNeedHelp?: () => void;
  bidCount?: number;
};

export default function BidsReceivedScreen({
  bids,
  mode = 'solar',
  projectSubtitle = mode === 'amc' ? 'AMC Maintenance Plan' : 'Rooftop Solar 5kW',
  onBack,
  onFinalize,
  onAskQuestion,
  onUnlockBids,
  onSelectVendor,
  onViewProjectDetails,
  onCancelProject,
  onNeedHelp,
  bidCount = 4,
}: BidsReceivedScreenProps) {
  const insets = useSafeAreaInsets();
  const { bid_unlock_fee } = useSettings();
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [selectedSort, setSelectedSort] = useState('newest_1');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const resolvedBids =
    bids ?? (mode === 'amc' ? DEFAULT_AMC_BIDS : DEFAULT_SOLAR_BIDS);

  const priceValue = (value?: string) => {
    const numeric = Number((value ?? '').replace(/[^0-9.]/g, ''));
    return Number.isFinite(numeric) ? numeric : Number.MAX_SAFE_INTEGER;
  };
  const ratingValue = (value?: string) => {
    const numeric = parseFloat((value ?? '').replace(/[^0-9.]/g, ''));
    return Number.isFinite(numeric) ? numeric : 0;
  };
  const installValue = (value?: string) => {
    const numeric = parseInt((value ?? '').replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(numeric) ? numeric : Number.MAX_SAFE_INTEGER;
  };

  const sortedBids = (() => {
    const list = [...resolvedBids];
    switch (selectedSort) {
      case 'lowest_bid':
        return list.sort((a, b) => priceValue(a.price) - priceValue(b.price));
      case 'highest_rated':
        return list.sort((a, b) => ratingValue(b.rating) - ratingValue(a.rating));
      case 'fastest_install':
        return list.sort(
          (a, b) => installValue(a.installTime) - installValue(b.installTime),
        );
      case 'recommended':
        return list.sort(
          (a, b) =>
            ratingValue(b.rating) - ratingValue(a.rating) ||
            priceValue(a.price) - priceValue(b.price),
        );
      default:
        return list;
    }
  })();

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.id === selectedSort)?.label || 'Newest Bids';

  const bodyContent = (
    <>
      {/* Verification + Sort */}
      <View style={styles.topRow}>
        <View style={styles.verifiedPill}>
          <CheckCircle2 size={14} color={GREEN} strokeWidth={2.2} />
          <Text style={styles.verifiedText}>All bids ZBE-verified</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setIsSortOpen(true)}
          style={({ pressed }) => [styles.sortButton, pressed && styles.pressed]}
        >
          <Text style={styles.sortText}>Sort: {currentSortLabel}</Text>
          <ChevronDown size={12} color={DARK_TEXT} strokeWidth={2} />
        </Pressable>
      </View>

      {/* Bids List */}
      <View style={styles.cardsList}>
        {sortedBids.map((bid) => (
          <View key={bid.id} style={styles.bidCard}>
            <Pressable
              accessibilityRole="button"
              onPress={() => onSelectVendor?.(bid)}
              style={({ pressed }) => [pressed && styles.cardPressed]}
            >
              {/* Vendor Row */}
              <View style={styles.vendorRow}>
                <View style={styles.monogram}>
                  <Text style={styles.monogramText}>{bid.monogram}</Text>
                </View>

                <View style={styles.vendorInfo}>
                  <Text style={styles.vendorName}>{bid.vendorName}</Text>
                  <View style={styles.ratingRow}>
                    <Star
                      size={14}
                      color="#F7B53A"
                      strokeWidth={1.5}
                      fill="#F7B53A"
                    />
                    {bid.rating.includes('•') ? (
                      <Text style={styles.ratingText}>
                        <Text style={styles.ratingScore}>
                          {bid.rating.split('•')[0].trim()}
                        </Text>{' '}
                        • {bid.rating.split('•').slice(1).join('•').trim()}
                      </Text>
                    ) : (
                      <Text style={styles.ratingText}>{bid.rating}</Text>
                    )}
                  </View>
                </View>

                <Pressable
                  accessibilityLabel="View bid details"
                  accessibilityRole="button"
                  onPress={() => onSelectVendor?.(bid)}
                  style={({ pressed }) => [styles.chatButton, pressed && styles.pressed]}
                >
                  <ProposalDocumentIcon />
                </Pressable>
              </View>

              {mode === 'amc' ? (
                <>
                  {/* Price: ₹2,000/mo */}
                  <View style={styles.priceRow}>
                    <Text style={styles.price}>{bid.price}</Text>
                  </View>

                  {/* AMC Tag Pills */}
                  <View style={styles.pillsList}>
                    <View style={styles.pillBadge}>
                      <Text style={styles.pillText}>
                        Full Payment (12 mo):{' '}
                        <Text style={styles.pillTextBold}>₹24,000</Text>
                      </Text>
                    </View>

                    <View style={styles.pillBadge}>
                      <Text style={styles.pillText}>
                        Total Visit per Year:{' '}
                        <Text style={styles.pillTextBold}>{bid.totalVisits}</Text>
                      </Text>
                    </View>

                    <View style={styles.pillBadge}>
                      <Text style={styles.pillText}>
                        Coverage:{' '}
                        <Text style={styles.pillTextBold}>{bid.coverage}</Text>
                      </Text>
                    </View>
                  </View>
                </>
              ) : (
                <>
                  {/* Price + Subsidy Row */}
                  <View style={styles.priceRow}>
                    <Text style={styles.price}>{bid.price}</Text>
                    {bid.subsidyEstimate ? (
                      <Text style={styles.subsidy}>{bid.subsidyEstimate}</Text>
                    ) : null}
                  </View>

                  {/* Solar Spec Chips */}
                  <View style={styles.chipsRow}>
                    {bid.panel ? (
                      <View style={styles.chip}>
                        <Text style={styles.chipLabel}>Panel:</Text>
                        <Text style={styles.chipValue}>{bid.panel}</Text>
                      </View>
                    ) : null}
                    {bid.inverter ? (
                      <View style={styles.chip}>
                        <Text style={styles.chipLabel}>Inverter:</Text>
                        <Text style={styles.chipValue}>{bid.inverter}</Text>
                      </View>
                    ) : null}
                    {bid.cable ? (
                      <View style={styles.chip}>
                        <Text style={styles.chipLabel}>Cable:</Text>
                        <Text style={styles.chipValue}>{bid.cable}</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* 3 Highlights Row */}
                  <View style={styles.featuresRow}>
                    <View style={styles.feature}>
                      <ShieldCheck size={17} color={GREEN} strokeWidth={2} />
                      <Text style={styles.featureText}>
                        {bid.warranty || '25yr warranty'}
                      </Text>
                    </View>
                    <View style={styles.feature}>
                      <Clock size={17} color={GREEN} strokeWidth={2} />
                      <Text style={styles.featureText}>
                        {bid.installTime || '3 week install'}
                      </Text>
                    </View>
                    <View style={styles.feature}>
                      <CreditCard size={17} color={GREEN} strokeWidth={2} />
                      <Text style={styles.featureText}>
                        {bid.emiAvailable === false
                          ? 'EMI N/A'
                          : 'EMI available'}
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </Pressable>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Finalize Vendor"
                onPress={() => onFinalize?.(bid)}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryText}>Finalize Vendor</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ask a question"
                onPress={() => onAskQuestion?.(bid)}
                style={({ pressed }) => [
                  styles.outlineButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.outlineText}>Ask a question</Text>
              </Pressable>
            </View>
          </View>
        ))}

        {/* 3 More Bids Waiting Unlock Card (Solar flow) */}
        {mode === 'solar' ? (
          <View style={styles.lockedCard}>
            <View style={styles.lockedTop}>
              <View style={styles.lockBox}>
                <Lock size={20} color="#F7B53A" strokeWidth={2} />
              </View>
              <View style={styles.lockedTextWrap}>
                <Text style={styles.lockedTitle}>3 more bids waiting</Text>
                <Text style={styles.lockedBody}>
                  Unlock all bids in full detail to compare side by side
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Unlock all bids"
              onPress={onUnlockBids}
              style={({ pressed }) => [
                styles.unlockButtonWrap,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.unlockButton}>
                <Svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 306 44"
                  preserveAspectRatio="none"
                  style={StyleSheet.absoluteFill}
                >
                  <Defs>
                    <RadialGradient
                      id="unlockGrad"
                      cx="50%"
                      cy="50%"
                      rx="50%"
                      ry="50%"
                      fx="50%"
                      fy="50%"
                    >
                      <Stop offset="0%" stopColor="#FFE2AB" />
                      <Stop offset="100%" stopColor="#F7B53A" />
                    </RadialGradient>
                  </Defs>
                  <Rect width="306" height="44" fill="url(#unlockGrad)" />
                </Svg>
                <Text style={styles.unlockText}>
                  {bid_unlock_fee !== null
                    ? `Unlock all bids • ${formatINR(bid_unlock_fee)}`
                    : 'Unlock all bids'}
                </Text>
              </View>
            </Pressable>
          </View>
        ) : null}
      </View>
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color={DARK_TEXT} strokeWidth={2} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Bids Received • {bidCount}</Text>
          <Text style={styles.headerSubtitle}>{projectSubtitle}</Text>
        </View>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => setIsMenuOpen(true)}
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color={DARK_TEXT} strokeWidth={2} />
        </Pressable>
      </View>

      {mode === 'solar' ? (
        <View
          style={[
            styles.solarWrap,
            { paddingBottom: Math.max(insets.bottom, 10) + 6 },
          ]}
        >
          {bodyContent}
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {bodyContent}
        </ScrollView>
      )}

      {/* Sort By Bottom Sheet */}
      <SortingScreen
        visible={isSortOpen}
        selectedOption={selectedSort}
        onClose={() => setIsSortOpen(false)}
        onContinue={(opt) => setSelectedSort(opt)}
      />

      {/* 3-Dot Options Bottom Sheet */}
      <ProjectMoreSheet
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onViewProjectDetails={onViewProjectDetails}
        onCancelProject={onCancelProject}
        onNeedHelp={onNeedHelp}
        showHomeIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFAFA' },
  pressed: { opacity: 0.88 },
  cardPressed: { opacity: 0.96 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, gap: 4 },
  headerTitle: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    color: MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  moreButton: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 14, gap: 14 },
  solarWrap: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 14,
  },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 157,
    height: 28,
    backgroundColor: '#007E3E1A',
    borderRadius: 100,
    paddingTop: 6,
    paddingRight: 10,
    paddingBottom: 6,
    paddingLeft: 10,
    opacity: 1,
  },
  verifiedText: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 138,
    height: 28,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingTop: 6,
    paddingRight: 10,
    paddingBottom: 6,
    paddingLeft: 10,
    opacity: 1,
  },
  sortText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Cards list & Bid Card */
  cardsList: {
    gap: 12,
    width: '100%',
    alignItems: 'center',
  },
  bidCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 18,
    opacity: 1,
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E5E5',
  },
  vendorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  monogram: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#007E3E1A',
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    color: GREEN,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  vendorInfo: { flex: 1, gap: 3 },
  vendorName: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0,
    textDecorationLine: 'underline',
    includeFontPadding: false,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  ratingScore: {
    color: DARK_TEXT,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  ratingText: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chatButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  price: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 32,
    lineHeight: 32,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subsidy: {
    color: GREEN,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    height: 23,
    backgroundColor: '#3E3E3E0F',
    borderRadius: 6,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    opacity: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chipLabel: {
    color: DARK_TEXT,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chipValue: {
    color: '#000000',
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  featuresRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 4,
  },
  feature: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  featureText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },

  pillsList: {
    gap: 6,
    marginTop: 10,
  },
  pillBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F4F5F7',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pillText: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 16,
    color: MUTED,
  },
  pillTextBold: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 16,
    color: DARK_TEXT,
  },

  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    height: 38,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 13,
    includeFontPadding: false,
  },
  outlineButton: {
    flex: 1,
    height: 38,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 13,
    includeFontPadding: false,
  },

  lockedCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 178,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    gap: 16,
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
  },
  lockedTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lockBox: {
    width: 48,
    height: 48,
    borderRadius: 100,
    opacity: 1,
    backgroundColor: '#F5BF5A24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTextWrap: { flex: 1, gap: 3 },
  lockedTitle: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    textAlign: 'center',
    alignSelf: 'flex-start',
    includeFontPadding: false,
  },
  lockedBody: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
  },
  unlockButtonWrap: {
    width: '100%',
    alignSelf: 'center',
    borderRadius: 42,
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6.5,
    elevation: 6,
  },
  unlockButton: {
    width: '100%',
    height: 44,
    borderRadius: 42,
    paddingTop: 10,
    paddingRight: 16,
    paddingBottom: 10,
    paddingLeft: 16,
    gap: 8,
    opacity: 1,
    backgroundColor: '#F7B53A',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
});

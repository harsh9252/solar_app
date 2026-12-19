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
import { ArrowLeft, Plus, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import ContractDetailsScreen from './ContractDetailsScreen';
import MaintenancePending from './MaintenancePending';

const GREEN = '#007E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_DIVIDER = '#F0F0F0';
const NAVY = '#153B73';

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

export interface ExpiredContractItem {
  id: string;
  title: string;
  planName: string;
  validity: string;
  visitsConsumed: number;
  totalVisits: number;
}

const DEFAULT_EXPIRED_CONTRACTS: ExpiredContractItem[] = [
  {
    id: 'e1',
    title: 'Solar Array - 10 kW',
    planName: 'Premium Plan',
    validity: 'Valid: June 1, 2025 - May 31, 2026',
    visitsConsumed: 6,
    totalVisits: 6,
  },
  {
    id: 'e2',
    title: 'Solar Array - 10 kW',
    planName: 'Premium Plan',
    validity: 'Valid: June 1, 2025 - May 31, 2026',
    visitsConsumed: 6,
    totalVisits: 6,
  },
];

export type MaintenanceExpiredScreenProps = {
  contracts?: ExpiredContractItem[];
  onBack?: () => void;
  onPostNewContract?: () => void;
  onTabChange?: (tab: 'pending' | 'active' | 'expired') => void;
  onSelectContract?: (contract: ExpiredContractItem) => void;
};

export default function MaintenanceExpiredScreen({
  contracts = DEFAULT_EXPIRED_CONTRACTS,
  onBack,
  onPostNewContract,
  onTabChange,
  onSelectContract,
}: MaintenanceExpiredScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedContract, setSelectedContract] = useState<ExpiredContractItem | null>(null);
  const [viewingPostContract, setViewingPostContract] = useState(false);

  if (viewingPostContract) {
    return (
      <MaintenancePending
        onBack={() => setViewingPostContract(false)}
        onAddNewProject={() => onPostNewContract?.()}
      />
    );
  }

  if (selectedContract) {
    return (
      <ContractDetailsScreen
        contractId="DSP-09397"
        projectName="Green Villa Rooftop"
        planName={selectedContract.planName}
        statusBadge="EXPIRED"
        validity="June 1, 2025 – May 31, 2026"
        amcId="AMC-2025-0042"
        visitsConsumed={selectedContract.visitsConsumed}
        totalVisits={selectedContract.totalVisits}
        onBack={() => setSelectedContract(null)}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 222, background: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top,
          },
        ]}
      >
        {/* Top Header Navigation Row */}
        <View style={styles.headerContentRow}>
          {/* Back trigger box: width: 34, height: 34, radius: 34px, bg: #FFFFFF14 */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButtonBox,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          {/* Title: Annual Maintenance Contract (Bricolage Grotesque, 800 ExtraBold, 24px, #FFFFFF) */}
          <Text style={styles.headerTitle}>
            Annual Maintenance{'\n'}Contract
          </Text>
        </View>

        {/* ==================================================================
            COMPONENT-1: Post a New Contract Button
            layout: width: 342, height: 53, border-radius: 42px
            background: radial-gradient(50% 50% at 50% 50%, #FFE2AB 0%, #F7B53A 100%)
            box-shadow: 0px 0px 6.5px 0px #EAA018
           ================================================================== */}
        <View style={styles.postContractWrap}>
          <Pressable
            accessibilityLabel="Post a New Contract"
            accessibilityRole="button"
            onPress={() => {
              setViewingPostContract(true);
              onPostNewContract?.();
            }}
            style={({ pressed }) => [
              styles.postContractBtn,
              pressed && styles.pressed,
            ]}
          >
            {/* Radial Gradient SVG Background */}
            <View
              style={[StyleSheet.absoluteFill, styles.radialGradWrap]}
              pointerEvents="none"
            >
              <Svg width="100%" height="100%">
                <Defs>
                  <RadialGradient
                    id="goldRadialExpired"
                    cx="50%"
                    cy="50%"
                    r="50%"
                    fx="50%"
                    fy="50%"
                  >
                    <Stop offset="0%" stopColor="#FFE2AB" stopOpacity={1} />
                    <Stop offset="100%" stopColor="#F7B53A" stopOpacity={1} />
                  </RadialGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#goldRadialExpired)" />
              </Svg>
            </View>

            {/* Button Inner Content */}
            <View style={styles.postContractContent}>
              <Plus size={18} color="#1F2937" strokeWidth={2.6} />
              <Text style={styles.postContractText}>Post a New Contract</Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* ==================================================================
          2. FILTER TABS (Pending | Active | Expired)
          layout: width: 85, height: 35, border-radius: 100px, padding: 8px 16px
         ================================================================== */}
      <View style={styles.filterTabsRow}>
        {/* Pending Tab */}
        <Pressable
          accessibilityLabel="Pending contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: false }}
          onPress={() => onTabChange?.('pending')}
          style={({ pressed }) => [
            styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.filterTabTextInactive}>Pending</Text>
        </Pressable>

        {/* Active Tab */}
        <Pressable
          accessibilityLabel="Active contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: false }}
          onPress={() => onTabChange?.('active')}
          style={({ pressed }) => [
            styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.filterTabTextInactive}>Active</Text>
        </Pressable>

        {/* Expired Tab (Active: width: 85, height: 35, bg: #007E3E, shadow #0D7C5F33) */}
        <Pressable
          accessibilityLabel="Expired contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: true }}
          onPress={() => onTabChange?.('expired')}
          style={({ pressed }) => [
            styles.filterTabActive,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.filterTabTextActive}>Expired</Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. EXPIRED CONTRACT CARDS LIST (width: 336, height: 182, gap: 12px)
         ================================================================== */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardsContainer}>
          {contracts.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${item.planName}`}
              onPress={() => {
                setSelectedContract(item);
                onSelectContract?.(item);
              }}
              style={({ pressed }) => [
                styles.expiredCard,
                pressed && styles.pressed,
              ]}
            >
              {/* Left Accent Strip (#153B73) */}
              <View style={styles.leftAccentStrip} />

              <View style={styles.cardInner}>
                {/* Top Row: Icon Box + Title + Subtitle */}
                <View style={styles.cardTopRow}>
                  <View style={styles.sunIconBox}>
                    <Sun size={24} color={NAVY} strokeWidth={2.2} />
                  </View>

                  <View style={styles.titleCol}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardSubtitle}>{item.planName}</Text>
                  </View>
                </View>

                {/* Divider Line 1 */}
                <View style={styles.cardDivider} />

                {/* Validity Text */}
                <Text style={styles.validityText}>{item.validity}</Text>

                {/* Divider Line 2 */}
                <View style={styles.cardDivider} />

                {/* Visits Consumed Row */}
                <View style={styles.visitsHeaderRow}>
                  <Text style={styles.visitsLabel}>Visit Consumed</Text>
                  <Text style={styles.visitsCountText}>
                    {item.visitsConsumed}/{item.totalVisits}
                  </Text>
                </View>

                {/* Progress Track (width: 302, height: 8, radius: 4px, bg: #007E3E) */}
                <View style={styles.progressTrack}>
                  <View style={styles.progressFill} />
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8F9F8',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* ==================================================================
      1. HEADER BLOCK (width: 390, height: 198, paddingBottom: 20, opacity: 1)
     ================================================================== */
  headerBlock: {
    width: '100%',
    height: 187,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
    gap: 16,
    opacity: 1,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 34,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Post a New Contract Button */
  postContractWrap: {
    width: '100%',
    alignItems: 'center',
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6.5,
    elevation: 6,
  },
  postContractBtn: {
    width: '100%',
    maxWidth: 342,
    height: 42,
    borderRadius: 42,
    paddingVertical: 7,
    paddingHorizontal: 16,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 1,
  },
  radialGradWrap: {
    borderRadius: 42,
    overflow: 'hidden',
  },
  postContractContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  postContractText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: '#1F2937',
  },

  /* ==================================================================
      2. FILTER TABS ROW
     ================================================================== */
  filterTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  filterTabActive: {
    width: 85,
    height: 35,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  filterTabInactive: {
    width: 85,
    height: 35,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  filterTabTextActive: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  filterTabTextInactive: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    color: MUTED_GRAY,
  },

  /* ==================================================================
      3. CONTRACT CARDS LIST (width: 336, height: 182, gap: 12px)
     ================================================================== */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  cardsContainer: {
    gap: 12,
    alignItems: 'center',
  },
  expiredCard: {
    width: '100%',
    maxWidth: 336,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    position: 'relative',
  },
  leftAccentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: NAVY,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  cardInner: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 18,
    paddingLeft: 22,
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sunIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8EBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 16,
    color: MUTED_GRAY,
  },
  cardDivider: {
    height: 1,
    backgroundColor: BORDER_DIVIDER,
  },
  validityText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
    fontWeight: '400',
  },
  visitsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  visitsLabel: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
    fontWeight: '400',
  },
  visitsCountText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: GREEN,
  },
  progressTrack: {
    width: '100%',
    maxWidth: 302,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: 8,
    backgroundColor: GREEN,
    borderRadius: 4,
  },
});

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
import { ArrowLeft, Plus, SolarPanel, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import ContractDetailsScreen from './ContractDetailsScreen';
import MaintenancePending from './MaintenancePending';
import BidsReceivedScreen from '../My Project/BidsReceivedScreen';
import MaintenanceExpiredScreen from './MaintenanceExpiredScreen';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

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

const AVATAR_1 = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
const AVATAR_2 = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80';

function BatteryChargerIcon({ color = '#153B73' }: { color?: string }) {
  return (
    <Svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 5H4C3.44772 5 3 5.44772 3 6V18C3 18.5523 3.44772 19 4 19H6"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Path
        d="M18 5H20C20.5523 5 21 5.44772 21 6V18C21 18.5523 20.5523 19 20 19H18"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Path
        d="M13 6.5L8.5 13.5H13.5L11 18"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export type MaintenanceTab = 'pending' | 'active' | 'expired';

export interface MaintenanceContractItem {
  id: string;
  title: string;
  subtitle?: string;
  planName: string;
  validity: string;
  nextVisit: string;
  visitsConsumed: number;
  totalVisits: number;
  status: MaintenanceTab;
  bidsCount?: number;
  bidsText?: string;
  badgeText?: string;
  price?: string;
  iconType?: 'battery' | 'solar';
}

const CONTRACTS_DATA: MaintenanceContractItem[] = [
  {
    id: '1',
    title: 'Solar Array - 10 kW',
    planName: 'Premium Plan',
    validity: 'Valid: June 1, 2025 - May 31, 2026',
    nextVisit: 'Next Visit: July 12, 2025',
    visitsConsumed: 3,
    totalVisits: 6,
    status: 'active',
  },
  {
    id: '2',
    title: 'Solar Array - 10 kW',
    planName: 'Premium Plan',
    validity: 'Valid: June 1, 2025 - May 31, 2026',
    nextVisit: 'Next Visit: July 12, 2025',
    visitsConsumed: 3,
    totalVisits: 6,
    status: 'active',
  },
  {
    id: 'p1',
    title: 'Solar Roof -5kW',
    subtitle: '5 kW • Residential • Chandigarh',
    planName: 'Standard Plan',
    validity: 'Valid: Aug 1, 2025 - Jul 31, 2026',
    nextVisit: 'Verification Pending',
    visitsConsumed: 0,
    totalVisits: 4,
    status: 'pending',
    bidsCount: 4,
    bidsText: '4 bids received',
    badgeText: '+2',
    price: '₹18,000/mo',
    iconType: 'battery',
  },
  {
    id: 'p2',
    title: 'Solar Wind\nTurbine -10kW',
    subtitle: '10 kW • Commercial • Pune',
    planName: 'Standard Plan',
    validity: 'Valid: Sep 1, 2025 - Aug 31, 2026',
    nextVisit: 'Verification Pending',
    visitsConsumed: 0,
    totalVisits: 6,
    status: 'pending',
    bidsCount: 5,
    bidsText: '5 bids received',
    badgeText: '+3',
    price: '₹32,000/mo',
    iconType: 'solar',
  },
  {
    id: 'p3',
    title: 'Solar Power\nStation -50kW',
    subtitle: '50 kW • Industrial • Kolkata',
    planName: 'Commercial Plan',
    validity: 'Valid: Oct 1, 2025 - Sep 30, 2026',
    nextVisit: 'Verification Pending',
    visitsConsumed: 0,
    totalVisits: 6,
    status: 'pending',
    bidsCount: 2,
    bidsText: '2 bid received',
    badgeText: '0',
    price: '₹25,000/mo',
    iconType: 'solar',
  },
  {
    id: 'p4',
    title: 'Solar Wind\nTurbine -10kW',
    subtitle: '10 kW • Commercial • Pune',
    planName: 'Standard Plan',
    validity: 'Valid: Nov 1, 2025 - Oct 31, 2026',
    nextVisit: 'Verification Pending',
    visitsConsumed: 0,
    totalVisits: 6,
    status: 'pending',
    bidsCount: 4,
    bidsText: '4 bids received',
    badgeText: '+2',
    price: '₹32,000/mo',
    iconType: 'solar',
  },
  {
    id: '4',
    title: 'Commercial Solar - 25 kW',
    planName: 'Enterprise Plan',
    validity: 'Valid: Jan 1, 2024 - Dec 31, 2024',
    nextVisit: 'Contract Expired',
    visitsConsumed: 8,
    totalVisits: 8,
    status: 'expired',
  },
];

export type MaintenanceActiveProps = {
  onBack?: () => void;
  onPostNewContract?: () => void;
  onSelectContract?: (contract: MaintenanceContractItem) => void;
};

export default function MaintenanceActive({
  onBack,
  onPostNewContract,
  onSelectContract,
}: MaintenanceActiveProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<MaintenanceTab>('active');
  const [selectedContract, setSelectedContract] = useState<MaintenanceContractItem | null>(null);
  const [viewingPostContract, setViewingPostContract] = useState(false);

  if (viewingPostContract) {
    return (
      <MaintenancePending
        onBack={() => {
          setViewingPostContract(false);
        }}
        onAddNewProject={() => {
          onPostNewContract?.();
        }}
        onSelectProject={(_project) => {
          // Can handle project selection
        }}
      />
    );
  }

  if (selectedContract) {
    if (selectedContract.status === 'pending') {
      return (
        <BidsReceivedScreen
          mode="amc"
          bidCount={4}
          onBack={() => setSelectedContract(null)}
        />
      );
    }

    return (
      <ContractDetailsScreen
        projectName="Green Villa Rooftop"
        planName={selectedContract.planName}
        statusBadge={selectedContract.status.toUpperCase()}
        validity="June 1, 2025 – May 31, 2026"
        amcId="AMC-2025-0042"
        visitsConsumed={selectedContract.visitsConsumed}
        totalVisits={selectedContract.totalVisits}
        onBack={() => setSelectedContract(null)}
      />
    );
  }

  if (activeTab === 'expired') {
    return (
      <MaintenanceExpiredScreen
        onBack={onBack}
        onPostNewContract={() => {
          setViewingPostContract(true);
          onPostNewContract?.();
        }}
        onTabChange={(tab) => setActiveTab(tab)}
        onSelectContract={(contract) => {
          setSelectedContract({
            id: contract.id,
            title: contract.title,
            planName: contract.planName,
            validity: contract.validity,
            nextVisit: 'Contract Expired',
            visitsConsumed: contract.visitsConsumed,
            totalVisits: contract.totalVisits,
            status: 'expired',
          });
        }}
      />
    );
  }

  const filteredContracts = CONTRACTS_DATA.filter(
    (item) => item.status === activeTab
  );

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
                    id="goldRadialAMC"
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
                <Rect width="100%" height="100%" fill="url(#goldRadialAMC)" />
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
          2. FILTER TABS (Pending, Active, Expired)
         ================================================================== */}
      <View style={styles.filterTabsRow}>
        {/* Pending Tab */}
        <Pressable
          accessibilityLabel="Pending contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'pending' }}
          onPress={() => setActiveTab('pending')}
          style={({ pressed }) => [
            activeTab === 'pending'
              ? styles.filterTabActive
              : styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              activeTab === 'pending'
                ? styles.filterTabTextActive
                : styles.filterTabTextInactive,
            ]}
          >
            Pending
          </Text>
        </Pressable>

        {/* Active Tab (width: 76, height: 35, bg: #007E3E, shadow #0D7C5F33) */}
        <Pressable
          accessibilityLabel="Active contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'active' }}
          onPress={() => setActiveTab('active')}
          style={({ pressed }) => [
            activeTab === 'active'
              ? styles.filterTabActive
              : styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              activeTab === 'active'
                ? styles.filterTabTextActive
                : styles.filterTabTextInactive,
            ]}
          >
            Active
          </Text>
        </Pressable>

        {/* Expired Tab */}
        <Pressable
          accessibilityLabel="Expired contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: false }}
          onPress={() => setActiveTab('expired')}
          style={({ pressed }) => [
            styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              styles.filterTabTextInactive,
            ]}
          >
            Expired
          </Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. CONTRACT CARDS LIST (width: 342, height: 202, radius: 20px)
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
          {filteredContracts.map((contract) => {
            if (activeTab === 'pending') {
              return (
                <Pressable
                  key={contract.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${contract.title}, ${contract.subtitle || contract.planName}`}
                  onPress={() => {
                    setSelectedContract(contract);
                    onSelectContract?.(contract);
                  }}
                  style={({ pressed }) => [
                    styles.pendingContractCard,
                    pressed && styles.pressed,
                  ]}
                >
                  {/* Left Accent Strip (#153B73) */}
                  <View style={styles.pendingLeftAccentStrip} />

                  <View style={styles.pendingCardInner}>
                    {/* Top Row: 52x52 Icon + Title & Subtitle */}
                    <View style={styles.pendingCardTopRow}>
                      <View style={styles.pendingIconBox}>
                        {contract.iconType === 'battery' ? (
                          <BatteryChargerIcon />
                        ) : (
                          <SolarPanel size={24} color="#153B73" strokeWidth={2} />
                        )}
                      </View>

                      <View style={styles.pendingTitleCol}>
                        <Text style={styles.pendingCardTitle}>{contract.title}</Text>
                        <Text style={styles.pendingCardSubtitle}>
                          {contract.subtitle || contract.planName}
                        </Text>
                      </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.pendingDivider} />

                    {/* Bottom Row: Avatars + Bids Count & Price */}
                    <View style={styles.pendingBottomRow}>
                      <View style={styles.pendingBidsLeft}>
                        <View style={styles.avatarStack}>
                          <Image source={{ uri: AVATAR_1 }} style={styles.avatarImg} />
                          <Image
                            source={{ uri: AVATAR_2 }}
                            style={[styles.avatarImg, styles.avatarOverlap]}
                          />
                          <View style={[styles.avatarBadge, styles.avatarOverlap]}>
                            <Text style={styles.avatarBadgeText}>
                              {contract.badgeText || '+2'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.bidsReceivedText}>
                          {contract.bidsText || `${contract.bidsCount || 4} bids received`}
                        </Text>
                      </View>

                      <Text style={styles.pendingPriceText}>
                        {contract.price || '₹18,000/mo'}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            }

            const progressRatio = Math.min(
              contract.visitsConsumed / Math.max(contract.totalVisits, 1),
              1
            );
            const progressPercent = `${Math.round(progressRatio * 100)}%`;

            return (
              <Pressable
                key={contract.id}
                accessibilityRole="button"
                accessibilityLabel={`${contract.title}, ${contract.planName}`}
                onPress={() => {
                  setSelectedContract(contract);
                  onSelectContract?.(contract);
                }}
                style={({ pressed }) => [
                  styles.contractCard,
                  pressed && styles.pressed,
                ]}
              >
                {/* Left Green Accent Strip */}
                <View style={styles.leftGreenStrip} />

                <View style={styles.cardInner}>
                  {/* Top Header Row: Icon + Title + Plan */}
                  <View style={styles.cardTopRow}>
                    <View style={styles.sunIconBox}>
                      <Sun size={24} color={GREEN} strokeWidth={2.2} />
                    </View>

                    <View style={styles.titleCol}>
                      <Text style={styles.cardTitle}>{contract.title}</Text>
                      <Text style={styles.cardSubtitle}>
                        {contract.planName}
                      </Text>
                    </View>
                  </View>

                  {/* Divider line */}
                  <View style={styles.cardDivider} />

                  {/* Validity & Next Visit Details */}
                  <View style={styles.datesCol}>
                    <Text style={styles.validityText}>{contract.validity}</Text>
                    <Text style={styles.nextVisitText}>{contract.nextVisit}</Text>
                  </View>

                  {/* Divider line between Next Visit and Visit Consumed */}
                  <View style={styles.cardDivider} />

                  {/* Visits Consumed Info Row */}
                  <View style={styles.visitsHeaderRow}>
                    <Text style={styles.visitsLabel}>Visit Consumed</Text>
                    <Text style={styles.visitsCountText}>
                      {contract.visitsConsumed}/{contract.totalVisits}
                    </Text>
                  </View>

                  {/* Progress Track (width: 302, height: 8, radius: 4px) */}
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: progressPercent as any },
                      ]}
                    />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.9,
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
    gap: 14,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
    flex: 1,
  },

  /* ==================================================================
      COMPONENT-1: Post a New Contract Button
     ================================================================== */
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
    alignItems: 'center',
    justifyContent: 'center',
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
    minWidth: 76,
    height: 35,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  filterTabInactive: {
    minWidth: 85,
    height: 35,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  filterTabText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 17,
  },
  filterTabTextActive: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  filterTabTextInactive: {
    fontWeight: '500',
    color: MUTED_GRAY,
  },

  /* ==================================================================
      3. CONTRACT CARD LAYOUT (width: 342, height: 202, radius: 20px)
     ================================================================== */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  cardsContainer: {
    gap: 12,
  },
  contractCard: {
    width: '100%',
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
    borderColor: '#F0F0F0',
  },
  leftGreenStrip: {
    width: 5,
    height: '100%',
    backgroundColor: GREEN,
  },
  cardInner: {
    flex: 1,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 20,
    gap: 8,
    justifyContent: 'space-between',
  },

  /* Top Row */
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sunIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 126, 62, 0.08)',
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
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },

  /* Card Divider */
  cardDivider: {
    height: 1,
    backgroundColor: BORDER_LIGHT,
    marginVertical: 0,
  },

  /* Dates */
  datesCol: {
    gap: 2,
  },
  validityText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    color: MUTED_GRAY,
  },
  nextVisitText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
    color: INK_DARK,
  },

  /* Visits Consumed */
  visitsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 0,
  },
  visitsLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },
  visitsCountText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: GREEN,
  },

  /* Progress Track (width: 302, height: 7, radius: 3.5px) */
  progressTrack: {
    width: '100%',
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 3.5,
  },

  /* ==================================================================
      4. PENDING CONTRACT CARD (width: 342, radius: 20px, navy left strip)
     ================================================================== */
  pendingContractCard: {
    width: '100%',
    maxWidth: 342,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  pendingLeftAccentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: '#153B73',
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  pendingCardInner: {
    paddingLeft: 20,
    paddingRight: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  pendingCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pendingIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#E8EBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingTitleCol: {
    flex: 1,
  },
  pendingCardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  pendingCardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#787A76',
    marginTop: 3,
  },
  pendingDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginTop: 14,
    marginBottom: 12,
  },
  pendingBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pendingBidsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarImg: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#DCE9DF',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  avatarOverlap: {
    marginLeft: -6,
  },
  avatarBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#007E3E',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadgeText: {
    fontFamily: 'Manrope',
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bidsReceivedText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    color: '#4A5568',
  },
  pendingPriceText: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 17,
    fontWeight: '800',
    color: '#1C2520',
  },
});

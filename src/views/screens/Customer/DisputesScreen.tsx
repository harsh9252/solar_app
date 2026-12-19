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
import { ArrowLeft, BatteryCharging, Sun, Zap } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DisputeDetailsScreen from './DisputeDetailsScreen';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const GOLD_ACCENT = '#F7B53A';
const GOLD_ICON_BG = 'rgba(247, 181, 58, 0.15)'; // #F7B53A26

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

type DisputeTab = 'open' | 'closed';

interface DisputeItem {
  id: string;
  title: string;
  issue: string;
  filedDate: string;
  projectId: string;
  iconType: 'battery' | 'sun' | 'zap';
  status: 'open' | 'closed';
  accentColor?: string;
}

const DISPUTES_DATA: DisputeItem[] = [
  {
    id: '1',
    title: 'Solar Roof',
    issue: 'Delayed Installation',
    filedDate: '14 Oct 2026',
    projectId: 'ZBE-98201',
    iconType: 'zap',
    status: 'open',
  },
  {
    id: '2',
    title: 'Solar Wind Turbine',
    issue: 'Quality Issue',
    filedDate: '08 Oct 2026',
    projectId: 'ZBE-98201',
    iconType: 'sun',
    status: 'open',
  },
  {
    id: '3',
    title: 'Rooftop Solar Array',
    issue: 'Missing Inverter Cable',
    filedDate: '01 Oct 2026',
    projectId: 'ZBE-98202',
    iconType: 'battery',
    status: 'open',
  },
  {
    id: '4',
    title: 'Commercial Solar 20kW',
    issue: 'Connection Delay',
    filedDate: '25 Sep 2026',
    projectId: 'ZBE-98203',
    iconType: 'sun',
    status: 'open',
  },
  {
    id: '5',
    title: 'Solar Battery Storage',
    issue: 'Resolved: Replaced Inverter',
    filedDate: '15 Sep 2026',
    projectId: 'ZBE-98110',
    iconType: 'battery',
    status: 'closed',
    accentColor: GREEN,
  },
  {
    id: '6',
    title: 'Rooftop Solar 5kW',
    issue: 'Resolved: Service Complete',
    filedDate: '02 Sep 2026',
    projectId: 'ZBE-98108',
    iconType: 'sun',
    status: 'closed',
    accentColor: GREEN,
  },
  {
    id: '7',
    title: 'Commercial Array 15kW',
    issue: 'Resolved: Inspection Passed',
    filedDate: '20 Aug 2026',
    projectId: 'ZBE-98105',
    iconType: 'zap',
    status: 'closed',
    accentColor: GREEN,
  },
];

export type DisputesScreenProps = {
  onBack?: () => void;
  onSelectDispute?: (dispute: DisputeItem) => void;
};

export default function DisputesScreen({
  onBack,
  onSelectDispute,
}: DisputesScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<DisputeTab>('open');
  const [selectedDispute, setSelectedDispute] = useState<DisputeItem | null>(null);

  if (selectedDispute) {
    return (
      <DisputeDetailsScreen
        disputeId={`DSP-09${selectedDispute.id}97`}
        filedDate={selectedDispute.filedDate}
        projectName={selectedDispute.title}
        disputeReason={selectedDispute.issue}
        reviewStepActive={selectedDispute.status === 'open'}
        initialResolved={selectedDispute.status === 'closed'}
        onBack={() => setSelectedDispute(null)}
      />
    );
  }

  const openList = DISPUTES_DATA.filter((item) => item.status === 'open');
  const closedList = DISPUTES_DATA.filter((item) => item.status === 'closed');
  const displayedList = activeTab === 'open' ? openList : closedList;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 125, background: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back button box (width: 34, height: 34, radius: 34px, bg: #FFFFFF14) */}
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

          {/* Title: Disputes (Bricolage Grotesque, 800 ExtraBold, 24px, #FFFFFF) */}
          <Text style={styles.headerTitle}>Disputes</Text>
        </View>
      </View>

      {/* ==================================================================
          2. FILTER TABS ROW (Open (4) & Closed (3))
         ================================================================== */}
      <View style={styles.filterTabsRow}>
        {/* Open Tab: width ~92, height: 35, radius: 100px, background: #007E3E */}
        <Pressable
          accessibilityLabel={`Open (${openList.length})`}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'open' }}
          onPress={() => setActiveTab('open')}
          style={({ pressed }) => [
            activeTab === 'open'
              ? styles.filterTabOpenActive
              : styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              activeTab === 'open'
                ? styles.filterTabTextActive
                : styles.filterTabTextInactive,
            ]}
          >
            Open ({openList.length})
          </Text>
        </Pressable>

        {/* Closed Tab: width ~100, height: 35, border: 1px solid #E5E5E5, bg: #FFFFFF */}
        <Pressable
          accessibilityLabel={`Closed (${closedList.length})`}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'closed' }}
          onPress={() => setActiveTab('closed')}
          style={({ pressed }) => [
            activeTab === 'closed'
              ? styles.filterTabOpenActive
              : styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.filterTabText,
              activeTab === 'closed'
                ? styles.filterTabTextActive
                : styles.filterTabTextInactive,
            ]}
          >
            Closed ({closedList.length})
          </Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. DISPUTES LIST CARDS (width: 342, height: 95, radius: 20px, bg: #FFFFFF)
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
          {displayedList.map((item) => {
            const stripColor = item.accentColor || GOLD_ACCENT;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}, ${item.issue}`}
                onPress={() => {
                  setSelectedDispute(item);
                  onSelectDispute?.(item);
                }}
                style={({ pressed }) => [
                  styles.projectCard,
                  pressed && styles.pressed,
                ]}
              >
                {/* Left accent vertical indicator strip */}
                <View
                  style={[
                    styles.leftAccentStrip,
                    { backgroundColor: stripColor },
                  ]}
                />

                {/* Card Inner Content */}
                <View style={styles.cardContentRow}>
                  {/* Project Icon Box (52x52, radius: 14px, bg: #F7B53A26 or #E8F5E9 for closed) */}
                  <View
                    style={[
                      styles.projectIconBox,
                      item.status === 'closed'
                        ? styles.projectIconBoxClosed
                        : null,
                    ]}
                  >
                    {item.iconType === 'sun' ? (
                      <Sun
                        size={22}
                        color={stripColor}
                        strokeWidth={item.status === 'closed' ? 2 : 2.2}
                      />
                    ) : item.iconType === 'battery' ? (
                      <BatteryCharging
                        size={22}
                        color={stripColor}
                        strokeWidth={item.status === 'closed' ? 2 : 2.2}
                      />
                    ) : (
                      <Zap
                        size={22}
                        color={stripColor}
                        strokeWidth={item.status === 'closed' ? 2 : 2.2}
                      />
                    )}
                  </View>

                  {/* Text Details Column */}
                  <View style={styles.cardTextCol}>
                    {/* Title: Solar Roof / Solar Wind Turbine (Bricolage Grotesque, 700 Bold, 16px, #3E3E3E) */}
                    <Text style={styles.projectTitle} numberOfLines={1}>
                      {item.title}
                    </Text>

                    {/* Metadata Line */}
                    <Text style={styles.projectMeta} numberOfLines={2}>
                      {item.issue} • Filed: {item.filedDate} • ID: {item.projectId}
                    </Text>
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
      1. HEADER BLOCK (width: 390, height: 125, background: #111111)
     ================================================================== */
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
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
  },

  /* ==================================================================
      2. FILTER TABS ROW
     ================================================================== */
  filterTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  filterTabOpenActive: {
    minWidth: 92,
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
    minWidth: 100,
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
      3. PROJECT CARD LAYOUT (width: 342, height: 95, radius: 20px, bg: #FFFFFF)
     ================================================================== */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  cardsContainer: {
    gap: 14,
  },
  projectCard: {
    width: '100%',
    minHeight: 95,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  leftAccentStrip: {
    width: 5,
    height: '100%',
  },
  cardContentRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  projectIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: GOLD_ICON_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectIconBoxClosed: {
    backgroundColor: '#E8F5E9',
  },
  cardTextCol: {
    flex: 1,
    gap: 4,
  },
  projectTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  projectMeta: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0,
    color: MUTED_GRAY,
  },
});

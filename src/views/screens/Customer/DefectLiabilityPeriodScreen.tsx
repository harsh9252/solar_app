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
import ServiceRequestDetailsScreen from './ServiceRequestDetailsScreen';
import RaiseServiceRequestScreen from './RaiseServiceRequestScreen';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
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

export interface DefectLiabilityItem {
  id: string;
  title: string;
  subtitle: string;
  status?: 'request_raised' | 'closed';
}

const DEFAULT_ITEMS: DefectLiabilityItem[] = [
  {
    id: 'dlp-1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    status: 'request_raised',
  },
  {
    id: 'dlp-2',
    title: 'Solar Panel Array - 50 kW',
    subtitle: '20 kW • Residential • California',
    status: 'request_raised',
  },
  {
    id: 'dlp-closed-1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    status: 'closed',
  },
  {
    id: 'dlp-closed-2',
    title: 'Solar Panel Array - 50 kW',
    subtitle: '20 kW • Residential • California',
    status: 'closed',
  },
];

export type DefectLiabilityPeriodScreenProps = {
  items?: DefectLiabilityItem[];
  onBack?: () => void;
  onRaiseRequest?: () => void;
  onSelectItem?: (item: DefectLiabilityItem) => void;
};

export default function DefectLiabilityPeriodScreen({
  items = DEFAULT_ITEMS,
  onBack,
  onRaiseRequest,
  onSelectItem,
}: DefectLiabilityPeriodScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'request_raised' | 'closed'>('request_raised');
  const [selectedItem, setSelectedItem] = useState<DefectLiabilityItem | null>(null);
  const [viewingRaiseRequest, setViewingRaiseRequest] = useState(false);

  if (viewingRaiseRequest) {
    return (
      <RaiseServiceRequestScreen
        onBack={() => setViewingRaiseRequest(false)}
        onComplete={() => setViewingRaiseRequest(false)}
      />
    );
  }

  if (selectedItem) {
    const isClosed = selectedItem.status === 'closed';
    return (
      <ServiceRequestDetailsScreen
        requestId="DSP-09397"
        filedDate="14 Oct 2026"
        projectName="Solar Roof - 5kW"
        category="Rooftop Solar"
        vendorName="GreenTech Solutions"
        isResolved={isClosed}
        reason={isClosed ? 'Delayed Installation' : 'Not Working Properly'}
        description="The installation was scheduled for 28 Sep but has not been completed. Vendor has not responded to follow-up messages."
        resolvedDate="13 Nov 2026"
        resolutionNote="Duis risus sapien, placerat eu maximus sed, gravida in mi. Nullam suscipit leo non enim imperdiet aliquam. Sed cursus, dui auctor tempus sagittis, ipsum leo sagittis velit, at fermentum velit orci in risus."
        onBack={() => setSelectedItem(null)}
      />
    );
  }

  const filteredItems = items.filter(
    (item) => (item.status || 'request_raised') === activeTab
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 198, padding-bottom: 20px)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top,
          },
        ]}
      >
        {/* Top Header Row with Back Trigger */}
        <View style={styles.headerContentRow}>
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

          {/* Title: Defect Liability Period */}
          <Text style={styles.headerTitle}>Defect Liability Period</Text>
        </View>

        {/* Raise Service Request Button */}
        <View style={styles.raiseRequestWrap}>
          <Pressable
            accessibilityLabel="Raise Service Request"
            accessibilityRole="button"
            onPress={() => {
              setViewingRaiseRequest(true);
              onRaiseRequest?.();
            }}
            style={({ pressed }) => [
              styles.raiseRequestBtn,
              pressed && styles.pressed,
            ]}
          >
            {/* Radial Gradient Background */}
            <View
              style={[StyleSheet.absoluteFill, styles.radialGradWrap]}
              pointerEvents="none"
            >
              <Svg width="100%" height="100%">
                <Defs>
                  <RadialGradient
                    id="goldRadialDlp"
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
                <Rect width="100%" height="100%" fill="url(#goldRadialDlp)" />
              </Svg>
            </View>

            {/* Inner Content */}
            <View style={styles.raiseRequestContent}>
              <Plus size={18} color="#1F2937" strokeWidth={2.6} />
              <Text style={styles.raiseRequestText}>Raise Service Request</Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* ==================================================================
          2. FILTER TABS (Request Raised | Closed)
          layout: width: 138, height: 35, border-radius: 100px, padding: 10px 16px
         ================================================================== */}
      <View style={styles.filterTabsRow}>
        {/* Request Raised Tab */}
        <Pressable
          accessibilityLabel="Request Raised"
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'request_raised' }}
          onPress={() => setActiveTab('request_raised')}
          style={({ pressed }) => [
            styles.filterTab,
            activeTab === 'request_raised'
              ? styles.filterTabActive
              : styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={
              activeTab === 'request_raised'
                ? styles.filterTabTextActive
                : styles.filterTabTextInactive
            }
          >
            Request Raised
          </Text>
        </Pressable>

        {/* Closed Tab */}
        <Pressable
          accessibilityLabel="Closed"
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'closed' }}
          onPress={() => setActiveTab('closed')}
          style={({ pressed }) => [
            styles.filterTab,
            styles.closedTab,
            activeTab === 'closed'
              ? styles.filterTabActive
              : styles.filterTabInactive,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={
              activeTab === 'closed'
                ? styles.filterTabTextActive
                : styles.filterTabTextInactive
            }
          >
            Closed
          </Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. CARDS LIST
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
          {filteredItems.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${item.subtitle}`}
              onPress={() => {
                setSelectedItem(item);
                onSelectItem?.(item);
              }}
              style={({ pressed }) => [
                styles.cardOuter,
                pressed && styles.pressed,
              ]}
            >
              {/* Left Accent Strip (width: 6, bg: #007E3E) */}
              <View style={styles.leftAccentStrip} />

              {/* Card Inner: width: 336, height: 92, gap: 12, padding: 20 */}
              <View style={styles.cardInner}>
                <View style={styles.iconBox}>
                  <Sun size={24} color={GREEN} strokeWidth={2.2} />
                </View>

                <View style={styles.cardTextCol}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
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
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* ==================================================================
      1. HEADER BLOCK (width: 390, height: 176, padding-bottom: 18px, opacity: 1)
     ================================================================== */
  headerBlock: {
    width: '100%',
    height: 165,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 18,
    justifyContent: 'flex-end',
    gap: 14,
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
    flex: 1,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Raise Service Request Button */
  raiseRequestWrap: {
    width: '100%',
    alignItems: 'center',
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6.5,
    elevation: 6,
  },
  raiseRequestBtn: {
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
  raiseRequestContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  raiseRequestText: {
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
  filterTab: {
    width: 138,
    height: 35,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  closedTab: {
    width: 85,
  },
  filterTabActive: {
    backgroundColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  filterTabInactive: {
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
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
      3. CARDS LIST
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
  cardOuter: {
    width: '100%',
    maxWidth: 336,
    height: 92,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    position: 'relative',
  },
  leftAccentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: GREEN,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  cardInner: {
    flex: 1,
    padding: 20,
    paddingLeft: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextCol: {
    flex: 1,
    gap: 3,
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
});

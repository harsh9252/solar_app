import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, MoreHorizontal, Zap } from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK = '#141414';
const DARK_TEXT = '#3E3E3E';
const AMBER = '#F7B53A';
const MUTED = '#787A76';
const PAGE = 16;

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

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type RequestReviewScreenProps = {
  onBack?: () => void;
  onMore?: () => void;
  onAccept?: () => void;
  title?: string;
  projectMeta?: string;
  systemSize?: string;
  recommendedKw?: string;
  monthlyConsumption?: string;
  estimatedUnits?: string;
  estimatedSavings?: string;
  subsidyAmount?: string;
  subsidyScheme?: string;
  projectCode?: string;
};

function GaugeMeter({ size = '10 kWp' }: { size?: string }) {
  const dim = 192;
  const center = dim / 2;

  return (
    <View style={styles.gaugeContainer}>
      <Svg
        width={dim}
        height={dim}
        viewBox={`0 0 ${dim} ${dim}`}
        style={styles.gaugeRingsSvg}
      >
        {/* Sun Outer (#F7B53A, opacity 0.08) */}
        <Circle
          cx={center}
          cy={center}
          r={96}
          fill={AMBER}
          fillOpacity={0.08}
        />

        {/* Sun Mid (#E8F5E9 fill, dashed 4,4 #007E3E border, opacity 0.4) */}
        <Circle
          cx={center}
          cy={center}
          r={77.5}
          fill="#E8F5E9"
          fillOpacity={0.4}
          stroke={GREEN}
          strokeOpacity={0.4}
          strokeWidth={1}
          strokeDasharray="4 4"
        />
      </Svg>

      {/* Sun Core (124x124, #FFFFFF fill, 3px #F7B53A border, #F7B53A glow) */}
      <View style={styles.sunCore}>
        <Text style={styles.gaugeValue}>{size}</Text>
        <Text style={styles.gaugeLabel}>SYSTEM SIZE</Text>
      </View>
    </View>
  );
}

function SubsidyMedalIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={9.5} r={6.5} fill={GREEN} />
      <Circle cx={12} cy={9.5} r={2.2} fill="#E8F5E9" />
      <Path d="M8.5 15L7 22L12 19.5L17 22L15.5 15H8.5Z" fill={GREEN} />
    </Svg>
  );
}

export default function RequestReviewScreen({
  onBack,
  onMore,
  onAccept,
  title = 'Recommendation',
  projectMeta = 'Rooftop Solar • ID: ZBE-99201',
  systemSize = '10 kWp',
  monthlyConsumption = '~650 kWh',
  recommendedKw = '5 kW solar installation',
  estimatedUnits = '~600 - 750 Units / Month',
  estimatedSavings = 'Saves approximately 90% of current grid consumption',
  subsidyAmount = 'Eligible for up to ₹78,000',
  subsidyScheme = 'Direct cash transfer credit authorized under PM-Surya Ghar',
}: RequestReviewScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Top Navigation Bar */}
      <View style={[styles.navWrap, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <ArrowLeft size={18} color="#3E3E3E" strokeWidth={2} />
            </Pressable>
            <View style={styles.headerTitles}>
              <Text style={styles.headerMainTitle}>{title}</Text>
              <Text style={styles.headerSubtitle}>{projectMeta}</Text>
            </View>
          </View>

          <Pressable
            accessibilityLabel="More options"
            accessibilityRole="button"
            hitSlop={10}
            onPress={onMore}
            style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
          >
            <MoreHorizontal size={20} color="#3E3E3E" strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.contentWrap}
        showsVerticalScrollIndicator={false}
      >
        {/* RECOMMENDED FOR YOU Pill */}
        <View style={styles.pillContainer}>
          <View style={styles.recommendedPill}>
            <Text style={styles.recommendedPillText}>RECOMMENDED FOR YOU</Text>
          </View>
        </View>

        {/* Circular Gauge Graphic */}
        <GaugeMeter size={systemSize} />

        {/* Engineering recommendation paragraph */}
        <View style={styles.recommendationWrap}>
          <Text style={styles.recommendationText}>
            Based on your monthly electricity consumption of{' '}
            <Text style={styles.boldDarkText}>{monthlyConsumption}</Text>,
            structural space, and high solar potential, our engineering team
            recommends a{' '}
            <Text style={styles.boldGreenText}>{recommendedKw}</Text>.
          </Text>
        </View>

        <View style={styles.divider} />

        {/* Estimated Generation Row */}
        <View style={styles.infoRow}>
          <View style={styles.iconBox}>
            <Zap size={18} color={GREEN} fill={GREEN} strokeWidth={1.5} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoSectionLabel}>ESTIMATED GENERATION</Text>
            <Text style={styles.infoMainText}>{estimatedUnits}</Text>
            <Text style={styles.infoSubText}>{estimatedSavings}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Government Subsidy Eligibility Row */}
        <View style={styles.infoRow}>
          <View style={styles.iconBox}>
            <SubsidyMedalIcon />
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoSectionLabel}>
              GOVERNMENT SUBSIDY ELIGIBILITY
            </Text>
            <Text style={styles.infoMainText}>{subsidyAmount}</Text>
            <Text style={styles.infoSubText}>{subsidyScheme}</Text>
          </View>
        </View>

        <View style={styles.divider} />
      </ScrollView>

      {/* Bottom Button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <Pressable
          accessibilityLabel="Accept & Continue to Bidding"
          accessibilityRole="button"
          onPress={onAccept}
          style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
        >
          <Text style={styles.actionButtonText}>
            Accept & Continue to Bidding
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F4F0',
  },
  pressed: {
    opacity: 0.85,
  },

  /* Header */
  navWrap: {
    width: '100%',
    backgroundColor: '#FFFFFF',
  },
  header: {
    width: '100%',
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    opacity: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F5F2',
  },
  headerTitles: {
    flex: 1,
    gap: 2,
  },
  headerMainTitle: {
    color: INK,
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
    lineHeight: 15,
    includeFontPadding: false,
  },
  moreButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Content Wrap */
  scroll: {
    flex: 1,
  },
  contentWrap: {
    flexGrow: 1,
    paddingHorizontal: PAGE,
    paddingTop: 12,
    justifyContent: 'space-between',
    paddingBottom: 8,
  },

  /* Recommended for you Pill */
  pillContainer: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 4,
  },
  recommendedPill: {
    minWidth: 186,
    height: 28,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#E8F5E9',
    paddingTop: 6,
    paddingRight: 16,
    paddingBottom: 6,
    paddingLeft: 16,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recommendedPillText: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },

  /* Gauge Graphic */
  gaugeContainer: {
    width: 192,
    height: 192,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    opacity: 1,
  },
  gaugeRingsSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  sunCore: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 3,
    borderColor: AMBER,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    opacity: 1,
    shadowColor: AMBER,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 8,
  },
  gaugeValue: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 28,
    letterSpacing: -1,
    includeFontPadding: false,
  },
  gaugeLabel: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },

  /* Paragraph */
  recommendationWrap: {
    paddingHorizontal: 6,
    marginBottom: 8,
    marginTop: 4,
  },
  recommendationText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_REGULAR_FONT,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
    textAlign: 'center',
  },
  boldDarkText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  boldGreenText: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 10,
  },

  /* Info Rows */
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
    gap: 4,
  },
  infoSectionLabel: {
    color: MUTED,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  infoMainText: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 20,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  infoSubText: {
    color: MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: 0,
  },

  /* Footer Button */
  footer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  actionButton: {
    width: '100%',
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  actionButtonText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

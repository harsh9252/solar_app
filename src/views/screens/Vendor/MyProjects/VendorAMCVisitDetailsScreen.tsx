import React from 'react';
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
import {
  ArrowLeft,
  CalendarClock,
  FileText,
  Home,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const TEXT_DARK = '#141414';
const INK_DARK = '#3E3E3E';
const TEXT_MUTED = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const SCREEN_BG = '#FAFAFA';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const PHOTO_1 =
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&q=80';
const PHOTO_2 =
  'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&q=80';
const AVATAR_URL =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80';

export type VendorAMCVisitDetailsScreenProps = {
  visitTitle?: string;
  subtitle?: string;
  onBack?: () => void;
};

export default function VendorAMCVisitDetailsScreen({
  visitTitle = '1st Visit',
  subtitle = 'Rooftop Solar • AMC-2025-0042',
  onBack,
}: VendorAMCVisitDetailsScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          hitSlop={10}
        >
          <ArrowLeft size={18} color={TEXT_DARK} strokeWidth={2.4} />
        </Pressable>

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {visitTitle}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="More options"
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
          hitSlop={10}
        >
          <MoreHorizontal size={20} color={INK_DARK} strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* CARD 1: PAYMENT STATUS */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionLabel}>PAYMENT STATUS</Text>
            <View style={styles.completedBadge}>
              <Text style={styles.completedBadgeText}>COMPLETED</Text>
            </View>
          </View>

          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>
            <Text style={styles.progressText}>6/6 RECEIVED</Text>
          </View>

          <Text style={styles.monthlyAmount}>₹4,000/mo</Text>

          <View style={styles.chipsWrap}>
            <View style={styles.chipRowInline}>
              <View style={styles.chipPill}>
                <Text style={styles.chipText}>
                  Full Payment (12 mo): <Text style={styles.chipBold}>₹24,000</Text>
                </Text>
              </View>
              <View style={styles.chipPill}>
                <Text style={styles.chipText}>
                  Total Visit per Year: <Text style={styles.chipBold}>6</Text>
                </Text>
              </View>
            </View>
            <View style={styles.chipPill}>
              <Text style={styles.chipText}>
                Coverage: <Text style={styles.chipBold}>AC, Deep Cleaning, Filters</Text>
              </Text>
            </View>
          </View>
        </View>

        {/* CARD 2: SCHEDULED NEXT VISIT DATE */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>SCHEDULED NEXT VISIT DATE</Text>
          <View style={styles.nextVisitRow}>
            <View style={styles.nextVisitIconBox}>
              <CalendarClock size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.nextVisitTextCol}>
              <Text style={styles.nextVisitDate}>23 September, 2026</Text>
              <Text style={styles.nextVisitSub}>Next visit in 15 days.</Text>
            </View>
          </View>
        </View>

        {/* CARD 3: SHARED NOTE */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>SHARED NOTE</Text>
          <View style={styles.noteBox}>
            <Text style={styles.noteText}>
              Worked upon Air system of new fitted collar system....
            </Text>
          </View>
        </View>

        {/* CARD 4: DOCUMENTS & IMAGES */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>DOCUMENTS &amp; IMAGES</Text>
          <View style={styles.mediaRow}>
            <Image source={{ uri: PHOTO_1 }} style={styles.mediaThumb} />
            <Image source={{ uri: PHOTO_2 }} style={styles.mediaThumb} />
            <View style={styles.moreMediaTile}>
              <FileText size={20} color={GREEN} strokeWidth={2} />
              <Text style={styles.moreMediaText}>+4 More</Text>
            </View>
          </View>
        </View>

        {/* CARD 5: POSTED BY */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>POSTED BY</Text>
          <View style={styles.postedByRow}>
            <Image source={{ uri: AVATAR_URL }} style={styles.avatar} />
            <View style={styles.postedByCol}>
              <Text style={styles.postedByName}>Akash Sangwan</Text>
              <Text style={styles.postedBySince}>Member Since 2018</Text>
            </View>
          </View>
        </View>

        {/* CARD 6: CONTRACT DURATION */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>CONTRACT DURATION</Text>
          <View style={styles.infoIconRow}>
            <View style={styles.nextVisitIconBox}>
              <CalendarClock size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.nextVisitTextCol}>
              <Text style={styles.nextVisitDate}>12 Months</Text>
              <Text style={styles.nextVisitSub}>June 1, 2025 - May 31, 2026</Text>
            </View>
          </View>
        </View>

        {/* MORE INFORMATION */}
        <Text style={styles.moreInfoHeading}>MORE INFORMATION</Text>

        {/* CARD 7: LOCATION */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>LOCATION</Text>
          <View style={styles.infoIconRow}>
            <View style={styles.nextVisitIconBox}>
              <MapPin size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.nextVisitTextCol}>
              <Text style={styles.nextVisitDate}>Cape Town, Western Cape</Text>
              <Text style={styles.nextVisitSub}>Atlantic Seaboard Region</Text>
            </View>
          </View>
        </View>

        {/* CARD 8: SYSTEM SIZE */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>SYSTEM SIZE</Text>
          <View style={styles.infoIconRow}>
            <View style={styles.nextVisitIconBox}>
              <Zap size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.nextVisitTextCol}>
              <Text style={styles.nextVisitDate}>3 kWp System Capacity</Text>
              <Text style={styles.nextVisitSub}>Suitable for medium-sized homes</Text>
            </View>
          </View>
        </View>

        {/* CARD 9: SPECIFICATIONS */}
        <View style={styles.card}>
          <Text style={styles.cardSectionLabel}>SPECIFICATIONS</Text>
          <View style={styles.infoIconRow}>
            <View style={styles.nextVisitIconBox}>
              <LayoutGrid size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.nextVisitTextCol}>
              <Text style={styles.nextVisitDate}>Solar Panels</Text>
              <Text style={styles.nextVisitSub}>
                Generate clean electricity from sunlight
              </Text>
            </View>
          </View>

          <View style={styles.specDivider} />

          <View style={styles.infoIconRow}>
            <View style={styles.nextVisitIconBox}>
              <Home size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.nextVisitTextCol}>
              <Text style={styles.nextVisitDate}>Residential Property</Text>
              <Text style={styles.nextVisitSub}>Single family household setup</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  pressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 22,
    color: INK_DARK,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
  },
  moreButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 14,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 16,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11.5,
    lineHeight: 14,
    letterSpacing: 0.5,
    color: TEXT_MUTED,
  },
  completedBadge: {
    backgroundColor: GREEN,
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  completedBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 12,
    color: '#FFFFFF',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: GREEN,
  },
  progressText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: GREEN,
  },
  monthlyAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 26,
    lineHeight: 30,
    color: INK_DARK,
    includeFontPadding: false,
  },
  chipsWrap: {
    gap: 6,
  },
  chipRowInline: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
  },
  chipPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chipText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11.5,
    lineHeight: 14,
    color: '#4A4A4A',
  },
  chipBold: {
    fontWeight: '700',
    color: '#2B2B2B',
  },
  nextVisitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nextVisitIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextVisitTextCol: {
    flex: 1,
    gap: 2,
  },
  nextVisitDate: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: INK_DARK,
  },
  nextVisitSub: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
  },
  noteBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 14,
    minHeight: 84,
  },
  noteText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13.5,
    lineHeight: 20,
    color: TEXT_MUTED,
  },
  mediaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  mediaThumb: {
    flex: 1,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  moreMediaTile: {
    flex: 1,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  moreMediaText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11.5,
    color: GREEN,
  },
  postedByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E0E0E0',
  },
  postedByCol: {
    flex: 1,
    gap: 2,
  },
  postedByName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: INK_DARK,
  },
  postedBySince: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
  },
  infoIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moreInfoHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 0.8,
    color: INK_DARK,
    marginTop: 4,
    includeFontPadding: false,
  },
  specDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
});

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
  FileText,
  MoreHorizontal,
  Star,
  Sun,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface B2BReviewBidDetailsScreenProps {
  onBack?: () => void;
  onAskQuestion?: () => void;
  onFinalizeVendor?: () => void;
}

export default function B2BReviewBidDetailsScreen({
  onBack,
  onAskQuestion,
  onFinalizeVendor,
}: B2BReviewBidDetailsScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={16} color="#141414" strokeWidth={2.6} />
        </Pressable>

        <View style={styles.navTitleCol}>
          <Text style={styles.navTitle}>Review Bid Details</Text>
          <Text style={styles.navSubtitle}>SunGrid Power • Chandigarh</Text>
        </View>

        <Pressable hitSlop={8} style={styles.moreBtn}>
          <MoreHorizontal size={20} color="#3E3E3E" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Card 1: TOTAL BIDDING AMOUNT */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>TOTAL BIDDING AMOUNT</Text>
          <Text style={styles.bidAmount}>₹2.72 L</Text>
          <View style={styles.chipsRow}>
            <View style={styles.specChip}>
              <Zap size={12} color={GREEN} strokeWidth={2} />
              <Text style={styles.specChipText}>Inverter (10)</Text>
            </View>
            <View style={styles.specChip}>
              <Sun size={12} color={GREEN} strokeWidth={2} />
              <Text style={styles.specChipText}>Rooftop Solar (2kWh)</Text>
            </View>
          </View>
        </View>

        {/* Card 2: PRODUCT DETAILS */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>PRODUCT DETAILS</Text>

          <View style={styles.productBlock}>
            <View style={styles.productTopRow}>
              <View style={styles.iconBox}>
                <Zap size={18} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.productTitleCol}>
                <Text style={styles.itemTitle}>Solar Panels</Text>
                <Text style={styles.itemSubtitle}>x 10</Text>
              </View>
              <Text style={styles.totalText}>Total ₹66,000</Text>
            </View>
            <View style={styles.metaChipsRow}>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Brand: Warree Energies</Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Price Per Unit: ₹12,000</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.productBlock}>
            <View style={styles.productTopRow}>
              <View style={styles.iconBox}>
                <Zap size={18} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.productTitleCol}>
                <Text style={styles.itemTitle}>Inverter</Text>
                <Text style={styles.itemSubtitle}>x 06</Text>
              </View>
              <Text style={styles.totalText}>Total ₹42,000</Text>
            </View>
            <View style={styles.metaChipsRow}>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Brand: Luminous Enegry</Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Price Per Unit: ₹8,000</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Card 3: SHARED DOCUMENTS */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>SHARED DOCUMENTS</Text>

          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&q=80',
            }}
            style={styles.singleDocThumb}
          />

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <FileText size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.notesTitle}>Additional notes</Text>
              <Text style={styles.notesText}>
                Ut vel tincidunt lorem. Duis urna lacus, pharetra sed interdum nec, volutpat condimentum felis. Ut justo ipsum, sodales a dictum id, faucibus nec quam.
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeading}>MORE INFORMATION</Text>

        {/* Card 4: VENDOR DETAILS */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>VENDOR DETAILS</Text>
          <View style={styles.vendorRow}>
            <View style={styles.vendorAvatar}>
              <Text style={styles.vendorAvatarText}>SG</Text>
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.vendorName}>SunGrid Power</Text>
              <View style={styles.ratingRow}>
                <Star size={12} color="#F7B53A" fill="#F7B53A" />
                <Text style={styles.ratingBold}>4.8 (126)</Text>
                <Text style={styles.ratingDot}>•</Text>
                <Text style={styles.ratingCity}>Chandigarh</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.contactBlock}>
            <Text style={styles.contactLabel}>Contact Number</Text>
            <Text style={styles.contactValue}>+917987XXXXXX</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Footer Buttons */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ask a Question"
          onPress={onAskQuestion}
          style={({ pressed }) => [styles.askBtn, pressed && styles.pressed]}
        >
          <Text style={styles.askBtnText}>Ask a Question</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Finalize Vendor"
          onPress={onFinalizeVendor}
          style={({ pressed }) => [styles.finalizeBtn, pressed && styles.pressed]}
        >
          <Text style={styles.finalizeBtnText}>Finalize Vendor</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  pressed: {
    opacity: 0.8,
  },
  navBar: {
    width: 390,
    maxWidth: '100%',
    minHeight: 50,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitleCol: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  navTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#141414',
  },
  navSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  moreBtn: {
    padding: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 14,
  },
  card: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    gap: 12,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  cardLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  bidAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    color: '#141414',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specChip: {
    height: 24,
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 26,
    backgroundColor: '#007E3E1A',
    flexDirection: 'row',
    alignItems: 'center',
  },
  specChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    color: GREEN,
  },
  productBlock: {
    gap: 8,
  },
  productTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  productTitleCol: {
    flex: 1,
    gap: 2,
  },
  totalText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: GREEN,
  },
  metaChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaChip: {
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaChipText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: '#3E3E3E',
  },
  singleDocThumb: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  sectionHeading: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#3E3E3E',
    marginTop: 4,
  },
  vendorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vendorAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorAvatarText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    color: GREEN,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contactBlock: {
    gap: 2,
  },
  contactLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  contactValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  vendorName: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  ratingBold: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: '#3E3E3E',
  },
  ratingDot: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  ratingCity: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextCol: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: '#3E3E3E',
  },
  itemSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  notesTitle: {
    fontFamily: 'Instrument Sans',
    fontWeight: '600',
    fontSize: 15,
    color: '#3E3E3E',
  },
  notesText: {
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    color: '#787A76',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  askBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  askBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },
  finalizeBtn: {
    flex: 1.3,
    height: 46,
    borderRadius: 23,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  finalizeBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#FFFFFF',
  },
});

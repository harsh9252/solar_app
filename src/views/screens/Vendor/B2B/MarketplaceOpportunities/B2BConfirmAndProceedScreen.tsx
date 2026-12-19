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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Star, Zap } from 'lucide-react-native';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';
const BRICOLAGE_EXTRABOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-ExtraBold';
const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.OS === 'ios' ? '800' : 'normal';

export interface B2BConfirmAndProceedScreenProps {
  onBack?: () => void;
  onPayNow?: () => void;
}

export default function B2BConfirmAndProceedScreen({
  onBack,
  onPayNow,
}: B2BConfirmAndProceedScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Confirm & Proceed</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            Review your bid details before finalizing the bid.
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Card 1: Vendor Summary */}
        <View style={styles.mainBidCard}>
          <View style={styles.vendorRow}>
            <View style={styles.avatarBox}>
              <Text style={styles.avatarText}>SG</Text>
            </View>
            <View style={styles.vendorInfo}>
              <Text style={styles.vendorName}>SunGrid Power</Text>
              <View style={styles.ratingRow}>
                <Star size={12} color="#F7B53A" fill="#F7B53A" />
                <Text style={styles.ratingText}>4.8 (126)</Text>
                <Text style={styles.dotSep}>•</Text>
                <Text style={styles.locationText}>Chandigarh</Text>
              </View>
            </View>
          </View>

          <Text style={styles.bigPrice}>₹2.72 L</Text>
        </View>

        {/* Card 2: Product Details */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>PRODUCT DETAILS</Text>

          <View style={styles.productItem}>
            <View style={styles.productTop}>
              <View style={styles.productLeft}>
                <View style={styles.zapBox}>
                  <Zap size={16} color={GREEN} strokeWidth={2.2} />
                </View>
                <View>
                  <Text style={styles.productName}>Solar Panels</Text>
                  <Text style={styles.productQty}>x 10</Text>
                </View>
              </View>
              <Text style={styles.productTotal}>Total ₹66,000</Text>
            </View>
            <View style={styles.pillsRow}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Brand: Warree Energies</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Price Per Unit: ₹12,000</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.productItem}>
            <View style={styles.productTop}>
              <View style={styles.productLeft}>
                <View style={styles.zapBox}>
                  <Zap size={16} color={GREEN} strokeWidth={2.2} />
                </View>
                <View>
                  <Text style={styles.productName}>Inverter</Text>
                  <Text style={styles.productQty}>x 06</Text>
                </View>
              </View>
              <Text style={styles.productTotal}>Total ₹42,000</Text>
            </View>
            <View style={styles.pillsRow}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Brand: Luminous Enegry</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Price Per Unit: ₹8,000</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Card 3: Payment Details */}
        <View style={styles.card}>
          <Text style={styles.paymentTitle}>Payment Details</Text>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Item Amount</Text>
            <Text style={styles.paymentVal}>₹2,72,000</Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.discountLabel}>Discount (5%)</Text>
            <Text style={styles.discountVal}>-₹13,600</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.paymentRow}>
            <Text style={styles.totalPaidLabel}>Total Paid Amount</Text>
            <Text style={styles.totalPaidVal}>₹2,58,400</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
        <View>
          <Text style={styles.bottomLabel}>Total amount</Text>
          <Text style={styles.bottomAmount}>₹ 2,58,400</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Pay Now"
          onPress={onPayNow}
          style={({ pressed }) => [styles.payBtn, pressed && styles.pressed]}
        >
          <Text style={styles.payBtnText}>Pay Now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#3E3E3E',
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  mainBidCard: {
    width: 342,
    maxWidth: '100%',
    height: 142,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 20,
    gap: 16,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 12,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  vendorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: GREEN,
  },
  vendorInfo: {
    flex: 1,
    gap: 3,
  },
  vendorName: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: '#3E3E3E',
  },
  dotSep: {
    fontSize: 12,
    color: '#787A76',
  },
  locationText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  bigPrice: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 32,
    color: '#3E3E3E',
  },
  sectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  productItem: {
    gap: 10,
  },
  productTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  productLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  zapBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
  },
  productQty: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    letterSpacing: 0,
    color: '#787A76',
  },
  productTotal: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    backgroundColor: '#F4F5F2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: '#3E3E3E',
  },
  divider: {
    height: 1,
    backgroundColor: '#EFEFEF',
  },
  paymentTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 15,
    lineHeight: 22.5,
    letterSpacing: 0,
    color: '#616363',
  },
  paymentVal: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 15,
    letterSpacing: 0,
    textAlign: 'right',
    color: '#787A76',
  },
  discountLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 15,
    color: GREEN,
  },
  discountVal: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 15,
    color: GREEN,
  },
  totalPaidLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#3E3E3E',
  },
  totalPaidVal: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#3E3E3E',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
  },
  bottomLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    color: '#787A76',
  },
  bottomAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    color: '#3E3E3E',
  },
  payBtn: {
    width: 190,
    height: 52,
    borderRadius: 26,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 6,
  },
  payBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
});

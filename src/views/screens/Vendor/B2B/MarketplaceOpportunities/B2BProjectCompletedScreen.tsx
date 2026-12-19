import React, { useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  FileText,
  MessageSquare,
  MoreHorizontal,
  Shield,
  Star,
  Zap,
} from 'lucide-react-native';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';
const BRICOLAGE_EXTRABOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-ExtraBold';
const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.OS === 'ios' ? '800' : 'normal';

export interface B2BProjectCompletedScreenProps {
  onBack?: () => void;
  onChatPress?: () => void;
}

export default function B2BProjectCompletedScreen({
  onBack,
  onChatPress,
}: B2BProjectCompletedScreenProps) {
  const insets = useSafeAreaInsets();
  const [showMenuModal, setShowMenuModal] = useState(false);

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
          <Text style={styles.headerTitle}>Project Completed</Text>
          <Text style={styles.headerSubtitle}>SunGrid Power • Chandigarh</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="More options"
          onPress={() => setShowMenuModal(true)}
          style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color="#3E3E3E" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Completed Badge */}
        <View style={styles.heroWrap}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Check size={34} color={GREEN} strokeWidth={3.5} />
            </View>
          </View>
          <Text style={styles.heroTitle}>Project Fully Completed</Text>
        </View>

        {/* Selected Method */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>SELECTED METHOD</Text>
          <View style={styles.methodRow}>
            <View style={styles.methodIconBox}>
              <Svg width={28} height={28} viewBox="0 0 32 32" fill="none">
                <Circle cx="16" cy="16" r="10.5" stroke={GREEN} strokeWidth={1.8} />
                <Path
                  d="M2 14H6M26 14H30M2 18H6M26 18H30"
                  stroke={GREEN}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
                <Path
                  d="M16 7.5C12.5 10.5 11.2 13.5 11.2 16H20.8C20.8 13.5 19.5 10.5 16 7.5Z"
                  fill="#8CC63F"
                />
                <Path
                  d="M11.2 16C11.2 19.2 13.3 21.5 16 21.5C18.7 21.5 20.8 19.2 20.8 16H11.2Z"
                  fill={GREEN}
                />
                <Rect x="13.5" y="13" width="1.6" height="3.2" rx="0.8" fill={GREEN} />
                <Rect x="16.9" y="13" width="1.6" height="3.2" rx="0.8" fill={GREEN} />
                <Rect x="15.2" y="21" width="1.6" height="3" rx="0.8" fill={GREEN} />
              </Svg>
            </View>
            <View style={styles.methodCol}>
              <Text style={styles.methodTitle}>On Zero Bills</Text>
              <Text style={styles.methodSubtitle}>
                The project stays securely on the platform.
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Details */}
        <View style={styles.card}>
          <View style={styles.paymentHeaderRow}>
            <Text style={styles.sectionLabel}>PAYMENT DETAILS</Text>
            <View style={styles.txnPill}>
              <Text style={styles.txnText}>#T5646546489</Text>
              <Copy size={13} color={GREEN} strokeWidth={2.2} />
            </View>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Item Amount</Text>
            <Text style={styles.paymentVal}>₹2,72,000</Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.discountLabel}>Coupon Discount(5%)</Text>
            <Text style={styles.discountVal}>-₹13,600</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.paymentRow}>
            <Text style={styles.totalPaidLabel}>You Paid</Text>
            <Text style={styles.totalPaidVal}>₹2,58,400</Text>
          </View>
        </View>

        {/* Bidding Details */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>BIDDING DETAILS</Text>
          <Text style={styles.bigPrice}>₹2.72 L</Text>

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

        {/* Shared Documents */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>SHARED DOCUMENTS</Text>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400',
            }}
            style={styles.docThumb}
          />
          <View style={styles.divider} />
          <View style={styles.notesRow}>
            <View style={styles.notesIconBox}>
              <FileText size={16} color={GREEN} />
            </View>
            <View style={styles.notesCol}>
              <Text style={styles.notesTitle}>Additional notes</Text>
              <Text style={styles.notesBody}>
                Ut vel tincidunt lorem. Duis urna lacus, pharetra sed interdum
                nec, volutpat condimentum felis. Ut justo ipsum, sodales a dictum
                id, faucibus nec quam.
              </Text>
            </View>
          </View>
        </View>

        {/* More Information */}
        <Text style={styles.moreInfoHeading}>MORE INFORMATION</Text>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>VENDOR DETAILS</Text>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chat with vendor"
              onPress={onChatPress}
              style={({ pressed }) => [styles.chatBtn, pressed && styles.pressed]}
            >
              <MessageSquare size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.divider} />

          <View style={styles.contactWrap}>
            <Text style={styles.contactLabel}>Contact Number</Text>
            <Text style={styles.contactNumber}>+917987553507</Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showMenuModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMenuModal(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowMenuModal(false)}
        >
          <Pressable
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
            onPress={() => {}}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowMenuModal(false)}
              style={({ pressed }) => [styles.sheetRow, pressed && styles.pressed]}
            >
              <View style={styles.sheetRowLeft}>
                <View style={styles.sheetIconBox}>
                  <FileText size={18} color="#3E3E3E" />
                </View>
                <Text style={styles.sheetRowText}>View Project Details</Text>
              </View>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              accessibilityRole="button"
              onPress={() => setShowMenuModal(false)}
              style={({ pressed }) => [styles.sheetRow, pressed && styles.pressed]}
            >
              <View style={styles.sheetRowLeft}>
                <View style={styles.sheetIconBox}>
                  <Shield size={18} color="#3E3E3E" />
                </View>
                <Text style={styles.sheetRowText}>Raise a Dispute</Text>
              </View>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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
  moreBtn: {
    padding: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  heroWrap: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  outerCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#C8E6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#3E3E3E',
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
  sectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  methodIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodCol: {
    flex: 1,
    gap: 2,
  },
  methodTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    color: '#3E3E3E',
  },
  methodSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  paymentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  txnPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F4F5F2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  txnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#3E3E3E',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    color: '#616363',
  },
  paymentVal: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: '#787A76',
  },
  discountLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: GREEN,
  },
  discountVal: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: GREEN,
  },
  totalPaidLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#3E3E3E',
  },
  totalPaidVal: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#3E3E3E',
  },
  divider: {
    height: 1,
    backgroundColor: '#EFEFEF',
  },
  bigPrice: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    color: '#3E3E3E',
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
    fontSize: 15,
    color: '#3E3E3E',
  },
  productQty: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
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
  docThumb: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#EAEAEA',
  },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  notesIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesCol: {
    flex: 1,
    gap: 4,
  },
  notesTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#3E3E3E',
  },
  notesBody: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 18,
    color: '#787A76',
  },
  moreInfoHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    letterSpacing: 0.8,
    color: '#000000',
    marginTop: 4,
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
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#000000',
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
  chatBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactWrap: {
    gap: 4,
  },
  contactLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  contactNumber: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  pressed: {
    opacity: 0.8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: '100%',
    minHeight: 180,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    justifyContent: 'center',
    gap: 12,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  sheetRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  sheetIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRowText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 15,
    color: '#3E3E3E',
  },
});

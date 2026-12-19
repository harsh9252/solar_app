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
import {
  ArrowLeft,
  ChevronRight,
  MessageCircle,
  MoreHorizontal,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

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

export interface B2BFinalizeVendorScreenProps {
  onBack?: () => void;
  onProceedOnPlatform?: () => void;
  onGetVendorContact?: () => void;
}

export default function B2BFinalizeVendorScreen({
  onBack,
  onProceedOnPlatform,
  onGetVendorContact,
}: B2BFinalizeVendorScreenProps) {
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
          <Text style={styles.navTitle}>Finalize Your Bid</Text>
          <Text style={styles.navSubtitle}>Proceed With Plans</Text>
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
        <View style={styles.heroWrap}>
          <Text style={styles.mainHeading}>
            How would you like to{'\n'}proceed?
          </Text>
          <Text style={styles.subtitle}>
            Choose how you'd like to finalize this vendor.
          </Text>
        </View>

        {/* Card 1: Proceed on Zero Bills */}
        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconBox}>
              <Svg width={28} height={28} viewBox="0 0 32 32" fill="none">
                <Circle cx="16" cy="16" r="10.5" stroke={GREEN} strokeWidth={1.8} />
                <Path d="M2 14H6M26 14H30M2 18H6M26 18H30" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
                <Path d="M16 7.5C12.5 10.5 11.2 13.5 11.2 16H20.8C20.8 13.5 19.5 10.5 16 7.5Z" fill="#8CC63F" />
                <Path d="M11.2 16C11.2 19.2 13.3 21.5 16 21.5C18.7 21.5 20.8 19.2 20.8 16H11.2Z" fill={GREEN} />
                <Rect x="13.5" y="13" width="1.6" height="3.2" rx="0.8" fill={GREEN} />
                <Rect x="16.9" y="13" width="1.6" height="3.2" rx="0.8" fill={GREEN} />
                <Rect x="15.2" y="21" width="1.6" height="3" rx="0.8" fill={GREEN} />
              </Svg>
            </View>
            <View style={styles.cardTitleCol}>
              <Text style={styles.cardTitle}>Proceed on Zero Bills</Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                Complete the project securely on the platform
              </Text>
            </View>
          </View>

          <View style={styles.bulletsList}>
            {[
              '5% Platform Discount',
              'Dedicated Project Support',
              'Secure & Protected Payments',
              'Zero Fraud Risk + Dispute Protection',
            ].map((item) => (
              <View key={item} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Proceed on Platform"
            onPress={onProceedOnPlatform}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Text style={styles.actionBtnText}>Proceed on Platform</Text>
            <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* Card 2: Continue Outside Zero Bills */}
        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconBox}>
              <Svg width={28} height={28} viewBox="0 0 32 32" fill="none">
                <Circle cx="16" cy="16" r="14" fill="#16A318" />
                <Path
                  d="M16 8.5C11.86 8.5 8.5 11.86 8.5 16C8.5 17.44 8.91 18.78 9.62 19.92L8.75 23.25L12.18 22.35C13.28 23.02 14.59 23.4 16 23.4C20.14 23.4 23.5 20.04 23.5 15.9C23.5 11.86 20.14 8.5 16 8.5Z"
                  stroke="#FFFFFF"
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                />
                <Path
                  d="M13.5 12.8C13.2 12.8 12.7 13.1 12.6 13.6C12.5 14.1 12.8 15.2 14.1 16.6C15.4 18 16.7 18.6 17.5 18.7C18.1 18.8 18.7 18.4 18.9 17.9C19.1 17.5 18.9 17.1 18.5 16.9L17.4 16.4C17.1 16.3 16.8 16.4 16.6 16.6L16.2 17.1C15.7 16.9 14.8 16 14.5 15.4L14.9 15C15.1 14.8 15.2 14.5 15 14.2L14.5 13.1C14.3 12.9 13.9 12.8 13.5 12.8Z"
                  fill="#FFFFFF"
                />
              </Svg>
            </View>
            <View style={styles.cardTitleCol}>
              <Text style={styles.cardTitle}>Continue Outside Zero Bills</Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                Manage the Deal & Vendor independently
              </Text>
            </View>
          </View>

          <View style={styles.bulletsList}>
            {[
              'Direct Vendor Contact',
              'Discuss Terms Directly',
              'No Platform Fees',
              'Manage Payments & Delivery Directly',
            ].map((item) => (
              <View key={item} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Get Vendor Contact"
            onPress={onGetVendorContact}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Text style={styles.actionBtnText}>Get Vendor Contact</Text>
            <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingTop: 18,
    gap: 16,
  },
  heroWrap: {
    gap: 6,
  },
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: '#111B15',
  },
  subtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    color: '#787A76',
  },
  card: {
    width: '100%',
    height: 220,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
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
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#141414',
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    letterSpacing: 0,
    color: '#787A76',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  bulletsList: {
    gap: 5,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#787A76',
  },
  bulletText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#555555',
  },
  actionBtn: {
    width: 310,
    maxWidth: '100%',
    height: 32,
    borderRadius: 100,
    backgroundColor: GREEN,
    paddingTop: 8,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#FFFFFF',
  },
});

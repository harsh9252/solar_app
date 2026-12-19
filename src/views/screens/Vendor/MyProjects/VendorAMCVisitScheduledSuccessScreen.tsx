import React from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';

const GREEN = '#007E3E';
const GREEN_TINT_OUTER = '#E8F5E9';
const GREEN_TINT_INNER = '#C8E6C9';
const TEXT_DARK = '#2B2B2B';
const TEXT_MUTED = '#787A76';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type VendorAMCVisitScheduledSuccessScreenProps = {
  onGoBack?: () => void;
};

export default function VendorAMCVisitScheduledSuccessScreen({
  onGoBack,
}: VendorAMCVisitScheduledSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom + 16, 24),
        },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* Center Success Info */}
      <View style={styles.centerContainer}>
        {/* Double Concentric Light Green Halo */}
        <View style={styles.haloOuter}>
          <View style={styles.haloInner}>
            <Check size={40} color={GREEN} strokeWidth={3.6} />
          </View>
        </View>

        {/* Title & Subtitle */}
        <Text style={styles.title}>Visit Schedule Successfully</Text>
        <Text style={styles.subtitle}>
          Your visit request has been successfully scheduled.
        </Text>
      </View>

      {/* Bottom Button */}
      <View style={styles.bottomBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go Back to Projects"
          onPress={onGoBack}
          style={({ pressed }) => [
            styles.goBackBtn,
            pressed && styles.goBackBtnPressed,
          ]}
        >
          <Text style={styles.goBackBtnText}>Go Back to Projects</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  haloOuter: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: GREEN_TINT_OUTER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: GREEN_TINT_INNER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 26,
    fontSize: 21,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    textAlign: 'center',
    includeFontPadding: false,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    textAlign: 'center',
    paddingHorizontal: 28,
    lineHeight: 20,
  },
  bottomBar: {
    width: '100%',
    alignItems: 'center',
  },
  goBackBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  goBackBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  goBackBtnText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

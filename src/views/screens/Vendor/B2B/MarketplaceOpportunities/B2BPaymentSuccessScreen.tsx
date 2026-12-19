import React from 'react';
import {
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';

const GREEN = '#007E3E';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';

export interface B2BPaymentSuccessScreenProps {
  onGoBackToVendor?: () => void;
}

export default function B2BPaymentSuccessScreen({
  onGoBackToVendor,
}: B2BPaymentSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />

      <View style={styles.centerContent}>
        <View style={styles.outerCircle}>
          <View style={styles.innerCircle}>
            <Check size={36} color="#FFFFFF" strokeWidth={3.5} />
          </View>
        </View>

        <Text style={styles.title}>
          Payment of ₹2,58,000{'\n'}is Completed Successfully!
        </Text>
      </View>

      <View style={[styles.bottomWrap, { paddingBottom: Math.max(insets.bottom, 24) + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back to Vendor"
          onPress={onGoBackToVendor}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>Go back to Vendor</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GREEN,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  outerCircle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  innerCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 28,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  bottomWrap: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  ctaBtn: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    height: 48,
    borderRadius: 200,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  ctaText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: GREEN,
  },
  pressed: {
    opacity: 0.9,
  },
});

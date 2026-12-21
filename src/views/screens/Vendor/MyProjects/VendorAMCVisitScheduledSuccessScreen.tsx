import React from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';
import { Check, Calendar } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type VendorAMCVisitScheduledSuccessProps = {
  onBack?: () => void;
  onGoHome?: () => void;
};

export default function VendorAMCVisitScheduledSuccessScreen({
  onBack,
  onGoHome,
}: VendorAMCVisitScheduledSuccessProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. SUCCESS SCREEN
         ================================================================== */}
      <View style={styles.successContainer}>
        <Check size={48} color="#1F2937" strokeWidth={3} />
        <Text style={styles.successTitle}>Visit Scheduled Successfully</Text>
        <Text style={styles.successSubtext}>
          Your AMC visit has been scheduled. The vendor will confirm shortly.
        </Text>
      </View>

      {/* ==================================================================
          2. FOOTER WITH ACTIONS
         ================================================================== */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          accessibilityLabel="Go Home"
          accessibilityRole="button"
          onPress={onGoHome}
          style={({ pressed }) => [styles.homeBtn, pressed && styles.btnPressed]}
        >
          <Text style={styles.homeBtnText}>Go Home</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}
        >
          <Text style={styles.backBtnText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  successContainer: {
    padding: 40,
    textAlign: 'center',
    marginTop: 40,
  },
  successTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: GREEN,
    marginBottom: 12,
  },
  successSubtext: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
    marginBottom: 24,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
    justifyContent: 'flex-end',
  },
  homeBtn: {
    width: '100%',
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  homeBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#1E7D32',
    marginLeft: 8,
  },
});

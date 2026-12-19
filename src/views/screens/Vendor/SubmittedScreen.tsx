import React, { useCallback, useEffect } from 'react';
import { Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GREEN = '#007E3E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type SubmittedScreenProps = {
  onContactSupport?: () => void;
  onExploreDashboard?: () => void;
  onContinue?: () => void;
};

export default function SubmittedScreen({
  onContactSupport,
  onExploreDashboard,
  onContinue,
}: SubmittedScreenProps) {
  const handleProceed = useCallback(() => {
    if (onExploreDashboard) {
      onExploreDashboard();
    } else if (onContinue) {
      onContinue();
    }
  }, [onExploreDashboard, onContinue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleProceed();
    }, 2800);
    return () => clearTimeout(timer);
  }, [handleProceed]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        {/* Success mark */}
        <View style={styles.badge}>
          <Check size={34} color={GREEN} strokeWidth={2.4} />
        </View>

        <Text style={styles.heading}>Submitted Successfully!</Text>

        <Text style={styles.subtitle}>
          Your corporate documents and details are secure. Our compliance team
          will review your application shortly.
        </Text>

        {/* Review window */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>EXPECTED REVIEW TIME</Text>
          <Text style={styles.cardValue}>24-48 Hours</Text>
          <Text style={styles.cardNote}>
            You will receive SMS and email notifications the instant your review
            status updates.
          </Text>
        </View>

        <Pressable
          accessibilityLabel="Go to Vendor Dashboard"
          accessibilityRole="button"
          onPress={handleProceed}
          style={({ pressed }) => [
            styles.dashboardBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.dashboardBtnText}>Go to Vendor Dashboard</Text>
        </Pressable>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Need Help? </Text>
        <Pressable
          accessibilityLabel="Contact Support"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onContactSupport}
          style={({ pressed }) => (pressed ? styles.pressed : null)}
        >
          <Text style={styles.footerLink}>Contact Support</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 44,
  },
  pressed: { opacity: 0.6 },

  /* success mark */
  badge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5F2E9',
  },

  /* copy */
  heading: {
    marginTop: 22,
    color: '#1F1F1F',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 25,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 32,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  subtitle: {
    marginTop: 12,
    maxWidth: 300,
    color: '#6E6E6E',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 20,
    textAlign: 'center',
  },

  /* review card */
  card: {
    width: '100%',
    marginTop: 26,
    paddingVertical: 18,
    paddingHorizontal: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDEDED',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  cardLabel: {
    color: '#8A8A8A',
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0.8,
  },
  cardValue: {
    marginTop: 4,
    color: GREEN,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 22,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 28,
    includeFontPadding: false,
  },
  cardNote: {
    marginTop: 8,
    color: '#7A7A7A',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
    textAlign: 'center',
  },
  dashboardBtn: {
    marginTop: 20,
    width: '100%',
    height: 48,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  dashboardBtnText: {
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* footer */
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  footerText: {
    color: '#8A8A8A',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '400',
  },
  footerLink: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
  },
});

import React from 'react';
import {
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const MANROPE_REGULAR_FONT = Platform.select({
  android: 'Manrope-Regular',
  ios: 'Manrope',
  default: 'Manrope',
});

export type DisputeSubmittedScreenProps = {
  onBackToProject?: () => void;
};

export default function DisputeSubmittedScreen({
  onBackToProject,
}: DisputeSubmittedScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 20,
        },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      <View style={styles.spacer} />

      {/* Center Success Info */}
      <View style={styles.centerWrap}>
        <View style={styles.iconOuter}>
          <View style={styles.iconInner}>
            <Check size={36} color={GREEN} strokeWidth={3.5} />
          </View>
        </View>

        <Text style={styles.title}>Dispute Submitted Successfully</Text>
        <Text style={styles.subtitle}>
          Your dispute has been submitted to our support team. We'll review your
          case and notify you once there is an update.
        </Text>
      </View>

      {/* Bottom Sticky Action Button */}
      <View style={styles.bottomFooter}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Project"
          onPress={onBackToProject}
          style={({ pressed }) => [
            styles.actionBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.actionBtnText}>Back to Project</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spacer: {
    height: 10,
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  iconOuter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  iconInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#3E3E3E',
    textAlign: 'center',
    marginBottom: 12,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#787A76',
    textAlign: 'center',
    textAlignVertical: 'center',
    maxWidth: 320,
    includeFontPadding: false,
  },
  bottomFooter: {
    width: '100%',
    paddingBottom: 4,
  },
  actionBtn: {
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
  actionBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
});

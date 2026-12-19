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

const GREEN_BG = '#007E3E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type MilestoneCompletedScreenProps = {
  onGoBack?: () => void;
  title?: string;
  subtitle?: string;
};

export default function MilestoneCompletedScreen({
  onGoBack,
  title = 'Milestone Completed',
  subtitle,
}: MilestoneCompletedScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom + 16, 24) }]}>
      <StatusBar barStyle="light-content" />

      {/* Center Success Content */}
      <View style={styles.centerContainer}>
        {/* Double Concentric Halo with Check */}
        <View style={styles.haloOuter}>
          <View style={styles.haloInner}>
            <Check size={42} color="#FFFFFF" strokeWidth={4.2} />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {/* Bottom Button */}
      <View style={styles.bottomBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go Back to Project"
          onPress={onGoBack}
          style={({ pressed }) => [
            styles.goBackBtn,
            pressed && styles.goBackBtnPressed,
          ]}
        >
          <Text style={styles.goBackBtnText}>Go Back to Project</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: GREEN_BG,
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
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloInner: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 24,
    fontSize: 22,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Instrument Sans',
    color: '#E5E5E5',
    textAlign: 'center',
    paddingHorizontal: 28,
    lineHeight: 18,
    letterSpacing: 0,
  },
  bottomBar: {
    width: '100%',
    alignItems: 'center',
  },
  goBackBtn: {
    width: '100%',
    maxWidth: 342,
    height: 48,
    borderRadius: 200,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goBackBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  goBackBtnText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: GREEN_BG,
    textAlign: 'center',
    includeFontPadding: false,
  },
});

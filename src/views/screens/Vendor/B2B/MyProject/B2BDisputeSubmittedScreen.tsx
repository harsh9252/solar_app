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

export interface B2BDisputeSubmittedScreenProps {
  onBackToProject?: () => void;
}

export default function B2BDisputeSubmittedScreen({
  onBackToProject,
}: B2BDisputeSubmittedScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.centerContent}>
        <View style={styles.outerCircle}>
          <View style={styles.innerCircle}>
            <Check size={34} color={GREEN} strokeWidth={3.5} />
          </View>
        </View>

        <Text style={styles.title}>Dispute Submitted Successfully</Text>
        <Text style={styles.subtitle}>
          Your dispute has been submitted to our{'\n'}
          support team. We'll review your case and{'\n'}
          notify you once there is an update.
        </Text>
      </View>

      <View
        style={[
          styles.bottomWrap,
          { paddingBottom: Math.max(insets.bottom, 24) + 8 },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Project"
          onPress={onBackToProject}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>Back to Project</Text>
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
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  innerCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#C8E6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#3E3E3E',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#787A76',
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
    height: 50,
    borderRadius: 25,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 6,
  },
  ctaText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.9,
  },
});

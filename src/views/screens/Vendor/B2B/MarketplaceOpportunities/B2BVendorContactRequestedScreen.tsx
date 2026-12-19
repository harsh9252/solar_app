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

export interface B2BVendorContactRequestedScreenProps {
  onPostMoreRequirements?: () => void;
}

export default function B2BVendorContactRequestedScreen({
  onPostMoreRequirements,
}: B2BVendorContactRequestedScreenProps) {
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

        <Text style={styles.title}>Vendor Contact Requested!</Text>
        <Text style={styles.subtitle}>
          The vendor will contact you on WhatsApp to{'\n'}
          discuss the requirement and take things forward.
        </Text>
      </View>

      <View style={[styles.bottomWrap, { paddingBottom: Math.max(insets.bottom, 24) + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post More Requirements"
          onPress={onPostMoreRequirements}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>Post More Requirements</Text>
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
    fontSize: 22,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: 'rgba(255, 255, 255, 0.85)',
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
    gap: 8,
    borderRadius: 200,
    paddingTop: 8,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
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

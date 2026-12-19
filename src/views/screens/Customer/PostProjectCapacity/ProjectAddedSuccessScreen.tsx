import React from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';

export type ProjectAddedSuccessScreenProps = {
  onPostProjectForContract: () => void;
};

export default function ProjectAddedSuccessScreen({
  onPostProjectForContract,
}: ProjectAddedSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Centered Content */}
      <View style={styles.centerContent}>
        {/* Concentric Circle Checkmark (118x118 outer, 100x100 inner) */}
        <View style={styles.ellipseOuter}>
          <View style={styles.ellipseInner}>
            <Check size={40} color={GREEN} strokeWidth={3.5} />
          </View>
        </View>

        {/* Title: Project Added Successfully */}
        <Text style={styles.title}>Project Added Successfully</Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Project added successfully. Now add annual maintenance for the project.
        </Text>
      </View>

      {/* Bottom Button: Post Project for Contract */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) + 10 },
        ]}
      >
        <Pressable
          accessibilityLabel="Post Project for Contract"
          accessibilityRole="button"
          onPress={onPostProjectForContract}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.buttonText}>Post Project for Contract</Text>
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
    paddingHorizontal: 20,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  ellipseOuter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  ellipseInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 26,
    color: '#141414',
    textAlign: 'center',
    marginBottom: 10,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 22,
    color: '#787A76',
    textAlign: 'center',
    maxWidth: 320,
  },
  bottomBar: {
    width: '100%',
    alignItems: 'center',
  },
  primaryButton: {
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
  buttonText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
    includeFontPadding: false,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});

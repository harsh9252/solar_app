import React from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BRICOLAGE_BOLD_FONT,
  BRICOLAGE_BOLD_WEIGHT,
} from './postRequirementShared';

const GREEN = '#007E3E';
const INK = '#141414';

function HalfFilledHourglass() {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none">
      {/* Top half solid filled with #007E3E */}
      <Path
        d="M8.5 3.8H15.5C16.3 3.8 16.8 4.4 16.8 5.2C16.8 7.9 14.3 10.1 12 11.6C9.7 10.1 7.2 7.9 7.2 5.2C7.2 4.4 7.7 3.8 8.5 3.8Z"
        fill={GREEN}
        stroke={GREEN}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {/* Bottom half outline */}
      <Path
        d="M12 12.4C14.3 13.9 16.8 16.1 16.8 18.8C16.8 19.6 16.3 20.2 15.5 20.2H8.5C7.7 20.2 7.2 19.6 7.2 18.8C7.2 16.1 9.7 13.9 12 12.4Z"
        fill="none"
        stroke={GREEN}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

type UnderReviewScreenProps = {
  onExplore?: () => void;
};

export default function UnderReviewScreen({ onExplore }: UnderReviewScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <View style={styles.orb}>
          <View style={styles.orbRing}>
            <HalfFilledHourglass />
          </View>
        </View>
        <Text style={styles.title}>Your Project is Under Review</Text>
        <Text style={styles.body}>
          Your project is currently under review by our admin team. Once it’s
          approved, we’ll notify you.
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
        <Pressable
          accessibilityLabel="Explore Zero Bill Energy"
          accessibilityRole="button"
          onPress={onExplore}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Explore Zero Bill Energy</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 24 },
  pressed: { opacity: 0.85 },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
    gap: 16,
  },
  orb: {
    width: 118,
    height: 118,
    borderRadius: 59,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    marginBottom: 8,
  },
  orbRing: {
    width: 98,
    height: 98,
    borderRadius: 49,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 126, 62, 0.10)',
  },

  title: {
    color: INK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 20,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 24,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  body: {
    maxWidth: 320,
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },

  footer: { paddingTop: 8 },
  button: {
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
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

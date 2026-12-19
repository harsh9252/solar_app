import React from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK = '#141414';

type PaymentSuccessScreenProps = {
  onExplore?: () => void;
};

function SuccessBadge() {
  const size = 80;
  const center = size / 2;
  const innerR = 19;
  const outerR = 23;
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <View style={styles.orb}>
      <View style={styles.orbRing}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* 8 Radial dashed sparks */}
          {angles.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = center + innerR * Math.cos(rad);
            const y1 = center + innerR * Math.sin(rad);
            const x2 = center + outerR * Math.cos(rad);
            const y2 = center + outerR * Math.sin(rad);
            return (
              <Line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={GREEN}
                strokeWidth={2}
                strokeLinecap="round"
              />
            );
          })}
          {/* Centered Green Checkmark */}
          <Path
            d="M32 40.5 L37.5 46 L48.5 33"
            fill="none"
            stroke={GREEN}
            strokeWidth={3.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    </View>
  );
}

export default function PaymentSuccessScreen({
  onExplore,
}: PaymentSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        <SuccessBadge />

        <Text style={styles.title}>Payment Success</Text>

        <Text style={styles.body}>
          Our team will review your requirements and let you know what solar
          capacity you need.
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
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
  },
  pressed: {
    opacity: 0.85,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
    gap: 14,
  },
  orb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7F5EC',
    marginBottom: 6,
  },
  orbRing: {
    width: 98,
    height: 98,
    borderRadius: 49,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D7EFE0',
  },

  title: {
    color: INK,
    fontFamily: 'Bricolage Grotesque',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.2,
    textAlign: 'center',
    includeFontPadding: false,
  },
  body: {
    maxWidth: 290,
    color: '#8C8C8C',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
    textAlign: 'center',
  },

  footer: {
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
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

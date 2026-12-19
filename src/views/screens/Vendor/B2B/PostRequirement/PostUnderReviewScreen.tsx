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
import Svg, { Path } from 'react-native-svg';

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

export interface PostUnderReviewScreenProps {
  onGoHome?: () => void;
}

export default function PostUnderReviewScreen({
  onGoHome,
}: PostUnderReviewScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.centerContent}>
        <View style={styles.outerCircle}>
          <View style={styles.innerCircle}>
            <Svg width={28} height={32} viewBox="0 0 28 32" fill="none">
              <Path
                d="M5 3C5 2.44772 5.44772 2 6 2H22C22.5523 2 23 2.44772 23 3V6.5C23 9.5 20.5 12.2 16.2 15.2C15.5 15.7 15.5 16.3 16.2 16.8C20.5 19.8 23 22.5 23 25.5V29C23 29.5523 22.5523 30 22 30H6C5.44772 30 5 29.5523 5 29V25.5C5 22.5 7.5 19.8 11.8 16.8C12.5 16.3 12.5 15.7 11.8 15.2C7.5 12.2 5 9.5 5 6.5V3Z"
                stroke={GREEN}
                strokeWidth={2.6}
                strokeLinejoin="round"
              />
              <Path
                d="M5.5 3H22.5V6.5C22.5 9.2 20.2 11.7 16 14.8C14.8 15.6 13.2 15.6 12 14.8C7.8 11.7 5.5 9.2 5.5 6.5V3Z"
                fill={GREEN}
              />
            </Svg>
          </View>
        </View>

        <Text style={styles.title}>Your Post is Under Review</Text>
        <Text style={styles.subtitle}>
          Your Post is currently under review by our admin team. Once it's approved, we'll notify you.
        </Text>
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go Back to home"
          onPress={onGoHome}
          style={({ pressed }) => [styles.homeBtn, pressed && styles.pressed]}
        >
          <Text style={styles.homeBtnText}>Go Back to home</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  pressed: {
    opacity: 0.8,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  outerCircle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  innerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#D1EAD9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#141414',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#787A76',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  homeBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

import React from 'react';
import {
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import AppButton from '../../../components/common/AppButton';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type BidSubmittedSuccessScreenProps = {
  onExploreMore?: () => void;
};

export default function BidSubmittedSuccessScreen({
  onExploreMore,
}: BidSubmittedSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom + 12, 20) }]}>
      <StatusBar barStyle="dark-content" />

      {/* Center Success Content */}
      <View style={styles.centerWrap}>
        {/* Success Icon with Outer Soft Halo */}
        <View style={styles.iconHaloOuter}>
          <View style={styles.iconHaloInner}>
            <Check size={36} color="#006B34" strokeWidth={3.8} />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Bid Submitted Successfully</Text>

        {/* Description */}
        <Text style={styles.description}>
          Your bid has been submitted successfully. Our admin team will review your bid and get back to you once the review is completed.
        </Text>
      </View>

      {/* Bottom Button */}
      <View style={styles.bottomBar}>
        <AppButton
          accessibilityLabel="Explore More Opportunities"
          height={48}
          title="Explore More Opportunities"
          onPress={() => onExploreMore?.()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  iconHaloOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#E7F0EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconHaloInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#D1E4D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 22,
    color: '#141414',
    textAlign: 'center',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  description: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 20,
    color: '#787A76',
    textAlign: 'center',
    textAlignVertical: 'center',
    letterSpacing: 0,
    maxWidth: 326,
    includeFontPadding: false,
  },
  bottomBar: {
    width: '100%',
  },
});

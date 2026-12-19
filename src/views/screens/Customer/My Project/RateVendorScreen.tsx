import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowLeft, MoreHorizontal, Star } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ProjectMoreSheet from './ProjectMoreSheet';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';
const STAR_GOLD = '#F59E0B';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_EXTRABOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

const MANROPE_MEDIUM_FONT = Platform.select({
  android: 'Manrope-Medium',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_MEDIUM_WEIGHT = Platform.select<'500' | undefined>({
  ios: '500',
  default: undefined,
});

export type RateVendorScreenProps = {
  onBack?: () => void;
  onSubmit?: (rating: number, review: string) => void;
  vendorName?: string;
  vendorCategory?: string;
  vendorInitials?: string;
  initialRating?: number;
};

export default function RateVendorScreen({
  onBack,
  onSubmit,
  vendorName = 'SolarTech Solutions',
  vendorCategory = 'Residential Solar Panel Installation',
  vendorInitials = 'ST',
  initialRating = 4,
}: RateVendorScreenProps) {
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState<number>(initialRating);
  const [reviewText, setReviewText] = useState<string>('');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    onSubmit?.(rating, reviewText);
    setSubmitted(true);
    setTimeout(() => {
      onBack?.();
    }, 400);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Rate your Vendor</Text>
        </View>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          onPress={() => setMoreMenuOpen(true)}
          style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 120 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Vendor Card */}
          <View style={styles.vendorCard}>
            <View style={styles.avatarBox}>
              <Text style={styles.avatarText}>{vendorInitials}</Text>
            </View>
            <View style={styles.vendorInfo}>
              <Text style={styles.vendorName} numberOfLines={1}>
                {vendorName}
              </Text>
              <Text style={styles.vendorCategory} numberOfLines={1}>
                {vendorCategory}
              </Text>
            </View>
          </View>

          {/* Rating & Feedback Card */}
          <View style={styles.feedbackCard}>
            <Text style={styles.questionTitle}>
              How was your experience with this vendor?
            </Text>

            {/* Big Interactive Stars */}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((starIndex) => {
                const isFilled = rating >= starIndex;
                return (
                  <Pressable
                    key={starIndex}
                    accessibilityRole="button"
                    accessibilityLabel={`Rate ${starIndex} stars`}
                    onPress={() => setRating(starIndex)}
                    style={({ pressed }) => [
                      styles.starPressable,
                      pressed && styles.pressed,
                    ]}
                    hitSlop={8}
                  >
                    <Star
                      size={34}
                      color={isFilled ? STAR_GOLD : '#D1D5DB'}
                      fill={isFilled ? STAR_GOLD : 'none'}
                      strokeWidth={1.5}
                    />
                  </Pressable>
                );
              })}
            </View>

            {/* Review Comment Box */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                multiline
                numberOfLines={5}
                maxLength={500}
                placeholder="Share your experience with this vendor..."
                placeholderTextColor="#9CA3AF"
                value={reviewText}
                onChangeText={setReviewText}
                textAlignVertical="top"
              />
              <Text style={styles.counterText}>{reviewText.length}/500</Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Sticky Submit Review Button */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 16) + 26 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Submit Review"
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.submitBtnText}>
              {submitted ? 'Submitted!' : 'Submit Review'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* More Options Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        onNeedHelp={() => setMoreMenuOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardView: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  /* Header */
  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 12,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },

  /* Scroll Body */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },

  /* Top Vendor Card */
  vendorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECECEC',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E5F6EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 16,
    color: GREEN,
  },
  vendorInfo: {
    flex: 1,
    gap: 3,
  },
  vendorName: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: -0.3,
    color: INK,
    includeFontPadding: false,
  },
  vendorCategory: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },

  /* Main Feedback Card */
  feedbackCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECECEC',
    padding: 20,
    alignItems: 'center',
    gap: 20,
  },
  questionTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: INK,
    textAlign: 'center',
    paddingHorizontal: 10,
    includeFontPadding: false,
  },

  /* Stars */
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  starPressable: {
    padding: 2,
  },

  /* Text Input */
  inputContainer: {
    width: '100%',
    minHeight: 128,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    backgroundColor: '#FAFAFA',
    padding: 12,
    justifyContent: 'space-between',
  },
  textInput: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13.5,
    lineHeight: 19,
    color: INK,
    minHeight: 80,
    padding: 0,
  },
  counterText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11.5,
    color: '#9CA3AF',
    alignSelf: 'flex-end',
    marginTop: 6,
  },

  /* Bottom Submit Bar */
  bottomBar: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  submitBtn: {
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
  submitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_DIVIDER = '#F0F0F0';

export type RenewContractOption = 'same_vendor' | 'change_vendor';

export type RenewContractScreenProps = {
  contractId?: string;
  projectName?: string;
  planName?: string;
  statusBadge?: string;
  validity?: string;
  amcId?: string;
  visitsConsumed?: number;
  totalVisits?: number;
  vendorName?: string;
  onBack?: () => void;
  onContinue?: (selectedOption: RenewContractOption) => void;
};

export default function RenewContractScreen({
  contractId = 'DSP-09397',
  projectName = 'Green Villa Rooftop',
  planName = 'Premium Plan',
  statusBadge = 'EXPIRED',
  validity = 'June 1, 2025 – May 31, 2026',
  amcId = 'AMC-2025-0042',
  visitsConsumed = 6,
  totalVisits = 6,
  vendorName = 'GreenTech Solution',
  onBack,
  onContinue,
}: RenewContractScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedOption, setSelectedOption] = useState<RenewContractOption>('same_vendor');

  const progressRatio = Math.min(visitsConsumed / Math.max(totalVisits, 1), 1);
  const progressPercent = `${Math.round(progressRatio * 100)}%`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top + 10,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back trigger */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backTrigger,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          {/* Title & Subtitle */}
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Renew Contract</Text>
            <Text style={styles.headerSubtitle}>ID: {contractId}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentWrap}>
          {/* ==================================================================
              2. SUMMARY CARD
              layout: width: 342; height: 195; border-radius: 16px; padding: 16px
              background: #FFFFFF; border: 1px solid #E5E5E5; box-shadow: 0px 4px 12px 0px #00000004
             ================================================================== */}
          <View style={styles.summaryCard}>
            {/* Top Title & Status Badge Row */}
            <View style={styles.summaryTopRow}>
              <View style={styles.summaryTitleCol}>
                <Text style={styles.summaryProjectName}>{projectName}</Text>
                <Text style={styles.summaryPlanName}>{planName}</Text>
              </View>

              {/* Status Badge */}
              <View style={styles.expiredBadge}>
                <Text style={styles.expiredBadgeText}>{statusBadge}</Text>
              </View>
            </View>

            {/* Details Row: Validity & Contract ID */}
            <View style={styles.summaryDetailsCol}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Validity</Text>
                <Text style={styles.summaryValue}>{validity}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Contract ID</Text>
                <Text style={styles.summaryValue}>{amcId}</Text>
              </View>
            </View>

            {/* Visits Consumed & Progress Bar */}
            <View style={styles.visitsSection}>
              <View style={styles.visitsHeaderRow}>
                <Text style={styles.summaryLabel}>Visits Consumed</Text>
                <Text style={styles.visitsRatioText}>
                  {visitsConsumed} / {totalVisits}
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: progressPercent as any },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* ==================================================================
              3. OPTION 1: CONTINUE WITH SAME VENDOR
              layout: width: 342; height: 86; gap: 16px; border-radius: 20px; padding: 16px
              background: #E8F5E9; border: 1px solid #007E3E3D; box-shadow: 0px 8px 24px 0px #007E3E0D
             ================================================================== */}
          <Pressable
            accessibilityLabel="Continue with Same Vendor"
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedOption === 'same_vendor' }}
            onPress={() => setSelectedOption('same_vendor')}
            style={({ pressed }) => [
              styles.optionCard,
              selectedOption === 'same_vendor'
                ? styles.optionCardSelected
                : styles.optionCardUnselected,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.optionTextCol}>
              <Text style={styles.optionTitle}>Continue with Same Vendor</Text>
              <Text style={styles.optionSubtitle}>
                Renew your contract with {vendorName} under the same or updated terms.
              </Text>
            </View>

            {/* Radio indicator */}
            <View
              style={
                selectedOption === 'same_vendor'
                  ? styles.radioChecked
                  : styles.radioUnchecked
              }
            >
              {selectedOption === 'same_vendor' && (
                <View style={styles.radioInnerDot} />
              )}
            </View>
          </Pressable>

          {/* ==================================================================
              4. OPTION 2: CHANGE VENDOR
              layout: width: 342; height: 86; gap: 16px; border-radius: 20px; padding: 16px
             ================================================================== */}
          <Pressable
            accessibilityLabel="Change Vendor"
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedOption === 'change_vendor' }}
            onPress={() => setSelectedOption('change_vendor')}
            style={({ pressed }) => [
              styles.optionCard,
              selectedOption === 'change_vendor'
                ? styles.optionCardSelected
                : styles.optionCardUnselected,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.optionTextCol}>
              <Text style={styles.optionTitle}>Change Vendor</Text>
              <Text style={styles.optionSubtitle}>
                Browse and select from other verified vendors for your next contract period.
              </Text>
            </View>

            {/* Radio indicator */}
            <View
              style={
                selectedOption === 'change_vendor'
                  ? styles.radioChecked
                  : styles.radioUnchecked
              }
            >
              {selectedOption === 'change_vendor' && (
                <View style={styles.radioInnerDot} />
              )}
            </View>
          </Pressable>
        </View>
      </ScrollView>

      {/* ==================================================================
          5. BOTTOM FIXED BUTTON (Continue)
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <Pressable
          accessibilityLabel="Continue"
          accessibilityRole="button"
          onPress={() => onContinue?.(selectedOption)}
          style={({ pressed }) => [
            styles.continueBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.continueBtnText}>Continue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_DIVIDER,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 22,
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 14,
    color: MUTED_GRAY,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    alignItems: 'center',
  },
  contentWrap: {
    width: '100%',
    maxWidth: 342,
    gap: 16,
    alignItems: 'center',
  },

  /* ==================================================================
      2. SUMMARY CARD (width: 342, height: 195, border-radius: 16px, padding: 16px)
     ================================================================== */
  summaryCard: {
    width: '100%',
    maxWidth: 342,
    height: 195,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 14,
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  summaryTitleCol: {
    gap: 3,
    flex: 1,
  },
  summaryProjectName: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '800',
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  summaryPlanName: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  expiredBadge: {
    backgroundColor: '#FFF4E5',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  expiredBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 15,
    color: '#EAA018',
    letterSpacing: 0.5,
  },

  /* Summary details */
  summaryDetailsCol: {
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
  },
  summaryValue: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },

  /* Visits in Summary Card */
  visitsSection: {
    gap: 8,
  },
  visitsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  visitsRatioText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 4,
  },

  /* ==================================================================
      3. OPTION CARDS (width: 342, height: 86, border-radius: 20px, padding: 16px)
     ================================================================== */
  optionCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 86,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  optionCardSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: 'rgba(0, 126, 62, 0.24)',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 2,
  },
  optionCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: BORDER_LIGHT,
  },
  optionTextCol: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 19,
    color: '#141414',
    includeFontPadding: false,
  },
  optionSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },

  /* Radio layouts (width: 20, height: 20, border-radius: 10px) */
  radioChecked: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  radioUnchecked: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },

  /* Bottom Bar */
  bottomBar: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 0,
    paddingTop: 8,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  continueBtn: {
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
  continueBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

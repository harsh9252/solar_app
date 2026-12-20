import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CustomerBidSort } from '../../../../api/bids';

const GREEN = '#007E3E';
const INK_MUTED = '#3E3E3E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const MANROPE_REGULAR_FONT = Platform.select({
  android: 'Manrope-Regular',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type SortOptionItem = {
  id: CustomerBidSort;
  label: string;
};

export const SORT_OPTIONS: SortOptionItem[] = [
  { id: 'price', label: 'Lowest Bid' },
  { id: 'rating', label: 'Highest Rated' },
  { id: 'timeline', label: 'Fastest Installation' },
  { id: 'experience', label: 'Most Experienced' },
];

export function toApiBidSort(option?: string): CustomerBidSort | undefined {
  switch (option) {
    case 'price':
    case 'lowest_bid':
      return 'price';
    case 'rating':
    case 'highest_rated':
      return 'rating';
    case 'timeline':
    case 'fastest_install':
      return 'timeline';
    case 'experience':
      return 'experience';
    default:
      return undefined;
  }
}

export type SortingScreenProps = {
  visible: boolean;
  selectedOption?: string;
  onSelectOption?: (option: string) => void;
  onClose: () => void;
  onContinue?: (option: string) => void;
};

export default function SortingScreen({
  visible,
  selectedOption = 'price',
  onSelectOption,
  onClose,
  onContinue,
}: SortingScreenProps) {
  const insets = useSafeAreaInsets();
  const [currentSelected, setCurrentSelected] = useState<string>(selectedOption);

  useEffect(() => {
    if (visible) {
      setCurrentSelected(selectedOption);
    }
  }, [visible, selectedOption]);

  const handleSelect = (id: string) => {
    setCurrentSelected(id);
    onSelectOption?.(id);
  };

  const handleContinue = () => {
    onContinue?.(currentSelected);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable
          style={styles.backdropPressable}
          accessibilityLabel="Close sorting"
          onPress={onClose}
        />

        <View
          style={[
            styles.bottomSheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Sort By</Text>
          </View>

          {/* Options list */}
          <View style={styles.optionsList}>
            {SORT_OPTIONS.map((opt) => {
              const isSelected = currentSelected === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => handleSelect(opt.id)}
                  style={({ pressed }) => [
                    styles.optionRow,
                    pressed && styles.optionPressed,
                  ]}
                >
                  <Text style={styles.optionText}>{opt.label}</Text>

                  {/* Radio button vector */}
                  <View style={styles.radioWrap}>
                    <View
                      style={[
                        styles.radioOuter,
                        isSelected
                          ? styles.radioOuterSelected
                          : styles.radioOuterUnselected,
                      ]}
                    >
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Continue button */}
          <Pressable
            accessibilityRole="button"
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.continueText}>Continue</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropPressable: {
    flex: 1,
  },
  bottomSheet: {
    width: '100%',
    maxWidth: 390,
    minHeight: 378,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 22,
    paddingHorizontal: 24,
    gap: 16,
    opacity: 1,
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 16,
  },
  headerRow: {
    width: '100%',
    height: 22,
    justifyContent: 'center',
  },
  headerTitle: {
    color: INK_MUTED,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  optionsList: {
    gap: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    color: INK_MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Radio Button Vector */
  radioWrap: {
    width: 20,
    height: 20,
    padding: 1.67,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuter: {
    width: 16.67,
    height: 16.67,
    borderRadius: 8.5,
    borderWidth: 1.5,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: GREEN,
  },
  radioOuterUnselected: {
    borderColor: '#787A76',
  },
  radioInner: {
    width: 8.5,
    height: 8.5,
    borderRadius: 4.25,
    backgroundColor: GREEN,
  },

  /* Continue Button */
  continueButton: {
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
  buttonPressed: {
    opacity: 0.88,
  },
  continueText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

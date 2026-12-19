import React, { useState } from 'react';
import {
  Keyboard,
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
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  PlusCircle,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const PRODUCT_OPTIONS = [
  'Solar Panels',
  'Inverters',
  'Batteries',
  'Mounting Structures',
  'Solar Cables',
];

interface ProductRow {
  id: string;
  product: string;
  quantity: string;
}

export interface PostRequirementStep1ScreenProps {
  onBack?: () => void;
  onContinue?: (data: { title: string; items: ProductRow[] }) => void;
}

export default function PostRequirementStep1Screen({
  onBack,
  onContinue,
}: PostRequirementStep1ScreenProps) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [titleFocused, setTitleFocused] = useState(false);
  const [rows, setRows] = useState<ProductRow[]>([
    { id: 'row-1', product: '', quantity: '' },
  ]);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [focusedQtyId, setFocusedQtyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    title?: string;
    rows?: Record<string, { product?: string; quantity?: string }>;
  }>({});

  const handleContinue = () => {
    const nextErrors: {
      title?: string;
      rows?: Record<string, { product?: string; quantity?: string }>;
    } = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter requirement post title';
    }

    const rowErrors: Record<string, { product?: string; quantity?: string }> = {};
    rows.forEach((r) => {
      const err: { product?: string; quantity?: string } = {};
      if (!r.product.trim()) {
        err.product = 'Select product';
      }
      const qtyNum = Number(r.quantity.trim());
      if (!r.quantity.trim() || isNaN(qtyNum) || qtyNum <= 0) {
        err.quantity = 'Enter quantity';
      }
      if (err.product || err.quantity) {
        rowErrors[r.id] = err;
      }
    });

    if (Object.keys(rowErrors).length > 0) {
      nextErrors.rows = rowErrors;
    }

    if (nextErrors.title || nextErrors.rows) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onContinue?.({ title: title.trim(), items: rows });
  };

  const handleAddMore = () => {
    setRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}`, product: '', quantity: '' },
    ]);
  };

  const updateRow = (id: string, patch: Partial<ProductRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={14} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
        <Text style={styles.headerTitle}>Post Requirement</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepText}>Step 1 of 4</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex1}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 24, 32) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.mainHeading}>
            What Product are you looking for?
          </Text>

          {/* REQUIREMENT POST TITLE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.sectionLabel}>REQUIREMENT POST TITLE</Text>
            <TextInput
              onBlur={() => setTitleFocused(false)}
              onChangeText={(text) => {
                setTitle(text);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              onFocus={() => {
                setOpenDropdownId(null);
                setTitleFocused(true);
              }}
              placeholder="e.g., Rooftop Solar for 3-Bedroom Home"
              placeholderTextColor="#9A9A9A"
              style={[
                styles.inputFrame,
                titleFocused && styles.frameFocused,
                Boolean(errors.title) && styles.frameError,
              ]}
              value={title}
            />
            {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
          </View>

          {/* SELECT WHAT YOU NEED */}
          <View style={styles.fieldGroup}>
            <Text style={styles.sectionLabel}>SELECT WHAT YOU NEED:</Text>

            {rows.map((row) => {
              const isOpen = openDropdownId === row.id;
              return (
                <View
                  key={row.id}
                  style={[styles.twoColRow, isOpen && { zIndex: 50 }]}
                >
                  <View style={[styles.productCol, isOpen && { zIndex: 50 }]}>
                    <Text style={styles.subLabel}>Product / Requirement</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Select Product or Requirement"
                      onPress={() => {
                        Keyboard.dismiss();
                        setOpenDropdownId(isOpen ? null : row.id);
                      }}
                      style={[
                        styles.selectFrame,
                        isOpen && styles.frameFocused,
                        Boolean(errors.rows?.[row.id]?.product) && styles.frameError,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectText,
                          !row.product && styles.placeholderText,
                        ]}
                        numberOfLines={1}
                      >
                        {row.product || 'e.g. Solar Panels'}
                      </Text>
                      <ChevronDown size={16} color="#787A76" strokeWidth={2} />
                    </Pressable>
                    {errors.rows?.[row.id]?.product ? (
                      <Text style={styles.errorText}>{errors.rows[row.id].product}</Text>
                    ) : null}

                    {isOpen && (
                      <View style={styles.inlineDropdownList}>
                        {PRODUCT_OPTIONS.map((opt) => {
                          const selected = row.product === opt;
                          return (
                            <Pressable
                              key={opt}
                              onPress={() => {
                                updateRow(row.id, { product: opt });
                                if (errors.rows?.[row.id]?.product) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    rows: {
                                      ...prev.rows,
                                      [row.id]: { ...prev.rows?.[row.id], product: undefined },
                                    },
                                  }));
                                }
                                setOpenDropdownId(null);
                              }}
                              style={[
                                styles.inlineDropdownOption,
                                selected && styles.inlineDropdownOptionSelected,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.inlineDropdownText,
                                  selected && styles.inlineDropdownTextSelected,
                                ]}
                              >
                                {opt}
                              </Text>
                              {selected && (
                                <Check size={14} color={GREEN} strokeWidth={2.5} />
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  </View>

                  <View style={styles.qtyCol}>
                    <Text style={styles.subLabel}>Add Quantity</Text>
                    <TextInput
                      keyboardType="numeric"
                      onBlur={() => setFocusedQtyId(null)}
                      onChangeText={(text) => {
                        updateRow(row.id, { quantity: text });
                        if (errors.rows?.[row.id]?.quantity) {
                          setErrors((prev) => ({
                            ...prev,
                            rows: {
                              ...prev.rows,
                              [row.id]: { ...prev.rows?.[row.id], quantity: undefined },
                            },
                          }));
                        }
                      }}
                      onFocus={() => {
                        setOpenDropdownId(null);
                        setFocusedQtyId(row.id);
                      }}
                      placeholder="e.g. 123"
                      placeholderTextColor="#9A9A9A"
                      style={[
                        styles.inputFrame,
                        focusedQtyId === row.id && styles.frameFocused,
                        Boolean(errors.rows?.[row.id]?.quantity) && styles.frameError,
                      ]}
                      value={row.quantity}
                    />
                    {errors.rows?.[row.id]?.quantity ? (
                      <Text style={styles.errorText}>{errors.rows[row.id].quantity}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add More"
              onPress={handleAddMore}
              style={({ pressed }) => [styles.addMoreBtn, pressed && styles.pressed]}
            >
              <Text style={styles.addMoreText}>Add More</Text>
              <PlusCircle size={16} color="#D97706" strokeWidth={2.2} />
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Continue Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          onPress={handleContinue}
          style={({ pressed }) => [styles.continueBtn, pressed && styles.pressed]}
        >
          <Text style={styles.continueText}>Continue</Text>
          <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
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
  flex1: {
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 28,
    height: 28,
    opacity: 1,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#141414',
  },
  headerSpacer: {
    width: 28,
  },
  progressWrap: {
    paddingHorizontal: 20,
    gap: 6,
    paddingBottom: 12,
  },
  progressTrack: {
    width: 342,
    maxWidth: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5F1EB',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  progressFill: {
    width: '25%',
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 3,
  },
  stepText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#787A76',
    textAlign: 'right',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 20,
  },
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: '#141414',
  },
  fieldGroup: {
    gap: 10,
  },
  sectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
    letterSpacing: 0.2,
  },
  subLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
  },
  inputFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
  },
  selectFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: '#141414',
  },
  placeholderText: {
    color: '#9A9A9A',
  },
  frameFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  frameError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#EF4444',
  },
  twoColRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  productCol: {
    flex: 1.4,
    gap: 6,
  },
  qtyCol: {
    flex: 1,
    gap: 6,
  },
  inlineDropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 50,
    elevation: 8,
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  inlineDropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  inlineDropdownOptionSelected: {
    backgroundColor: '#EAF5EE',
  },
  inlineDropdownText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#141414',
  },
  inlineDropdownTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  addMoreBtn: {
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF7E6',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addMoreText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#D97706',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  continueBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

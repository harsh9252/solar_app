import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ChevronDown, Check } from 'lucide-react-native';
import {
  getBidErrorMessage,
  mapBid422Errors,
  reportOpportunity,
} from '../../../../api/bids';
import { isApiError } from '../../../../api/errors';
import AppButton from '../../../components/common/AppButton';
import StatusBanner from '../../../components/common/StatusBanner';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const TEXT_DARK = '#3E3E3E';
const TEXT_MUTED = '#787A76';
const BACK_BG = '#F4F5F2';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const REASON_OPTIONS = [
  'Inaccurate Project Information',
  'Fraudulent / Suspicious Activity',
  'Unrealistic Pricing Expectations',
  'Duplicate Listing',
  'Customer Unresponsive',
  'Other Reason',
];

export type ReportProjectScreenProps = {
  opportunity?: {
    id?: string;
    requirementId?: string;
    title?: string;
    subtitle?: string;
  };
  onBack?: () => void;
  onSubmitReport?: () => void;
};

export default function ReportProjectScreen({
  opportunity,
  onBack,
  onSubmitReport,
}: ReportProjectScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedReason, setSelectedReason] = useState('');
  const [description, setDescription] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<'reason' | 'description' | null>(null);
  const [errors, setErrors] = useState<{ reason?: string; description?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const descriptionInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const descriptionYRef = useRef(0);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', event => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
      if (focusedField === 'description') {
        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollTo({
            y: Math.max(0, descriptionYRef.current - 90),
            animated: true,
          });
        });
      }
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [focusedField]);

  const title = 'Report Project';
  const subtitle = opportunity?.subtitle || opportunity?.title || 'Solar Opportunity';
  const requirementId = opportunity?.requirementId || opportunity?.id || '';

  const handleSubmit = async () => {
    if (submitting) return;
    const nextErrors: { reason?: string; description?: string } = {};
    if (!selectedReason.trim()) {
      nextErrors.reason = 'Please select a report reason';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a description';
    }
    if (nextErrors.reason || nextErrors.description) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      await reportOpportunity(requirementId, {
        reason: selectedReason.trim(),
        description: description.trim(),
      });
      onSubmitReport?.();
    } catch (err) {
      if (isApiError(err) && err.status === 422) {
        const mapped = mapBid422Errors(err);
        setErrors({
          reason: mapped.reason,
          description: mapped.description,
        });
        setSubmitError(err.message);
      } else {
        setSubmitError(getBidErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back Trigger: 36x36, #F4F5F2, Title & Subtitle)
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.backTrigger}
          hitSlop={8}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>

      {/* ==================================================================
          2. FORM CONTENT
         ================================================================== */}
      <KeyboardAvoidingView
        style={styles.scrollView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 90, 110) + androidKeyboardHeight },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {submitError ? (
            <StatusBanner
              message={submitError}
              variant="error"
              onDismiss={() => setSubmitError(null)}
            />
          ) : null}
          {/* FIELD 1: Report Reason */}
          <View style={[styles.fieldGroup, modalVisible && styles.fieldGroupOpen]}>
            <Text style={styles.fieldLabel}>Report Reason</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Select Report Reason"
              onPress={() => {
                Keyboard.dismiss();
                setFocusedField('reason');
                setModalVisible(prev => !prev);
              }}
              style={[
                styles.selectFrame,
                focusedField === 'reason' && styles.frameFocused,
                Boolean(errors.reason) && styles.frameError,
              ]}
            >
              <Text
                style={[
                  styles.selectValueText,
                  !selectedReason && styles.placeholderText,
                ]}
                numberOfLines={1}
              >
                {selectedReason || 'Select'}
              </Text>
              <ChevronDown size={18} color={TEXT_MUTED} strokeWidth={2} />
            </Pressable>
            {modalVisible && (
              <View style={styles.inlineDropdownList}>
                {REASON_OPTIONS.map((reason) => {
                  const isSelected = selectedReason === reason;
                  return (
                    <Pressable
                      key={reason}
                      accessibilityRole="button"
                      accessibilityLabel={reason}
                      onPress={() => {
                        setSelectedReason(reason);
                        if (errors.reason) {
                          setErrors(prev => ({ ...prev, reason: undefined }));
                        }
                        setModalVisible(false);
                      }}
                      style={[
                        styles.inlineDropdownOption,
                        isSelected && styles.inlineDropdownOptionSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.inlineDropdownText,
                          isSelected && styles.inlineDropdownTextSelected,
                        ]}
                      >
                        {reason}
                      </Text>
                      {isSelected && <Check size={15} color={GREEN} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
            {errors.reason ? <Text style={styles.errorText}>{errors.reason}</Text> : null}
          </View>

          {/* FIELD 2: Description */}
          <View
            style={styles.fieldGroup}
            onLayout={e => {
              descriptionYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <Text style={styles.fieldLabel}>Description</Text>
            <Pressable
              onPress={() => {
                setFocusedField('description');
                descriptionInputRef.current?.focus();
              }}
              style={[
                styles.descriptionFrame,
                focusedField === 'description' && styles.frameFocused,
                Boolean(errors.description) && styles.frameError,
              ]}
            >
              <TextInput
                ref={descriptionInputRef}
                style={styles.descriptionInput}
                placeholder="Explain us here..."
                placeholderTextColor={TEXT_MUTED}
                multiline
                textAlignVertical="top"
                value={description}
                onFocus={() => {
                  setFocusedField('description');
                  requestAnimationFrame(() => {
                    scrollViewRef.current?.scrollTo({
                      y: Math.max(0, descriptionYRef.current - 90),
                      animated: true,
                    });
                  });
                }}
                onChangeText={text => {
                  setDescription(text);
                  if (errors.description) {
                    setErrors(prev => ({ ...prev, description: undefined }));
                  }
                }}
              />
            </Pressable>
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ==================================================================
          3. FIXED BOTTOM SUBMIT BUTTON
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 18) },
        ]}
      >
        <AppButton
          accessibilityLabel="Submit Report"
          height={48}
          title="Submit"
          loading={submitting}
          disabled={submitting}
          onPress={handleSubmit}
        />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },

  /* ==================================================================
      1. HEADER
     ================================================================== */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    backgroundColor: BACK_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 20,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 14,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },

  /* ==================================================================
      2. FORM CONTENT
     ================================================================== */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  fieldGroup: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 18,
    color: TEXT_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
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
  fieldGroupOpen: {
    zIndex: 50,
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
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  inlineDropdownOptionSelected: {
    backgroundColor: '#EAF5EE',
  },
  inlineDropdownText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: TEXT_DARK,
  },
  inlineDropdownTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  selectValueText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: TEXT_DARK,
  },
  placeholderText: {
    color: TEXT_MUTED,
  },
  descriptionFrame: {
    width: '100%',
    height: 154,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  descriptionInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: TEXT_DARK,
    textAlignVertical: 'top',
    padding: 0,
  },

  frameFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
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
    marginTop: 2,
  },

  /* ==================================================================
      3. BOTTOM BUTTON
     ================================================================== */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000066',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalContentBox: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    gap: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  modalOptionsList: {
    gap: 8,
  },
  modalOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  modalOptionItemSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: GREEN,
    borderBottomColor: GREEN,
  },
  modalOptionText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: TEXT_DARK,
  },
  modalOptionTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  modalCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
});

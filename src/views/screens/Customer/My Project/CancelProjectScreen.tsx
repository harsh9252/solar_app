import React, { ComponentRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { ArrowLeft, ChevronDown } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isApiError } from '../../../../api/errors';
import {
  cancelProject,
  getCancelProjectErrorMessage,
} from '../../../../api/projects';
import {
  cancelRequirement,
  getRequirementActionErrorMessage,
} from '../../../../api/requirements';
import StatusBanner from '../../../components/common/StatusBanner';
import RaiseDisputeScreen from './RaiseDisputeScreen';

const GREEN = '#007E3E';
const INK_TITLE = '#3E3E3E';
const MUTED = '#787A76';
const BORDER_COLOR = '#E5E5E5';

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

const MANROPE_SEMIBOLD_FONT = Platform.select({
  android: 'Manrope-SemiBold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const REASONS = [
  'Budget changed',
  'Project no longer needed',
  'Found another vendor',
  'Timeline changed',
  'Change in solar requirements',
  'Other',
];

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

type CancelProjectScreenProps = {
  requirementId?: string;
  projectCode?: string;
  onBack?: () => void;
  onSubmit?: (payload: { reason: string; description: string }) => void;
  onExplore?: () => void;
  onRaiseDispute?: () => void;
  title?: string;
  subtitle?: string;
};

export default function CancelProjectScreen({
  requirementId,
  projectCode,
  onBack,
  onSubmit,
  onExplore,
  onRaiseDispute,
  title = 'Cancel Project',
  subtitle = 'Rooftop Solar 5kW',
}: CancelProjectScreenProps) {
  const insets = useSafeAreaInsets();
  const descriptionInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [descriptionFocused, setDescriptionFocused] = useState(false);
  const [errors, setErrors] = useState<{ reason?: string; description?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [paymentMadeConflict, setPaymentMadeConflict] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (viewingDispute) {
    return (
      <RaiseDisputeScreen
        onBack={() => setViewingDispute(false)}
        projectTitle={subtitle}
        projectId={projectCode || ''}
      />
    );
  }

  const handleSubmit = async () => {
    if (submitting) return;
    Keyboard.dismiss();
    setDropdownOpen(false);
    setApiError(null);
    setPaymentMadeConflict(false);

    const nextErrors: { reason?: string; description?: string } = {};
    if (!reason.trim()) {
      nextErrors.reason = 'Please select a reason to cancel';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a description';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    if (projectCode) {
      setSubmitting(true);
      try {
        await cancelProject(projectCode, {
          reason: reason.trim(),
          description: description.trim(),
        });
        setIsSubmitted(true);
      } catch (err) {
        if (isApiError(err) && (err.status === 409 || err.status === 422)) {
          setPaymentMadeConflict(true);
        }
        setApiError(getCancelProjectErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (requirementId) {
      setSubmitting(true);
      try {
        await cancelRequirement(requirementId, {
          reason: reason.trim(),
          description: description.trim(),
        });
        setIsSubmitted(true);
      } catch (err) {
        setApiError(getRequirementActionErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setIsSubmitted(true);
  };

  const handleExplore = () => {
    onSubmit?.({ reason, description });
    onExplore?.();
  };

  // Screen 2: Request Submitted (Success State)
  if (isSubmitted) {
    return (
      <View style={styles.successRoot}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.successContainer}>
          {/* Concentric Circles & Hourglass Badge */}
          <View style={styles.outerBadge}>
            <View style={styles.innerBadge}>
              <HalfFilledHourglass />
            </View>
          </View>

          {/* Title & Description */}
          <View style={styles.successTextWrap}>
            <Text style={styles.successTitle}>Request Submitted</Text>
            <Text style={styles.successSubtitle}>
              Your request is currently under review by our admin team. Once
              it’s approved, we’ll notify you.
            </Text>
          </View>
        </View>

        {/* Bottom Explore Button */}
        <View style={[styles.successFooter, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Explore Zero Bill Energy"
            onPress={handleExplore}
            style={({ pressed }) => [styles.exploreButton, pressed && styles.pressed]}
          >
            <Text style={styles.exploreButtonText}>Explore Zero Bill Energy</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Screen 1: Cancel Project Form
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar barStyle="dark-content" />

        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={10}
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#2B2B2B" strokeWidth={2.2} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Text style={styles.headerSubtitle}>{subtitle}</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {apiError ? (
            <View style={{ gap: 10 }}>
              <StatusBanner
                message={apiError}
                variant="error"
                onDismiss={() => setApiError(null)}
              />
              {paymentMadeConflict ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Raise an issue"
                  onPress={() => {
                    if (onRaiseDispute) {
                      onRaiseDispute();
                    } else {
                      setViewingDispute(true);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.raiseIssueBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.raiseIssueBtnText}>Raise an issue</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Reason to Cancel */}
          <View style={[styles.fieldGroup, styles.reasonFieldGroup]}>
            <Text style={styles.fieldLabel}>Reason to Cancel</Text>

            <View style={styles.dropdownWrapper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select reason to cancel"
                onPress={() => {
                  Keyboard.dismiss();
                  setDescriptionFocused(false);
                  setDropdownOpen((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.selectFrame,
                  dropdownOpen && styles.frameFocused,
                  !dropdownOpen && errors.reason ? styles.frameError : null,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.selectPlaceholder,
                    reason ? styles.selectValue : null,
                  ]}
                >
                  {reason || 'Select'}
                </Text>
                <ChevronDown
                  size={18}
                  color={INK_TITLE}
                  strokeWidth={2}
                  style={dropdownOpen ? styles.chevronRotated : undefined}
                />
              </Pressable>

              {dropdownOpen ? (
                <View style={styles.dropdownMenu}>
                  {REASONS.map((item, index) => {
                    const isSelected = reason === item;
                    return (
                      <Pressable
                        key={item}
                        accessibilityRole="button"
                        onPress={() => {
                          setReason(item);
                          setDropdownOpen(false);
                          if (errors.reason) {
                            setErrors((prev) => ({ ...prev, reason: undefined }));
                          }
                        }}
                        style={({ pressed }) => [
                          styles.dropdownItem,
                          index === REASONS.length - 1 && styles.dropdownItemLast,
                          isSelected && styles.dropdownItemSelected,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            isSelected && styles.dropdownItemTextSelected,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
            {errors.reason ? (
              <Text style={styles.errorText}>{errors.reason}</Text>
            ) : null}
          </View>

          {/* Description */}
          <View style={[styles.fieldGroup, styles.descriptionFieldGroup]}>
            <Text style={styles.fieldLabel}>Description</Text>

            <Pressable
              onPress={() => {
                setDropdownOpen(false);
                descriptionInputRef.current?.focus();
              }}
              style={[
                styles.descriptionFrame,
                descriptionFocused && styles.frameFocused,
                !descriptionFocused && errors.description ? styles.frameError : null,
              ]}
            >
              <TextInput
                ref={descriptionInputRef}
                value={description}
                onChangeText={(text) => {
                  setDescription(text);
                  if (errors.description && text.trim()) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                onFocus={() => {
                  setDropdownOpen(false);
                  setDescriptionFocused(true);
                }}
                onBlur={() => setDescriptionFocused(false)}
                placeholder="Explain us here..."
                placeholderTextColor={MUTED}
                multiline
                textAlignVertical="top"
                style={styles.descriptionInput}
              />
            </Pressable>
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </View>
        </ScrollView>

        {/* Footer Submit Button */}
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Submit cancellation request"
            accessibilityState={{ disabled: submitting, busy: submitting }}
            disabled={submitting}
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
              pressed && !submitting && styles.pressed,
            ]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Submit</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.85,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  headerTitle: {
    color: INK_TITLE,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Scroll Content
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 20,
  },

  // Form Fields
  fieldGroup: {
    gap: 8,
  },
  reasonFieldGroup: {
    zIndex: 20,
  },
  descriptionFieldGroup: {
    zIndex: 1,
  },
  dropdownWrapper: {
    position: 'relative',
    zIndex: 20,
  },
  fieldLabel: {
    color: INK_TITLE,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Reason Select Frame
  selectFrame: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  frameFocused: {
    borderColor: GREEN,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  frameError: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  errorText: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
  },
  selectPlaceholder: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  selectValue: {
    color: INK_TITLE,
  },
  chevronRotated: {
    transform: [{ rotate: '180deg' }],
  },

  // Dropdown Menu
  dropdownMenu: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    zIndex: 30,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  dropdownItemSelected: {
    backgroundColor: '#F0F9F4',
  },
  dropdownItemText: {
    color: INK_TITLE,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 15,
  },
  dropdownItemTextSelected: {
    color: GREEN,
    fontWeight: '600',
  },

  // Description Frame (width: 342 / 100%, height: 120, border-radius: 16px, padding: 16px, border: 1px solid #E5E5E5)
  descriptionFrame: {
    height: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  descriptionInput: {
    flex: 1,
    color: INK_TITLE,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
    padding: 0,
    margin: 0,
    includeFontPadding: false,
  },

  // Footer & Submit Button
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    backgroundColor: '#FAFAFA',
  },
  submitButton: {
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
  submitButtonDisabled: {
    opacity: 0.65,
  },
  raiseIssueBtn: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#F0F9F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  raiseIssueBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },
  submitButtonText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },

  // Screen 2: Success / Request Submitted View
  successRoot: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 27,
    gap: 24,
  },
  // Ellipse 10869 (width: 118, height: 118, opacity: 0.1, background: #007E3E)
  outerBadge: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Ellipse 10870 (width: 100, height: 100, opacity: 0.1, background: #007E3E)
  innerBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTextWrap: {
    alignItems: 'center',
    gap: 12,
    maxWidth: 335,
  },
  successTitle: {
    color: INK_TITLE,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  successSubtitle: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  successFooter: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  exploreButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 5,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
});

import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  KeyboardTypeOptions,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StatusBanner from '../../components/common/StatusBanner';
import {
  addBankAccount,
  getVendorErrorMessage,
  IFSC_REGEX,
  updateBankAccount,
} from '../../../api/vendor';
import { fieldErrors } from '../../../api/errors';

const GREEN = '#007E3E';
const INK = '#3E3E3E';
const LABEL_INK = '#3E3E3E';
const BORDER_LIGHT = '#E5E5E5';
const ERROR_RED = '#EF4444';
const DISABLED_GREEN = '#7FBE9E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type BankAccount = {
  id: string;
  accountNumber: string;
  holderName: string;
  ifsc: string;
  bankName: string;
  isPrimary?: boolean;
};

export type BankAccountDetails = {
  accountNumber: string;
  holderName: string;
  ifsc: string;
  bankName: string;
};

// ─── Validation helpers ────────────────────────────────────────────────
const isMaskedAccount = (v: string) => /[X*•]/i.test(v);

const validateField = (
  field: keyof BankAccountDetails,
  value: string,
  mode: 'edit' | 'add' = 'add',
) => {
  const trimmed = value.trim();
  switch (field) {
    case 'accountNumber': {
      if (mode === 'edit' && isMaskedAccount(trimmed)) {
        return undefined;
      }
      const digits = trimmed.replace(/\D/g, '');
      if (!trimmed) return 'Please enter bank account number';
      if (digits.length < 9 || digits.length > 18)
        return 'Please enter a valid account number (9-18 digits)';
      return undefined;
    }
    case 'holderName':
      if (!trimmed) return 'Please enter bank account holder name';
      if (trimmed.length < 2) return 'Name must be at least 2 characters';
      return undefined;
    case 'ifsc':
      if (!trimmed) return 'Please enter IFSC code';
      if (!IFSC_REGEX.test(trimmed.toUpperCase()))
        return 'Please enter a valid IFSC code (e.g. HDFC0001354)';
      return undefined;
    case 'bankName':
      if (!trimmed) return 'Please enter bank name';
      if (trimmed.length < 2) return 'Bank name must be at least 2 characters';
      return undefined;
    default:
      return undefined;
  }
};

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  autoCapitalize?: 'none' | 'characters' | 'words' | 'sentences';
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
  error?: string;
  onBlurValidate?: () => void;
  onFocusField?: () => void;
  onLayoutField?: (y: number) => void;
};

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  maxLength,
  autoCapitalize = 'sentences',
  returnKeyType = 'next',
  onSubmitEditing,
  error,
  onBlurValidate,
  onFocusField,
  onLayoutField,
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Green border + shadow only while the field is focused (tapped to type).
  const isActive = focused;

  return (
    <View
      style={styles.fieldWrap}
      onLayout={
        onLayoutField
          ? (e) => onLayoutField(e.nativeEvent.layout.y)
          : undefined
      }
    >
      <Text style={styles.fieldLabel}>{label}</Text>

      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={[
          styles.inputFrame,
          isActive && styles.inputFrameActive,
          !!error && !isActive && styles.inputFrameError,
        ]}
      >
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9E9E9E"
          keyboardType={keyboardType}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing ?? Keyboard.dismiss}
          onFocus={() => {
            setFocused(true);
            onFocusField?.();
          }}
          onBlur={() => {
            setFocused(false);
            onBlurValidate?.();
          }}
        />
      </Pressable>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export type VendorBankAccountDetailsScreenProps = {
  mode: 'edit' | 'add';
  accountId?: string;
  initialValue?: BankAccountDetails & { id?: string };
  onBack?: () => void;
  onSave?: (details: BankAccountDetails & { id?: string }) => void;
};

const EMPTY: BankAccountDetails = {
  accountNumber: '',
  holderName: '',
  ifsc: '',
  bankName: '',
};

export default function VendorBankAccountDetailsScreen({
  mode,
  accountId,
  initialValue,
  onBack,
  onSave,
}: VendorBankAccountDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const fieldsOffsetYRef = useRef(0);
  const fieldYRef = useRef<Record<string, number>>({});
  const activeFieldKeyRef = useRef<string | null>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  const [accountNumber, setAccountNumber] = useState(
    initialValue?.accountNumber ?? EMPTY.accountNumber,
  );
  const [holderName, setHolderName] = useState(
    initialValue?.holderName ?? EMPTY.holderName,
  );
  const [ifsc, setIfsc] = useState(initialValue?.ifsc ?? EMPTY.ifsc);
  const [bankName, setBankName] = useState(
    initialValue?.bankName ?? EMPTY.bankName,
  );

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const values: BankAccountDetails = {
    accountNumber,
    holderName,
    ifsc,
    bankName,
  };

  const isFormValid =
    !validateField('accountNumber', accountNumber, mode) &&
    !validateField('holderName', holderName, mode) &&
    !validateField('ifsc', ifsc, mode) &&
    !validateField('bankName', bankName, mode);

  const performScrollToKey = (key: string | null) => {
    if (!key) return;
    if (key === 'accountNumber') {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    const base = fieldsOffsetYRef.current;
    const y = base + (fieldYRef.current[key] ?? 0);
    scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 110), animated: true });
  };

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
      requestAnimationFrame(() => {
        performScrollToKey(activeFieldKeyRef.current);
      });
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollToFieldKey = (key: string) => {
    activeFieldKeyRef.current = key;
    if (androidKeyboardHeight > 0 || Platform.OS === 'ios') {
      performScrollToKey(key);
    }
  };

  const clearError = (field: keyof BankAccountDetails) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  const makeBlur = (field: keyof BankAccountDetails, value: string) => () => {
    if (value.trim()) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, value, mode),
      }));
    }
  };

  const handleSave = async () => {
    if (submitting) return;
    Keyboard.dismiss();
    const next: Record<string, string | undefined> = {};
    let valid = true;
    (Object.keys(values) as Array<keyof BankAccountDetails>).forEach((key) => {
      const err = validateField(key, values[key], mode);
      if (err) {
        next[key] = err;
        valid = false;
      }
    });
    setErrors(next);
    if (!valid) return;

    setSubmitting(true);
    setApiError(null);
    const trimmedAccount = accountNumber.trim();
    const cleanIfsc = ifsc.trim().toUpperCase();
    const cleanHolder = holderName.trim();
    const cleanBank = bankName.trim();
    const targetId = accountId ?? initialValue?.id;

    try {
      const saved =
        mode === 'edit' && targetId
          ? await updateBankAccount(targetId, {
              ...(!isMaskedAccount(trimmedAccount)
                ? { accountNumber: trimmedAccount }
                : {}),
              accountHolderName: cleanHolder,
              ifscCode: cleanIfsc,
              bankName: cleanBank,
            })
          : await addBankAccount({
              accountNumber: trimmedAccount,
              accountHolderName: cleanHolder,
              ifscCode: cleanIfsc,
              bankName: cleanBank,
            });

      onSave?.({
        id: saved.id || targetId,
        accountNumber: saved.maskedAccountNumber,
        holderName: saved.holderName || cleanHolder,
        ifsc: saved.ifsc || cleanIfsc,
        bankName: saved.bankName || cleanBank,
      });
    } catch (err) {
      const mapped = fieldErrors(err);
      const nextErrs: Record<string, string | undefined> = {};
      if (mapped.accountNumber || mapped.account_number) {
        nextErrs.accountNumber = mapped.accountNumber ?? mapped.account_number;
      }
      if (mapped.accountHolderName || mapped.account_holder_name || mapped.holderName) {
        nextErrs.holderName =
          mapped.accountHolderName ?? mapped.account_holder_name ?? mapped.holderName;
      }
      if (mapped.ifscCode || mapped.ifsc_code || mapped.ifsc) {
        nextErrs.ifsc = mapped.ifscCode ?? mapped.ifsc_code ?? mapped.ifsc;
      }
      if (mapped.bankName || mapped.bank_name) {
        nextErrs.bankName = mapped.bankName ?? mapped.bank_name;
      }
      if (Object.keys(nextErrs).length > 0) {
        setErrors(nextErrs);
      } else {
        setApiError(getVendorErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER (same black header block, only the title text changes)
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 38 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>
          {mode === 'edit' ? 'Bank Account Details' : 'Add New Account'}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                (androidKeyboardHeight > 0
                  ? androidKeyboardHeight
                  : insets.bottom) + 16,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={styles.fields}
            onLayout={(e) => {
              fieldsOffsetYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <Field
              label="Bank Account Number"
              value={accountNumber}
              onChangeText={(v) => {
                setAccountNumber(v.replace(/\D/g, '').slice(0, 18));
                clearError('accountNumber');
              }}
              placeholder="e.g. 8464746376873"
              keyboardType="number-pad"
              maxLength={18}
              autoCapitalize="none"
              error={errors.accountNumber}
              onBlurValidate={makeBlur('accountNumber', accountNumber)}
              onFocusField={() => scrollToFieldKey('accountNumber')}
              onLayoutField={(y) => {
                fieldYRef.current.accountNumber = y;
              }}
            />

            <Field
              label="Bank Account Holder Name"
              value={holderName}
              onChangeText={(v) => {
                setHolderName(v);
                clearError('holderName');
              }}
              placeholder="e.g. Alex mark"
              autoCapitalize="words"
              error={errors.holderName}
              onBlurValidate={makeBlur('holderName', holderName)}
              onFocusField={() => scrollToFieldKey('holderName')}
              onLayoutField={(y) => {
                fieldYRef.current.holderName = y;
              }}
            />

            <Field
              label="IFSC Code"
              value={ifsc}
              onChangeText={(v) => {
                setIfsc(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11));
                clearError('ifsc');
              }}
              placeholder="e.g. icici1234"
              maxLength={11}
              autoCapitalize="characters"
              error={errors.ifsc}
              onBlurValidate={makeBlur('ifsc', ifsc)}
              onFocusField={() => scrollToFieldKey('ifsc')}
              onLayoutField={(y) => {
                fieldYRef.current.ifsc = y;
              }}
            />

            <Field
              label="Bank Name"
              value={bankName}
              onChangeText={(v) => {
                setBankName(v);
                clearError('bankName');
              }}
              placeholder="e.g. ICICI"
              autoCapitalize="words"
              returnKeyType="done"
              error={errors.bankName}
              onBlurValidate={makeBlur('bankName', bankName)}
              onFocusField={() => scrollToFieldKey('bankName')}
              onLayoutField={(y) => {
                fieldYRef.current.bankName = y;
              }}
            />
          </View>

          {apiError ? (
            <StatusBanner
              message={apiError}
              variant="error"
              onDismiss={() => setApiError(null)}
              style={{ marginTop: 14 }}
            />
          ) : null}

          {/* Save / Submit — pinned to the bottom of the screen */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mode === 'edit' ? 'Save changes' : 'Submit details'}
            accessibilityState={{
              disabled: !isFormValid || submitting,
              busy: submitting,
            }}
            disabled={!isFormValid || submitting}
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveBtn,
              (!isFormValid || submitting) && styles.saveBtnDisabled,
              pressed && isFormValid && !submitting && styles.pressed,
            ]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>
                {mode === 'edit' ? 'Save Changes' : 'Submit Details'}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  keyboardView: {
    flex: 1,
  },

  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  fields: {
    gap: 12,
  },

  fieldWrap: {
    gap: 4,
    width: '100%',
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: LABEL_INK,
    includeFontPadding: false,
  },

  /* width 342, height 46, radius 12, padding 14, gap 10, border 1px #E5E5E5 */
  inputFrame: {
    width: '100%',
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
  },
  inputFrameActive: {
    borderColor: '#007E3E',
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16, // #007E3E29
    shadowRadius: 20,
    elevation: 8,
  },
  inputFrameError: {
    borderColor: ERROR_RED,
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK,
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 14,
    color: ERROR_RED,
    marginTop: 4,
  },

  saveBtn: {
    marginTop: 24,
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  saveBtnDisabled: {
    backgroundColor: DISABLED_GREEN,
  },
  saveBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#FFFFFF',
  },
});

import React, { useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';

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

// ─── Validation helpers ────────────────────────────────────────────────
function isValidAccountNumber(v: string) {
  return /^\d{9,18}$/.test(v.trim());
}
function isValidIfsc(v: string) {
  // 4 letters + 0 + 6 alphanumeric (e.g. ICIC0001234)
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.trim().toUpperCase());
}
function isNameValid(v: string) {
  return /^[\p{L}\s.'-]+$/u.test(v.trim());
}

type FieldErrors = Partial<Record<string, string>>;

// ─── Reusable input ────────────────────────────────────────────────────
type FieldInputProps = {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'number-pad';
  autoCapitalize?: 'characters' | 'none' | 'words';
  maxLength?: number;
  error?: string;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
  onBlurValidate?: () => void;
};

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'words',
  maxLength,
  error,
  inputRef: externalRef,
  returnKeyType = 'next',
  onSubmitEditing,
  onBlurValidate,
}: FieldInputProps) {
  const [focused, setFocused] = useState(false);
  const internalRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const resolvedRef = externalRef ?? internalRef;

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        onPress={() => resolvedRef.current?.focus()}
        style={[
          styles.inputCard,
          !!error && !focused && styles.inputCardError,
          focused && styles.inputCardFocused,
        ]}
      >
        <TextInput
          ref={resolvedRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#B0B0B0"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlurValidate?.();
          }}
          blurOnSubmit={returnKeyType === 'done'}
          onSubmitEditing={onSubmitEditing ?? Keyboard.dismiss}
          returnKeyType={returnKeyType}
        />
      </Pressable>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ─── Screen ────────────────────────────────────────────────────────────
export type BankAccountDetails = {
  accountNumber: string;
  accountHolderName: string;
  ifscCode: string;
  bankName: string;
};

type BankAccountScreenProps = {
  onContinue?: (details: BankAccountDetails) => void;
  onBack?: () => void;
};

export default function BankAccountScreen({
  onContinue,
  onBack,
}: BankAccountScreenProps) {
  const holderNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const ifscRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const bankNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const clearError = (field: string) =>
    setErrors(prev => ({ ...prev, [field]: undefined }));

  const validateSingleField = (
    field: keyof BankAccountDetails,
    val: string,
  ): string | undefined => {
    const trimmed = val.trim();
    switch (field) {
      case 'accountNumber':
        if (!trimmed) return 'Please enter your bank account number';
        if (!isValidAccountNumber(trimmed)) return 'Account number must be 9 to 18 digits';
        return undefined;
      case 'accountHolderName':
        if (!trimmed) return 'Please enter the account holder name';
        if (trimmed.length < 3) return 'Name must be at least 3 characters';
        if (!isNameValid(trimmed)) return 'Name should contain only letters';
        return undefined;
      case 'ifscCode':
        if (!trimmed) return 'Please enter your IFSC code';
        if (!isValidIfsc(trimmed)) return 'Enter a valid 11-character IFSC (e.g. ICIC0001234)';
        return undefined;
      case 'bankName':
        if (!trimmed) return 'Please enter your bank name';
        if (trimmed.length < 2) return 'Bank name must be at least 2 characters';
        if (!isNameValid(trimmed)) return 'Bank name should contain only letters';
        return undefined;
    }
  };

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    const fieldsToCheck: Array<[keyof BankAccountDetails, string]> = [
      ['accountNumber', accountNumber],
      ['accountHolderName', accountHolderName],
      ['ifscCode', ifscCode],
      ['bankName', bankName],
    ];
    for (const [key, val] of fieldsToCheck) {
      const err = validateSingleField(key, val);
      if (err) {
        e[key] = err;
      }
    }
    return e;
  };

  const handleContinue = () => {
    Keyboard.dismiss();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    onContinue?.({
      accountNumber: accountNumber.trim(),
      accountHolderName: accountHolderName.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      bankName: bankName.trim(),
    });
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {/* Back button */}
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        {/* Heading */}
        <Text style={styles.heading}>Bank Account Details</Text>

        {/* Fields */}
        <View style={styles.fields}>
          <FieldInput
            label="Bank Account Number"
            value={accountNumber}
            onChangeText={v => {
              setAccountNumber(v.replace(/\D/g, '').slice(0, 18));
              clearError('accountNumber');
            }}
            onBlurValidate={() => {
              if (accountNumber.trim()) {
                setErrors(prev => ({
                  ...prev,
                  accountNumber: validateSingleField('accountNumber', accountNumber),
                }));
              }
            }}
            onSubmitEditing={() => holderNameRef.current?.focus()}
            placeholder="e.g. 768676767678"
            keyboardType="number-pad"
            maxLength={18}
            error={errors.accountNumber}
          />

          <FieldInput
            inputRef={holderNameRef}
            label="Bank Account Holder Name"
            value={accountHolderName}
            onChangeText={v => {
              setAccountHolderName(v);
              clearError('accountHolderName');
            }}
            onBlurValidate={() => {
              if (accountHolderName.trim()) {
                setErrors(prev => ({
                  ...prev,
                  accountHolderName: validateSingleField(
                    'accountHolderName',
                    accountHolderName,
                  ),
                }));
              }
            }}
            onSubmitEditing={() => ifscRef.current?.focus()}
            placeholder="e.g. john doe"
            maxLength={60}
            error={errors.accountHolderName}
          />

          <FieldInput
            inputRef={ifscRef}
            label="IFSC Code"
            value={ifscCode}
            onChangeText={v => {
              setIfscCode(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11));
              clearError('ifscCode');
            }}
            onBlurValidate={() => {
              if (ifscCode.trim()) {
                setErrors(prev => ({
                  ...prev,
                  ifscCode: validateSingleField('ifscCode', ifscCode),
                }));
              }
            }}
            onSubmitEditing={() => bankNameRef.current?.focus()}
            placeholder="e.g. icici1234"
            autoCapitalize="characters"
            maxLength={11}
            error={errors.ifscCode}
          />

          <FieldInput
            inputRef={bankNameRef}
            label="Bank Name"
            value={bankName}
            onChangeText={v => {
              setBankName(v);
              clearError('bankName');
            }}
            onBlurValidate={() => {
              if (bankName.trim()) {
                setErrors(prev => ({
                  ...prev,
                  bankName: validateSingleField('bankName', bankName),
                }));
              }
            }}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            placeholder="e.g. ICICI"
            maxLength={40}
            error={errors.bankName}
          />
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AppButton
          accessibilityLabel="Continue"
          height={48}
          title="Continue"
          onPress={handleContinue}
        />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  pressed: { opacity: 0.75 },

  /* back button */
  backButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 18,
  },

  /* heading */
  heading: {
    color: '#3E3E3E',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 26,
    letterSpacing: 0,
    includeFontPadding: false,
    marginBottom: 20,
  },

  /* fields */
  fields: {
    gap: 14,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: '#303030',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
  },
  inputCard: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: '#E7E7E7',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  inputCardFocused: {
    borderColor: GREEN,
    borderWidth: 1.5,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  inputCardError: {
    borderColor: '#C62828',
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 17,
  },
  errorText: {
    color: '#C62828',
    fontFamily: 'Manrope',
    fontSize: 10,
    marginTop: 1,
  },

  /* footer */
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FAFAFA',
  },
});

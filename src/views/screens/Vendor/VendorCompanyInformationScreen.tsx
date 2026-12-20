import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  ArrowLeft,
  Building2,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LocationPickerModal from '../../components/common/LocationPickerModal';
import StatusBanner from '../../components/common/StatusBanner';
import {
  getVendorErrorMessage,
  getVendorProfile,
  updateCompany,
} from '../../../api/vendor';
import { fieldErrors } from '../../../api/errors';

const GREEN = '#007E3E';
const BORDER_LIGHT = '#E5E5E5';
const ERROR_RED = '#EF4444';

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
const isValidEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

const validateSingleField = (
  field: string,
  val: string,
): string | undefined => {
  const trimmed = val.trim();
  switch (field) {
    case 'companyName':
      if (!trimmed) return 'Please enter company / business name';
      if (trimmed.length < 2) return 'Name must be at least 2 characters';
      return undefined;
    case 'businessEmail':
      if (!trimmed) return 'Please enter business email';
      if (!isValidEmail(trimmed)) return 'Please enter a valid email address';
      return undefined;
    case 'mobileNumber': {
      const digits = trimmed.replace(/\D/g, '');
      if (!trimmed) return 'Please enter mobile number';
      if (digits.length < 10 || digits.length > 13)
        return 'Please enter a valid mobile number';
      return undefined;
    }
    case 'businessAddress':
      if (!trimmed) return 'Please enter business address';
      if (trimmed.length < 5) return 'Address must be at least 5 characters';
      return undefined;
    case 'city':
      if (!trimmed) return 'Please enter city';
      return undefined;
    case 'state':
      if (!trimmed) return 'Please enter state';
      return undefined;
    case 'pincode': {
      const digits = trimmed.replace(/\D/g, '');
      if (!trimmed) return 'Please enter pincode';
      if (digits.length !== 6) return 'Pincode must be 6 digits';
      return undefined;
    }
    default:
      return undefined;
  }
};

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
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
  icon,
  keyboardType = 'default',
  maxLength,
  returnKeyType = 'next',
  onSubmitEditing,
  error,
  onBlurValidate,
  onFocusField,
  onLayoutField,
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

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
          focused && styles.inputFrameFocused,
          !!error && !focused && styles.inputFrameError,
        ]}
      >
        {icon ? <View style={styles.inputIcon}>{icon}</View> : null}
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

export type VendorCompanyInformationScreenProps = {
  onBack?: () => void;
  onSave?: () => void;
};

export default function VendorCompanyInformationScreen({
  onBack,
  onSave,
}: VendorCompanyInformationScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const fieldsOffsetYRef = useRef(0);
  const rowOffsetYRef = useRef(0);
  const fieldYRef = useRef<Record<string, number>>({});
  const activeFieldKeyRef = useRef<string | null>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  // All fields start empty — nothing is pre-filled.
  const [companyName, setCompanyName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [locationPickerMode, setLocationPickerMode] = useState<'state' | 'city' | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const profile = await getVendorProfile();
      if (profile.companyName) setCompanyName(String(profile.companyName));
      if (profile.contactEmail) setBusinessEmail(String(profile.contactEmail));
      if (profile.mobileNumber) {
        const digits = String(profile.mobileNumber).replace(/^\+?91/, '').replace(/\D/g, '').slice(-10);
        if (digits) setMobileNumber(digits);
      }
      if (profile.address) setBusinessAddress(String(profile.address));
      if (profile.city) setCity(String(profile.city));
      if (profile.state) setState(String(profile.state));
      if (profile.pincode) setPincode(String(profile.pincode));
      if (profile.gstNumber) setGstNumber(String(profile.gstNumber));
      if (profile.panNumber) setPanNumber(String(profile.panNumber));
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const performScrollToKey = (key: string | null) => {
    if (!key) {
      return;
    }
    if (key === 'companyName') {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    const base = fieldsOffsetYRef.current;
    const y =
      key === 'city' || key === 'state'
        ? base + rowOffsetYRef.current
        : base + (fieldYRef.current[key] ?? 0);
    scrollViewRef.current?.scrollTo({
      y: Math.max(0, y - 100),
      animated: true,
    });
  };

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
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

  const clearError = (field: string) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  const handleSave = async () => {
    if (submitting || loading) return;
    Keyboard.dismiss();
    const next: Record<string, string | undefined> = {};
    const fields: Array<[string, string]> = [
      ['companyName', companyName],
      ['businessEmail', businessEmail],
      ['mobileNumber', mobileNumber],
      ['businessAddress', businessAddress],
      ['city', city],
      ['state', state],
      ['pincode', pincode],
    ];
    let valid = true;
    for (const [key, val] of fields) {
      const err = validateSingleField(key, val);
      if (err) {
        next[key] = err;
        valid = false;
      }
    }
    setErrors(next);
    if (!valid) return;

    setSubmitting(true);
    setApiError(null);
    try {
      await updateCompany({
        companyName: companyName.trim(),
        gstNumber: gstNumber.trim().toUpperCase(),
        ...(panNumber ? { panNumber: panNumber.trim().toUpperCase() } : {}),
        address: businessAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        contactEmail: businessEmail.trim(),
        mobileNumber: mobileNumber.trim(),
      });
      onSave?.();
    } catch (err) {
      const mapped = fieldErrors(err);
      const nextErrs: Record<string, string | undefined> = {};
      if (mapped.companyName || mapped.company_name) {
        nextErrs.companyName = mapped.companyName ?? mapped.company_name;
      }
      if (mapped.contactEmail || mapped.contact_email || mapped.businessEmail || mapped.email) {
        nextErrs.businessEmail =
          mapped.contactEmail ?? mapped.contact_email ?? mapped.businessEmail ?? mapped.email;
      }
      if (mapped.mobileNumber || mapped.mobile_number || mapped.phone) {
        nextErrs.mobileNumber = mapped.mobileNumber ?? mapped.mobile_number ?? mapped.phone;
      }
      if (mapped.address || mapped.businessAddress) {
        nextErrs.businessAddress = mapped.address ?? mapped.businessAddress;
      }
      if (mapped.city) nextErrs.city = mapped.city;
      if (mapped.state) nextErrs.state = mapped.state;
      if (mapped.pincode) nextErrs.pincode = mapped.pincode;
      if (Object.keys(nextErrs).length > 0) {
        setErrors(nextErrs);
      } else {
        setApiError(getVendorErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const makeBlur = (field: string, value: string) => () => {
    if (value.trim()) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateSingleField(field, value),
      }));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER (width 390, height 125, background #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: insets.top + 38 },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>Company Information</Text>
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
                (androidKeyboardHeight > 0 ? androidKeyboardHeight : insets.bottom) +
                24,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {apiError ? (
            <StatusBanner
              message={apiError}
              variant="error"
              onRetry={loading ? loadProfile : undefined}
              onDismiss={() => setApiError(null)}
              style={{ marginBottom: 14 }}
            />
          ) : null}

          {loading ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={GREEN} />
            </View>
          ) : (
          <View
            style={styles.fields}
            onLayout={(e) => {
              fieldsOffsetYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <Field
              label="Company / Business Name"
              value={companyName}
              onChangeText={(v) => {
                setCompanyName(v);
                clearError('companyName');
              }}
              placeholder="Enter company name"
              icon={<Building2 size={15} color={GREEN} strokeWidth={2} />}
              error={errors.companyName}
              onBlurValidate={makeBlur('companyName', companyName)}
              onFocusField={() => {
                // Top fields are already visible above the keyboard
              }}
              onLayoutField={(y) => {
                fieldYRef.current.companyName = y;
              }}
            />

            <Field
              label="Business Email"
              value={businessEmail}
              onChangeText={(v) => {
                setBusinessEmail(v);
                clearError('businessEmail');
              }}
              placeholder="Enter business email"
              keyboardType="email-address"
              icon={<Mail size={15} color={GREEN} strokeWidth={2} />}
              error={errors.businessEmail}
              onBlurValidate={makeBlur('businessEmail', businessEmail)}
              onFocusField={() => scrollToFieldKey('businessEmail')}
              onLayoutField={(y) => {
                fieldYRef.current.businessEmail = y;
              }}
            />

            <Field
              label="Mobile Number"
              value={mobileNumber}
              onChangeText={(v) => {
                setMobileNumber(v);
                clearError('mobileNumber');
              }}
              placeholder="+91 74583 47582"
              keyboardType="phone-pad"
              icon={<Phone size={15} color={GREEN} strokeWidth={2} />}
              error={errors.mobileNumber}
              onBlurValidate={makeBlur('mobileNumber', mobileNumber)}
              onFocusField={() => scrollToFieldKey('mobileNumber')}
              onLayoutField={(y) => {
                fieldYRef.current.mobileNumber = y;
              }}
            />

            <Field
              label="Business Address"
              value={businessAddress}
              onChangeText={(v) => {
                setBusinessAddress(v);
                clearError('businessAddress');
              }}
              placeholder="Enter complete office/warehouse ad..."
              icon={<MapPin size={15} color={GREEN} strokeWidth={2} />}
              error={errors.businessAddress}
              onBlurValidate={makeBlur('businessAddress', businessAddress)}
              onFocusField={() => scrollToFieldKey('businessAddress')}
              onLayoutField={(y) => {
                fieldYRef.current.businessAddress = y;
              }}
            />

            <View
              style={styles.row}
              onLayout={(e) => {
                rowOffsetYRef.current = e.nativeEvent.layout.y;
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="City"
                onPress={() => setLocationPickerMode('city')}
                style={styles.rowField}
              >
                <View pointerEvents="none">
                  <Field
                    label="City"
                    value={city}
                    onChangeText={(v) => {
                      setCity(v);
                      clearError('city');
                    }}
                    placeholder="City"
                    error={errors.city}
                    onBlurValidate={makeBlur('city', city)}
                    onFocusField={() => scrollToFieldKey('city')}
                  />
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="State"
                onPress={() => setLocationPickerMode('state')}
                style={styles.rowField}
              >
                <View pointerEvents="none">
                  <Field
                    label="State"
                    value={state}
                    onChangeText={(v) => {
                      setState(v);
                      clearError('state');
                    }}
                    placeholder="State"
                    error={errors.state}
                    onBlurValidate={makeBlur('state', state)}
                    onFocusField={() => scrollToFieldKey('state')}
                  />
                </View>
              </Pressable>
            </View>

            <Field
              label="Pincode"
              value={pincode}
              onChangeText={(v) => {
                setPincode(v.replace(/\D/g, '').slice(0, 6));
                clearError('pincode');
              }}
              placeholder="Pincode"
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="done"
              error={errors.pincode}
              onBlurValidate={makeBlur('pincode', pincode)}
              onFocusField={() => scrollToFieldKey('pincode')}
              onLayoutField={(y) => {
                fieldYRef.current.pincode = y;
              }}
            />
          </View>
          )}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save changes"
            accessibilityState={{ disabled: submitting || loading, busy: submitting }}
            disabled={submitting || loading}
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveBtn,
              (submitting || loading) && { opacity: 0.7 },
              pressed && !submitting && styles.pressed,
            ]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Save Changes</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <LocationPickerModal
        visible={locationPickerMode !== null}
        mode={locationPickerMode ?? 'state'}
        selectedState={state}
        selectedValue={locationPickerMode === 'city' ? city : state}
        onSelect={(val) => {
          if (locationPickerMode === 'state') {
            if (val !== state) {
              setCity('');
            }
            setState(val);
            clearError('state');
          } else if (locationPickerMode === 'city') {
            setCity(val);
            clearError('city');
          }
        }}
        onClose={() => setLocationPickerMode(null)}
      />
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
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  fields: {
    gap: 16,
  },

  fieldWrap: {
    gap: 6,
    width: '100%',
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },

  /* width 342, height 42, radius 12, padding 14, gap 12, border 1px #E5E5E5 */
  inputFrame: {
    width: '100%',
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
  },
  inputFrameFocused: {
    borderColor: GREEN,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  inputFrameError: {
    borderColor: ERROR_RED,
  },
  inputIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
  },

  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 14,
    color: ERROR_RED,
    marginTop: 4,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },
  rowField: {
    flex: 1,
  },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    backgroundColor: '#FAFAFA',
  },
  saveBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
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
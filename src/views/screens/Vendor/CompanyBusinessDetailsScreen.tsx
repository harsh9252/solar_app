import React, { useEffect, useRef, useState } from 'react';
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
  Briefcase,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import LocationPickerModal from '../../components/common/LocationPickerModal';
import StatusBanner from '../../components/common/StatusBanner';
import {
  getCachedVendorProfile,
  getVendorErrorMessage,
  getVendorProfile,
  GSTIN_REGEX,
  PAN_REGEX,
  updateCompany,
} from '../../../api/vendor';
import { fieldErrors } from '../../../api/errors';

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
function isValidEmail(v: string) {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v.trim());
}
function isValidGst(v: string) {
  const upper = v.trim().toUpperCase();
  if (!GSTIN_REGEX.test(upper)) return false;
  return PAN_REGEX.test(upper.slice(2, 12));
}
function isLettersOnly(v: string) {
  return /^[\p{L}\s.-]+$/u.test(v.trim());
}
function isValidIndianMobile(v: string) {
  return /^[6-9]\d{9}$/.test(v.trim());
}
function isValidPincode(v: string) {
  return /^[1-9]\d{5}$/.test(v.trim());
}

type FieldErrors = Partial<Record<string, string>>;

// ─── Reusable input ────────────────────────────────────────────────────
type FieldInputProps = {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  icon?: React.ReactNode;
  keyboardType?: 'default' | 'email-address' | 'number-pad' | 'phone-pad';
  autoCapitalize?: 'characters' | 'none' | 'words' | 'sentences';
  maxLength?: number;
  error?: string;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
  onBlurValidate?: () => void;
  onFocusField?: () => void;
  onLayoutField?: (y: number) => void;
};

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  maxLength,
  error,
  inputRef: externalRef,
  returnKeyType = 'next',
  onSubmitEditing,
  onBlurValidate,
  onFocusField,
  onLayoutField,
}: FieldInputProps) {
  const [focused, setFocused] = useState(false);
  const internalRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const resolvedRef = externalRef ?? internalRef;

  return (
    <View
      style={styles.field}
      onLayout={
        onLayoutField
          ? (e) => onLayoutField(e.nativeEvent.layout.y)
          : undefined
      }
    >
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        onPress={() => resolvedRef.current?.focus()}
        style={[
          styles.inputCard,
          !!error && !focused && styles.inputCardError,
          focused && styles.inputCardFocused,
        ]}
      >
        {icon && <View style={styles.inputIcon}>{icon}</View>}
        <TextInput
          ref={resolvedRef}
          accessibilityLabel={label}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#B0B0B0"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          onFocus={() => {
            setFocused(true);
            onFocusField?.();
          }}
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

// ─── Screen ───────────────────────────────────────────────────────────
export type CompanyDetails = {
  gstNumber: string;
  companyName: string;
  businessEmail: string;
  mobileNumber: string;
  businessAddress: string;
  city: string;
  state: string;
  pincode: string;
};

type CompanyBusinessDetailsScreenProps = {
  onContinue?: (details: CompanyDetails) => void;
  onBack?: () => void;
};

export default function CompanyBusinessDetailsScreen({
  onContinue,
  onBack,
}: CompanyBusinessDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const companyNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const businessEmailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const mobileNumberRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const businessAddressRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const cityRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const stateRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const pincodeRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const fieldsOffsetYRef = useRef(0);
  const rowOffsetYRef = useRef(0);
  const fieldYRef = useRef<Record<string, number>>({});
  const activeFieldKeyRef = useRef<keyof CompanyDetails | null>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const [gstNumber, setGstNumber]           = useState('');
  const [companyName, setCompanyName]       = useState('');
  const [businessEmail, setBusinessEmail]   = useState('');
  const [mobileNumber, setMobileNumber]     = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [city, setCity]                     = useState('');
  const [state, setState]                   = useState('');
  const [pincode, setPincode]               = useState('');
  const [errors, setErrors]                 = useState<FieldErrors>({});
  const [submitting, setSubmitting]         = useState(false);
  const [apiError, setApiError]             = useState<string | null>(null);
  const [locationPickerMode, setLocationPickerMode] = useState<'state' | 'city' | null>(null);

  useEffect(() => {
    let active = true;
    const applyProfile = (profile: ReturnType<typeof getCachedVendorProfile>) => {
      if (!profile || !active) return;
      if (profile.gstNumber) setGstNumber(prev => prev || String(profile.gstNumber).toUpperCase());
      if (profile.companyName) setCompanyName(prev => prev || String(profile.companyName));
      if (profile.contactEmail) setBusinessEmail(prev => prev || String(profile.contactEmail));
      if (profile.mobileNumber) {
        const digits = String(profile.mobileNumber).replace(/^\+?91/, '').replace(/\D/g, '').slice(-10);
        if (digits) setMobileNumber(prev => prev || digits);
      }
      if (profile.address) setBusinessAddress(prev => prev || String(profile.address));
      if (profile.city) setCity(prev => prev || String(profile.city));
      if (profile.state) setState(prev => prev || String(profile.state));
      if (profile.pincode) setPincode(prev => prev || String(profile.pincode));
    };

    const cached = getCachedVendorProfile();
    if (cached) {
      applyProfile(cached);
    } else {
      getVendorProfile()
        .then(p => applyProfile(p))
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, []);

  const performScrollToKey = (key: keyof CompanyDetails | null) => {
    if (!key) {
      return;
    }
    if (key === 'gstNumber' || key === 'companyName') {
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

  const scrollToFieldKey = (key: keyof CompanyDetails) => {
    activeFieldKeyRef.current = key;
    if (androidKeyboardHeight > 0 || Platform.OS === 'ios') {
      performScrollToKey(key);
    }
  };

  const clearError = (field: string) =>
    setErrors(prev => ({ ...prev, [field]: undefined }));

  const validateSingleField = (field: keyof CompanyDetails, val: string): string | undefined => {
    const trimmed = val.trim();
    switch (field) {
      case 'gstNumber':
        if (!trimmed) return 'Please enter your GST number';
        if (!isValidGst(trimmed)) return 'Enter a valid 15-character GST number (e.g. 29ABCDE1234F1Z5)';
        return undefined;
      case 'companyName':
        if (!trimmed) return 'Please enter your company / business name';
        if (trimmed.length < 3) return 'Company name must be at least 3 characters';
        return undefined;
      case 'businessEmail':
        if (!trimmed) return 'Please enter your business email';
        if (!isValidEmail(trimmed)) return 'Please enter a valid email address';
        return undefined;
      case 'mobileNumber':
        if (!trimmed) return 'Please enter your mobile number';
        if (!isValidIndianMobile(trimmed)) return 'Enter a valid 10-digit mobile number';
        return undefined;
      case 'businessAddress':
        if (!trimmed) return 'Please enter your business address';
        if (trimmed.length < 10) return 'Address must be at least 10 characters';
        return undefined;
      case 'city':
        if (!trimmed) return 'Please enter your city';
        if (!isLettersOnly(trimmed)) return 'City should contain only letters';
        return undefined;
      case 'state':
        if (!trimmed) return 'Please enter your state';
        if (!isLettersOnly(trimmed)) return 'State should contain only letters';
        return undefined;
      case 'pincode':
        if (!trimmed) return 'Please enter your pincode';
        if (!isValidPincode(trimmed)) return 'Enter a valid 6-digit pincode';
        return undefined;
    }
  };

  // ── Validate ──────────────────────────────────────────────────────
  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    const fieldsToCheck: Array<[keyof CompanyDetails, string]> = [
      ['gstNumber', gstNumber],
      ['companyName', companyName],
      ['businessEmail', businessEmail],
      ['mobileNumber', mobileNumber],
      ['businessAddress', businessAddress],
      ['city', city],
      ['state', state],
      ['pincode', pincode],
    ];
    for (const [key, val] of fieldsToCheck) {
      const err = validateSingleField(key, val);
      if (err) {
        e[key] = err;
      }
    }
    return e;
  };

  const handleContinue = async () => {
    if (submitting) return;
    Keyboard.dismiss();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setApiError(null);
    setSubmitting(true);

    const payload: CompanyDetails = {
      gstNumber: gstNumber.trim().toUpperCase(),
      companyName: companyName.trim(),
      businessEmail: businessEmail.trim(),
      mobileNumber: mobileNumber.trim(),
      businessAddress: businessAddress.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
    };

    try {
      await updateCompany({
        companyName: payload.companyName,
        gstNumber: payload.gstNumber,
        panNumber: payload.gstNumber.slice(2, 12),
        address: payload.businessAddress,
        city: payload.city,
        state: payload.state,
        pincode: payload.pincode,
        contactEmail: payload.businessEmail,
        mobileNumber: payload.mobileNumber,
      });
      onContinue?.(payload);
    } catch (err) {
      const mapped = fieldErrors(err);
      const nextErrors: FieldErrors = {};
      if (mapped.gstNumber || mapped.gst_number || mapped.gst) {
        nextErrors.gstNumber = mapped.gstNumber ?? mapped.gst_number ?? mapped.gst;
      }
      if (mapped.companyName || mapped.company_name) {
        nextErrors.companyName = mapped.companyName ?? mapped.company_name;
      }
      if (mapped.contactEmail || mapped.contact_email || mapped.businessEmail || mapped.email) {
        nextErrors.businessEmail =
          mapped.contactEmail ?? mapped.contact_email ?? mapped.businessEmail ?? mapped.email;
      }
      if (mapped.mobileNumber || mapped.mobile_number || mapped.phone) {
        nextErrors.mobileNumber = mapped.mobileNumber ?? mapped.mobile_number ?? mapped.phone;
      }
      if (mapped.address || mapped.businessAddress || mapped.business_address) {
        nextErrors.businessAddress =
          mapped.address ?? mapped.businessAddress ?? mapped.business_address;
      }
      if (mapped.city) nextErrors.city = mapped.city;
      if (mapped.state) nextErrors.state = mapped.state;
      if (mapped.pincode) nextErrors.pincode = mapped.pincode;

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
      } else {
        setApiError(getVendorErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          scrollEnabled={Platform.OS === 'ios' || androidKeyboardHeight > 0}
          contentContainerStyle={[
            styles.content,
            androidKeyboardHeight > 0 && {
              paddingBottom: androidKeyboardHeight + 24,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={8}
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          {/* Heading */}
          <View style={styles.headingBlock}>
            <Text style={styles.heading}>Company &amp; Business{'\n'}Details</Text>
          </View>

          {/* Form fields */}
          <View
            style={styles.fields}
            onLayout={(e) => {
              fieldsOffsetYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <FieldInput
              label="GST Number"
              value={gstNumber}
              onChangeText={v => {
                setGstNumber(v.toUpperCase());
                clearError('gstNumber');
              }}
              onBlurValidate={() => {
                if (gstNumber.trim()) {
                  setErrors(prev => ({
                    ...prev,
                    gstNumber: validateSingleField('gstNumber', gstNumber),
                  }));
                }
              }}
              onLayoutField={(y) => { fieldYRef.current.gstNumber = y; }}
              onFocusField={() => scrollToFieldKey('gstNumber')}
              onSubmitEditing={() => companyNameRef.current?.focus()}
              placeholder="e.g. 29ABCDE1234F1Z5"
              autoCapitalize="characters"
              maxLength={15}
              icon={<Briefcase size={16} color={GREEN} strokeWidth={2} />}
              error={errors.gstNumber}
            />

            <FieldInput
              inputRef={companyNameRef}
              label="Company / Business Name"
              value={companyName}
              onChangeText={v => {
                setCompanyName(v);
                clearError('companyName');
              }}
              onBlurValidate={() => {
                if (companyName.trim()) {
                  setErrors(prev => ({
                    ...prev,
                    companyName: validateSingleField('companyName', companyName),
                  }));
                }
              }}
              onLayoutField={(y) => { fieldYRef.current.companyName = y; }}
              onFocusField={() => scrollToFieldKey('companyName')}
              onSubmitEditing={() => businessEmailRef.current?.focus()}
              placeholder="e.g. Solarex Systems Private Limited"
              autoCapitalize="words"
              icon={<Briefcase size={16} color={GREEN} strokeWidth={2} />}
              error={errors.companyName}
            />

            <FieldInput
              inputRef={businessEmailRef}
              label="Business Email"
              value={businessEmail}
              onChangeText={v => {
                setBusinessEmail(v);
                clearError('businessEmail');
              }}
              onBlurValidate={() => {
                if (businessEmail.trim()) {
                  setErrors(prev => ({
                    ...prev,
                    businessEmail: validateSingleField('businessEmail', businessEmail),
                  }));
                }
              }}
              onLayoutField={(y) => { fieldYRef.current.businessEmail = y; }}
              onFocusField={() => scrollToFieldKey('businessEmail')}
              onSubmitEditing={() => mobileNumberRef.current?.focus()}
              placeholder="e.g. contact@solarex.com"
              keyboardType="email-address"
              autoCapitalize="none"
              icon={<Mail size={16} color={GREEN} strokeWidth={2} />}
              error={errors.businessEmail}
            />

            <FieldInput
              inputRef={mobileNumberRef}
              label="Mobile Number"
              value={mobileNumber}
              onChangeText={v => {
                const digits = v.replace(/\D/g, '').slice(0, 10);
                setMobileNumber(digits);
                clearError('mobileNumber');
              }}
              onBlurValidate={() => {
                if (mobileNumber.trim()) {
                  setErrors(prev => ({
                    ...prev,
                    mobileNumber: validateSingleField('mobileNumber', mobileNumber),
                  }));
                }
              }}
              onLayoutField={(y) => { fieldYRef.current.mobileNumber = y; }}
              onFocusField={() => scrollToFieldKey('mobileNumber')}
              onSubmitEditing={() => businessAddressRef.current?.focus()}
              placeholder="+91 74583 47582"
              keyboardType="phone-pad"
              maxLength={10}
              icon={<Phone size={16} color={GREEN} strokeWidth={2} />}
              error={errors.mobileNumber}
            />

            <FieldInput
              inputRef={businessAddressRef}
              label="Business Address"
              value={businessAddress}
              onChangeText={v => {
                setBusinessAddress(v);
                clearError('businessAddress');
              }}
              onBlurValidate={() => {
                if (businessAddress.trim()) {
                  setErrors(prev => ({
                    ...prev,
                    businessAddress: validateSingleField('businessAddress', businessAddress),
                  }));
                }
              }}
              onLayoutField={(y) => { fieldYRef.current.businessAddress = y; }}
              onFocusField={() => scrollToFieldKey('businessAddress')}
              onSubmitEditing={() => cityRef.current?.focus()}
              placeholder="Enter complete office/warehouse ad..."
              autoCapitalize="words"
              icon={<MapPin size={16} color={GREEN} strokeWidth={2} />}
              error={errors.businessAddress}
            />

            {/* City + State row */}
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
                  <FieldInput
                    inputRef={cityRef}
                    label="City"
                    value={city}
                    onChangeText={v => {
                      setCity(v);
                      clearError('city');
                    }}
                    onBlurValidate={() => {
                      if (city.trim()) {
                        setErrors(prev => ({
                          ...prev,
                          city: validateSingleField('city', city),
                        }));
                      }
                    }}
                    onFocusField={() => scrollToFieldKey('city')}
                    onSubmitEditing={() => stateRef.current?.focus()}
                    placeholder="City"
                    autoCapitalize="words"
                    error={errors.city}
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
                  <FieldInput
                    inputRef={stateRef}
                    label="State"
                    value={state}
                    onChangeText={v => {
                      setState(v);
                      clearError('state');
                    }}
                    onBlurValidate={() => {
                      if (state.trim()) {
                        setErrors(prev => ({
                          ...prev,
                          state: validateSingleField('state', state),
                        }));
                      }
                    }}
                    onFocusField={() => scrollToFieldKey('state')}
                    onSubmitEditing={() => pincodeRef.current?.focus()}
                    placeholder="State"
                    autoCapitalize="words"
                    error={errors.state}
                  />
                </View>
              </Pressable>
            </View>

            <FieldInput
              inputRef={pincodeRef}
              label="Pincode"
              value={pincode}
              onChangeText={v => {
                const digits = v.replace(/\D/g, '').slice(0, 6);
                setPincode(digits);
                clearError('pincode');
              }}
              onBlurValidate={() => {
                if (pincode.trim()) {
                  setErrors(prev => ({
                    ...prev,
                    pincode: validateSingleField('pincode', pincode),
                  }));
                }
              }}
              onLayoutField={(y) => { fieldYRef.current.pincode = y; }}
              onFocusField={() => scrollToFieldKey('pincode')}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              placeholder="Pincode"
              keyboardType="number-pad"
              maxLength={6}
              error={errors.pincode}
            />
          </View>

          {apiError ? (
            <StatusBanner
              message={apiError}
              variant="error"
              onDismiss={() => setApiError(null)}
              style={{ marginTop: 12 }}
            />
          ) : null}

          {/* Continue Button */}
          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, 12) },
            ]}
          >
            <AppButton
              accessibilityLabel="Continue"
              height={48}
              title="Continue"
              loading={submitting}
              disabled={submitting}
              onPress={handleContinue}
            />
          </View>
        </ScrollView>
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

// ─── Styles ───────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  backButtonPressed: {
    opacity: 0.75,
  },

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
    padding: 8,
    marginBottom: 8,
  },

  /* heading */
  headingBlock: {
    marginBottom: 10,
  },
  heading: {
    color: '#3E3E3E',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 22,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 26,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* fields */
  fields: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  field: {
    gap: 2,
  },
  fieldLabel: {
    color: '#000000',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 14,
    marginBottom: 4,
  },
  inputCard: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  inputCardFocused: {
    borderWidth: 1.5,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  inputCardError: {
    borderColor: '#C62828',
  },
  inputIcon: {
    width: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 13,
  },
  errorText: {
    color: '#C62828',
    fontFamily: 'Manrope',
    fontSize: 10,
    marginTop: 1,
  },

  /* city + state row */
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  rowField: {
    flex: 1,
  },

  /* footer */
  footer: {
    marginTop: 10,
    marginHorizontal: -20,
    backgroundColor: '#FAFAFA',
  },
});

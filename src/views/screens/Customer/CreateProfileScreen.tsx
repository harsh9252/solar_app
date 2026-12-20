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
import { Briefcase, Mail, MapPin, Phone, UserRound } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import LocationPickerModal from '../../components/common/LocationPickerModal';
import { useLanguage } from '../../../i18n/LanguageContext';
import {
  GSTIN_REGEX,
  setProfileType as apiSetProfileType,
  updateProfile as apiUpdateProfile,
} from '../../../api/customer';
import { fieldErrors, isApiError } from '../../../api/errors';

type ProfileType = 'individual' | 'company';

type ProfileDetails =
  | {
      profileType: 'individual';
      fullName: string;
      email: string;
      phone: string;
    }
  | {
      profileType: 'company';
      gstNumber: string;
      businessName: string;
      businessEmail: string;
      phone: string;
      businessAddress: string;
      city: string;
      state: string;
      pincode: string;
    };

type CreateProfileScreenProps = {
  phoneNumber?: string;
  onContinue?: (profile: ProfileDetails) => void;
};

type FieldErrors = Partial<Record<string, string>>;

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isValidFullName(value: string) {
  // Only letters (including Indian scripts), spaces, dots, hyphens — no digits or special chars
  return /^[\p{L}\s.\-']+$/u.test(value.trim());
}

function isValidGst(value: string) {
  // Indian GST format: 2 digits + 10 char PAN + 1 digit + Z + 1 alphanumeric
  return GSTIN_REGEX.test(value.trim().toUpperCase());
}

function isLettersOnly(value: string) {
  return /^[\p{L}\s.\-]+$/u.test(value.trim());
}

type ProfileInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon?: React.ReactNode;
  prefix?: React.ReactNode;
  keyboardType?: 'email-address' | 'number-pad';
  autoCapitalize?: 'characters' | 'none' | 'words';
  error?: string;
  maxLength?: number;
  labelBlack?: boolean;
};

function ProfileInput({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  prefix,
  keyboardType,
  autoCapitalize,
  error,
  maxLength,
  labelBlack,
}: ProfileInputProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  return (
    <View style={styles.field}>
      <Text style={[styles.label, labelBlack && styles.labelBlack]}>{label}</Text>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={[
          styles.inputCard,
          focused && styles.inputCardFocused,
          !!error && styles.inputCardError,
        ]}
      >
        {icon}
        {prefix}
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          autoCapitalize={autoCapitalize}
          autoComplete="off"
          importantForAutofill="no"
          keyboardType={keyboardType}
          maxLength={maxLength}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor="#787A76"
          style={styles.input}
          underlineColorAndroid="transparent"
          value={value}
        />
      </Pressable>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default function CreateProfileScreen({
  phoneNumber,
  onContinue,
}: CreateProfileScreenProps) {
  const { t } = useLanguage();
  const [phone, setPhone] = useState(() =>
    (phoneNumber ?? '').replace(/^\+?91[-\s]?/, '').replace(/\D/g, '').slice(0, 10),
  );
  const [profileType, setProfileType] = useState<ProfileType>('individual');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [locationPickerMode, setLocationPickerMode] = useState<
    'state' | 'city' | null
  >(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (phoneNumber && !phone) {
      setPhone(
        phoneNumber.replace(/^\+?91[-\s]?/, '').replace(/\D/g, '').slice(0, 10),
      );
    }
  }, [phoneNumber, phone]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', event => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const validateIndividual = (): FieldErrors => {
    const e: FieldErrors = {};
    // Full Name — required, letters only, min 2 chars
    if (!fullName.trim()) {
      e.fullName = t('errorEnterName');
    } else if (fullName.trim().length < 2) {
      e.fullName = t('errorEnterName');
    } else if (!isValidFullName(fullName)) {
      e.fullName = t('errorInvalidName');
    }
    // Email — required + must be valid format
    if (!email.trim()) {
      e.email = t('errorEnterEmail');
    } else if (!isValidEmail(email)) {
      e.email = t('errorInvalidEmail');
    }
    return e;
  };

  const validateCompany = (): FieldErrors => {
    const e: FieldErrors = {};
    // GST Number
    if (!gstNumber.trim()) {
      e.gstNumber = t('errorEnterGst');
    } else if (!isValidGst(gstNumber)) {
      e.gstNumber = t('errorInvalidGst');
    }
    // Company Name
    if (!businessName.trim()) {
      e.businessName = t('errorEnterCompanyName');
    } else if (businessName.trim().length < 3) {
      e.businessName = t('errorInvalidCompanyName');
    }
    // Business Email
    if (!businessEmail.trim()) {
      e.businessEmail = t('errorEnterBusinessEmail');
    } else if (!isValidEmail(businessEmail)) {
      e.businessEmail = t('errorInvalidBusinessEmail');
    }
    // Business Address
    if (!businessAddress.trim()) {
      e.businessAddress = t('errorEnterAddress');
    } else if (businessAddress.trim().length < 10) {
      e.businessAddress = t('errorInvalidAddress');
    }
    // City
    if (!city.trim()) {
      e.city = t('errorEnterCity');
    } else if (!isLettersOnly(city)) {
      e.city = t('errorInvalidCity');
    }
    // State
    if (!state.trim()) {
      e.state = t('errorEnterState');
    } else if (!isLettersOnly(state)) {
      e.state = t('errorInvalidState');
    }
    // Pincode
    if (!pincode.trim()) {
      e.pincode = t('errorEnterPincode');
    } else if (!/^\d{6}$/.test(pincode.trim())) {
      e.pincode = t('errorInvalidPincode');
    }
    return e;
  };

  const handleContinue = async () => {
    if (submitting) return;
    const errs = profileType === 'individual' ? validateIndividual() : validateCompany();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setApiError(null);
    setSubmitting(true);

    const formattedPhone = phone.trim() ? `+91-${phone.trim()}` : '';
    try {
      await apiSetProfileType(profileType);

      if (profileType === 'individual') {
        await apiUpdateProfile({
          accountType: 'individual',
          fullName: fullName.trim(),
          email: email.trim(),
        });
        onContinue?.({
          profileType,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: formattedPhone,
        });
      } else {
        const normalizedGst = gstNumber.trim().toUpperCase();
        await apiUpdateProfile({
          accountType: 'company',
          gstNumber: normalizedGst,
          companyName: businessName.trim(),
          businessEmail: businessEmail.trim(),
          address: businessAddress.trim(),
          businessAddress: businessAddress.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
        });
        onContinue?.({
          profileType,
          gstNumber: normalizedGst,
          businessName: businessName.trim(),
          businessEmail: businessEmail.trim(),
          phone: formattedPhone,
          businessAddress: businessAddress.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
        });
      }
    } catch (err) {
      const mapped = fieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        const nextErrors: FieldErrors = { ...mapped };
        if ((mapped.address || mapped.business_address) && !nextErrors.businessAddress) {
          nextErrors.businessAddress = mapped.address ?? mapped.business_address;
        }
        if ((mapped.companyName || mapped.company_name || mapped.business_name) && !nextErrors.businessName) {
          nextErrors.businessName =
            mapped.companyName ?? mapped.company_name ?? mapped.business_name;
        }
        if ((mapped.name || mapped.full_name) && !nextErrors.fullName) {
          nextErrors.fullName = mapped.name ?? mapped.full_name;
        }
        if (mapped.gst_number && !nextErrors.gstNumber) {
          nextErrors.gstNumber = mapped.gst_number;
        }
        if (mapped.business_email && !nextErrors.businessEmail) {
          nextErrors.businessEmail = mapped.business_email;
        }
        setErrors(nextErrors);
      }
      if (isApiError(err)) {
        if (err.status === 429) {
          setApiError('Too many attempts, try later');
        } else if (err.status === 0 || err.code === 'NETWORK_ERROR') {
          setApiError('No internet connection. Please try again.');
        } else if (Object.keys(mapped).length === 0) {
          setApiError(err.message);
        }
      } else {
        setApiError('Could not save your profile. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            androidKeyboardHeight > 0 && { paddingBottom: 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
        <View style={styles.form}>
          <View style={styles.intro}>
            <Text style={styles.heading}>{t('createProfile')}</Text>
            <Text style={styles.subtitle}>
              {t('createProfileSubtitle')}
            </Text>
          </View>

          <View style={styles.profileTypeSelector}>
            <Pressable
              accessibilityLabel={`${t('individual')} profile`}
              accessibilityRole="radio"
              accessibilityState={{ selected: profileType === 'individual' }}
              onPress={() => { setProfileType('individual'); setErrors({}); setApiError(null); }}
              style={({ pressed }) => [
                styles.profileTypeButton,
                profileType === 'individual' && styles.profileTypeButtonSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.profileTypeText,
                  profileType === 'individual' && styles.profileTypeTextSelected,
                ]}
              >
                {t('individual')}
              </Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`${t('company')} profile`}
              accessibilityRole="radio"
              accessibilityState={{ selected: profileType === 'company' }}
              onPress={() => { setProfileType('company'); setErrors({}); setApiError(null); }}
              style={({ pressed }) => [
                styles.profileTypeButton,
                profileType === 'company' && styles.profileTypeButtonSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.profileTypeText,
                  profileType === 'company' && styles.profileTypeTextSelected,
                ]}
              >
                {t('company')}
              </Text>
            </Pressable>
          </View>

          <View style={styles.fields}>
            {profileType === 'company' ? (
              <>
                <ProfileInput
                  label={t('gstNumber')}
                  value={gstNumber}
                  onChangeText={(v) => { setGstNumber(v); clearError('gstNumber'); }}
                  placeholder={t('gstPlaceholder')}
                  autoCapitalize="characters"
                  icon={<Briefcase color="#007E3E" size={18} strokeWidth={2} />}
                  error={errors.gstNumber}
                  labelBlack
                />
                <ProfileInput
                  label={t('companyName')}
                  value={businessName}
                  onChangeText={(v) => { setBusinessName(v); clearError('businessName'); }}
                  placeholder={t('companyNamePlaceholder')}
                  autoCapitalize="words"
                  icon={<Briefcase color="#007E3E" size={18} strokeWidth={2} />}
                  error={errors.businessName}
                  labelBlack
                />
                <ProfileInput
                  label={t('businessEmail')}
                  value={businessEmail}
                  onChangeText={(v) => { setBusinessEmail(v); clearError('businessEmail'); }}
                  placeholder={t('businessEmailPlaceholder')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon={<Mail color="#007E3E" size={18} strokeWidth={2} />}
                  error={errors.businessEmail}
                  labelBlack
                />
                <ProfileInput
                  label={t('phoneVerified')}
                  value={phone}
                  onChangeText={(v) => {
                    const digits = v.replace(/^\+?91[-\s]?/, '').replace(/\D/g, '').slice(0, 10);
                    setPhone(digits);
                    clearError('phone');
                  }}
                  placeholder="Enter phone number"
                  keyboardType="number-pad"
                  maxLength={10}
                  icon={<Phone color="#007E3E" size={18} strokeWidth={2} />}
                  prefix={phone.length > 0 ? <Text style={styles.countryCode}>+91-</Text> : null}
                  error={errors.phone}
                  labelBlack
                />
                <ProfileInput
                  label={t('businessAddress')}
                  value={businessAddress}
                  onChangeText={(v) => { setBusinessAddress(v); clearError('businessAddress'); }}
                  placeholder={t('businessAddressPlaceholder')}
                  autoCapitalize="words"
                  icon={<MapPin color="#007E3E" size={18} strokeWidth={2} />}
                  error={errors.businessAddress}
                  labelBlack
                />
                <View style={styles.locationRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('city')}
                    onPress={() => setLocationPickerMode('city')}
                    style={styles.locationField}
                  >
                    <View pointerEvents="none">
                      <ProfileInput
                        label={t('city')}
                        value={city}
                        onChangeText={(v) => { setCity(v); clearError('city'); }}
                        placeholder={t('cityPlaceholder')}
                        autoCapitalize="words"
                        error={errors.city}
                        labelBlack
                      />
                    </View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('state')}
                    onPress={() => setLocationPickerMode('state')}
                    style={styles.locationField}
                  >
                    <View pointerEvents="none">
                      <ProfileInput
                        label={t('state')}
                        value={state}
                        onChangeText={(v) => { setState(v); clearError('state'); }}
                        placeholder={t('statePlaceholder')}
                        autoCapitalize="words"
                        error={errors.state}
                        labelBlack
                      />
                    </View>
                  </Pressable>
                </View>
                <ProfileInput
                  label={t('pincode')}
                  value={pincode}
                  onChangeText={(v) => {
                    const digits = v.replace(/\D/g, '').slice(0, 6);
                    setPincode(digits);
                    clearError('pincode');
                  }}
                  placeholder={t('pincodePlaceholder')}
                  keyboardType="number-pad"
                  maxLength={6}
                  error={errors.pincode}
                  labelBlack
                />
              </>
            ) : (
              <>
                <ProfileInput
                  label={t('fullName')}
                  value={fullName}
                  onChangeText={(v) => { setFullName(v); clearError('fullName'); }}
                  placeholder={t('fullNamePlaceholder')}
                  autoCapitalize="words"
                  icon={<UserRound color="#007E3E" size={18} strokeWidth={2} />}
                  error={errors.fullName}
                  labelBlack
                />
                <ProfileInput
                  label={t('emailAddress')}
                  value={email}
                  onChangeText={(v) => { setEmail(v); clearError('email'); }}
                  placeholder={t('emailPlaceholder')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon={<Mail color="#007E3E" size={18} strokeWidth={2} />}
                  error={errors.email}
                  labelBlack
                />
                <ProfileInput
                  label={t('phoneVerified')}
                  value={phone}
                  onChangeText={(v) => {
                    const digits = v.replace(/^\+?91[-\s]?/, '').replace(/\D/g, '').slice(0, 10);
                    setPhone(digits);
                    clearError('phone');
                  }}
                  placeholder="Enter phone number"
                  keyboardType="number-pad"
                  maxLength={10}
                  icon={<Phone color="#007E3E" size={18} strokeWidth={2} />}
                  prefix={phone.length > 0 ? <Text style={styles.countryCode}>+91-</Text> : null}
                  error={errors.phone}
                  labelBlack
                />
              </>
            )}
          </View>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        {apiError ? (
          <Text style={[styles.errorText, { textAlign: 'center', marginBottom: 8 }]}>
            {apiError}
          </Text>
        ) : null}
        <AppButton
          height={48}
          title={t('continue')}
          onPress={handleContinue}
          loading={submitting}
          disabled={submitting}
        />
      </View>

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardWrap: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },
  form: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
  },
  intro: {
    gap: 6,
  },
  heading: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }), // weight is baked into the font file; no fontWeight
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subtitle: {
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-Regular',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    includeFontPadding: false,
  },
  profileTypeSelector: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 18,
  },
  profileTypeButton: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
  },
  profileTypeButtonSelected: {
    borderColor: '#007E3E',
    backgroundColor: '#007E3E',
    elevation: 4,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  profileTypeText: {
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0,
    textTransform: 'capitalize',
    includeFontPadding: false,
  },
  profileTypeTextSelected: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0,
    textTransform: 'capitalize',
    includeFontPadding: false,
  },
  fields: {
    gap: 10,
    marginTop: 12,
  },
  field: {
    gap: 5,
  },
  label: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-SemiBold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  labelBlack: {
    color: '#000000',
  },
  verifiedLabel: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-SemiBold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  inputCard: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
  },
  inputCardFocused: {
    borderColor: '#007E3E',
    borderWidth: 1.5,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 3,
  },
  inputCardError: {
    borderColor: '#E53935',
    borderWidth: 1.5,
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 2,
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    backgroundColor: '#FFFFFF',
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Medium',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0,
  },
  countryCode: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Medium',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '500',
    includeFontPadding: false,
    marginRight: 2,
  },
  errorText: {
    color: '#C62828',
    fontSize: 11,
    fontFamily: 'Manrope',
    marginTop: 2,
  },
  verifiedCard: {
    backgroundColor: '#FFFFFFB8',
    borderColor: '#EEEEEE',
  },
  verifiedPhone: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Medium',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  verifiedPhoneEmpty: {
    color: '#787A76',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 10,
  },
  locationField: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FAFAFA',
  },
});

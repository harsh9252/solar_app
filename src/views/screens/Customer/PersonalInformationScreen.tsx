import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import {
  ArrowLeft,
  Camera,
  Mail,
  Phone,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthImage from '../../components/common/AuthImage';
import {
  confirmPhoneChange,
  CustomerAccountType,
  getProfile,
  requestEmailChange,
  requestPhoneChange,
  updateProfile,
  uploadAvatar,
} from '../../../api/customer';
import { fieldErrors, isApiError } from '../../../api/errors';
import { pickImage } from '../../../api/upload';
import { useAuth } from '../../../controllers/AuthContext';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#6B7280';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_EXTRABOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export type PersonalInformationScreenProps = {
  initialName?: string;
  initialEmail?: string;
  initialPhone?: string;
  initialAvatarUrl?: string;
  onBack?: () => void;
  onAvatarChange?: (avatarUrl: string) => void;
  onSave?: (data: {
    name: string;
    email: string;
    phone: string;
    avatarUrl: string;
  }) => void;
};

export default function PersonalInformationScreen({
  initialName = '',
  initialEmail = '',
  initialPhone = '',
  initialAvatarUrl = '',
  onBack,
  onAvatarChange,
  onSave,
}: PersonalInformationScreenProps) {
  const insets = useSafeAreaInsets();
  const { otpLength, user } = useAuth();
  const userFallbackRef = useRef(user);
  userFallbackRef.current = user;
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const nameInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const phoneInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const [accountType, setAccountType] = useState<CustomerAccountType | undefined>(
    undefined,
  );
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [loadedBaseline, setLoadedBaseline] = useState({
    name: initialName,
    email: initialEmail,
    phone: initialPhone,
  });
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focusedField, setFocusedField] = useState<
    'name' | 'email' | 'phone' | null
  >(null);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [phoneOtpModalVisible, setPhoneOtpModalVisible] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpError, setPhoneOtpError] = useState('');
  const [confirmingOtp, setConfirmingOtp] = useState(false);

  const loadProfile = useCallback(async (forceRefresh = false) => {
    setLoadingProfile(true);
    setApiError(null);
    try {
      const profile = await getProfile({ forceRefresh });
      const fallbackUser = userFallbackRef.current;
      const resolvedName =
        profile.fullName ??
        profile.companyName ??
        profile.name ??
        initialName ??
        fallbackUser?.name ??
        '';
      const resolvedEmail =
        profile.email ??
        profile.businessEmail ??
        initialEmail ??
        fallbackUser?.email ??
        '';
      const resolvedPhone =
        profile.phone ?? initialPhone ?? fallbackUser?.phone ?? '';
      const resolvedAvatar =
        profile.avatarUrl ?? initialAvatarUrl ?? fallbackUser?.avatarUrl ?? '';
      setAccountType(profile.accountType ?? profile.profileType ?? undefined);
      setName(resolvedName);
      setEmail(resolvedEmail);
      setPhone(resolvedPhone);
      setAvatarUrl(resolvedAvatar);
      setLoadedBaseline({
        name: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      });
    } catch (err) {
      if (isApiError(err)) {
        setApiError(
          err.status === 429
            ? 'Too many attempts, try later'
            : err.message,
        );
      }
    } finally {
      setLoadingProfile(false);
    }
  }, [initialAvatarUrl, initialEmail, initialName, initialPhone]);

  useEffect(() => {
    loadProfile(false);
  }, [loadProfile]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
      if (focusedField === 'email' || focusedField === 'phone') {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 60);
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

  const handleChangeAvatar = async () => {
    if (uploadingAvatar) return;
    setAvatarError('');
    try {
      const picked = await pickImage({
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (!picked || picked.length === 0 || !picked[0].uri) {
        return;
      }
      setUploadingAvatar(true);
      const res = await uploadAvatar(picked[0]);
      const nextUrl = res?.avatarUrl ?? res?.profile?.avatarUrl ?? picked[0].uri;
      setAvatarUrl(nextUrl);
      onAvatarChange?.(nextUrl);
    } catch (error) {
      if (isApiError(error)) {
        setAvatarError(
          error.status === 429
            ? 'Too many attempts, try later'
            : error.message,
        );
      } else if (error instanceof Error && error.message) {
        setAvatarError(error.message);
      } else {
        setAvatarError('Could not upload avatar. Please try again.');
      }
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    let valid = true;

    if (!name.trim()) {
      setNameError('Please enter your full name');
      valid = false;
    } else {
      setNameError('');
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address');
      valid = false;
    } else {
      setEmailError('');
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setPhoneError('Please enter a valid phone number');
      valid = false;
    } else {
      setPhoneError('');
    }

    if (!valid) {
      return;
    }

    setSaving(true);
    setApiError(null);
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const nameChanged = trimmedName !== loadedBaseline.name;
    const emailChanged = trimmedEmail !== loadedBaseline.email;
    const phoneChanged = trimmedPhone !== loadedBaseline.phone;

    try {
      if (nameChanged || (!emailChanged && !phoneChanged)) {
        await updateProfile(
          accountType === 'company'
            ? { companyName: trimmedName }
            : { fullName: trimmedName },
        );
        setLoadedBaseline((prev) => ({ ...prev, name: trimmedName }));
      }
      if (emailChanged && trimmedEmail) {
        await requestEmailChange(trimmedEmail);
        setLoadedBaseline((prev) => ({ ...prev, email: trimmedEmail }));
      }
      if (phoneChanged) {
        await requestPhoneChange(trimmedPhone);
        setPhoneOtp('');
        setPhoneOtpError('');
        setPhoneOtpModalVisible(true);
        return;
      }

      setLoadedBaseline({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
      });
      onSave?.({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        avatarUrl,
      });
      onBack?.();
    } catch (err) {
      const mapped = fieldErrors(err);
      if (mapped.fullName || mapped.full_name || mapped.companyName || mapped.company_name || mapped.name) {
        setNameError(
          mapped.fullName ??
            mapped.full_name ??
            mapped.companyName ??
            mapped.company_name ??
            mapped.name,
        );
      }
      if (mapped.email || mapped.businessEmail || mapped.business_email) {
        setEmailError(
          mapped.email ?? mapped.businessEmail ?? mapped.business_email,
        );
      }
      if (mapped.phone || mapped.phoneNumber || mapped.phone_number) {
        setPhoneError(
          mapped.phone ?? mapped.phoneNumber ?? mapped.phone_number,
        );
      }
      if (isApiError(err)) {
        if (err.status === 429) {
          setApiError('Too many attempts, try later');
        } else if (Object.keys(mapped).length === 0) {
          setApiError(err.message);
        }
      } else {
        setApiError('Could not save changes. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmPhoneOtp = async () => {
    if (confirmingOtp) return;
    if (phoneOtp.trim().length < otpLength) {
      setPhoneOtpError(`Please enter the ${otpLength}-digit OTP`);
      return;
    }
    setConfirmingOtp(true);
    setPhoneOtpError('');
    try {
      const updated = await confirmPhoneChange(phoneOtp.trim(), phone.trim());
      const freshProfile = await getProfile({ forceRefresh: true }).catch(
        () => updated,
      );
      const finalName =
        freshProfile?.fullName ?? freshProfile?.name ?? name.trim();
      const finalEmail = freshProfile?.email ?? email.trim();
      const finalPhone = freshProfile?.phone ?? phone.trim();
      const finalAvatar = freshProfile?.avatarUrl ?? avatarUrl;

      setLoadedBaseline({
        name: finalName,
        email: finalEmail,
        phone: finalPhone,
      });
      setPhoneOtpModalVisible(false);
      onSave?.({
        name: finalName,
        email: finalEmail,
        phone: finalPhone,
        avatarUrl: finalAvatar,
      });
      onBack?.();
    } catch (err) {
      if (isApiError(err)) {
        setPhoneOtpError(
          err.status === 429
            ? 'Too many attempts, try later'
            : err.message || 'Invalid OTP',
        );
      } else {
        setPhoneOtpError('Failed to verify OTP. Please try again.');
      }
    } finally {
      setConfirmingOtp(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 125, background: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back button box: width: 34, height: 34, radius: 34, background: #FFFFFF14 */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButtonBox,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          {/* Title: Personal Information */}
          <Text style={styles.headerTitle}>Personal Information</Text>
        </View>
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
            { paddingBottom: 24 + androidKeyboardHeight },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ==================================================================
              2. AVATAR WITH CAMERA BADGE
             ================================================================== */}
          <View style={styles.avatarSection}>
            <Pressable
              accessibilityLabel="Change profile picture"
              accessibilityRole="button"
              disabled={uploadingAvatar}
              onPress={handleChangeAvatar}
              style={styles.avatarWrap}
            >
              <AuthImage
                source={avatarUrl ? { uri: avatarUrl } : undefined}
                style={styles.avatarImage}
              />
              {/* Camera Badge */}
              <Pressable
                accessibilityLabel="Change profile picture"
                accessibilityRole="button"
                disabled={uploadingAvatar}
                onPress={handleChangeAvatar}
                style={({ pressed }) => [
                  styles.cameraBadge,
                  pressed && styles.pressed,
                ]}
              >
                {uploadingAvatar ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <Camera size={17} color={INK_DARK} strokeWidth={2} />
                )}
              </Pressable>
            </Pressable>
            {avatarError ? (
              <Text style={[styles.errorText, { marginTop: 8, textAlign: 'center' }]}>
                {avatarError}
              </Text>
            ) : null}
            {loadingProfile ? (
              <ActivityIndicator size="small" color={GREEN} style={{ marginTop: 8 }} />
            ) : null}
          </View>

          {/* ==================================================================
              3. FORM FIELDS
             ================================================================== */}
          <View style={styles.formContainer}>
            {/* Field 1: Full Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <Pressable
                onPress={() => nameInputRef.current?.focus()}
                style={[
                  styles.inputBox,
                  focusedField === 'name' && styles.inputBoxFocused,
                  Boolean(nameError) && styles.inputBoxError,
                ]}
              >
                <User size={20} color={GREEN} strokeWidth={2} />
                <TextInput
                  ref={nameInputRef}
                  style={styles.textInput}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (nameError) setNameError('');
                  }}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField((prev) => (prev === 'name' ? null : prev))}
                  placeholder="Enter full name"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="words"
                />
              </Pressable>
              {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
            </View>

            {/* Field 2: Email Address (optional) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email Address (optional)</Text>
              <Pressable
                onPress={() => emailInputRef.current?.focus()}
                style={[
                  styles.inputBox,
                  focusedField === 'email' && styles.inputBoxFocused,
                  Boolean(emailError) && styles.inputBoxError,
                ]}
              >
                <Mail size={20} color={GREEN} strokeWidth={2} />
                <TextInput
                  ref={emailInputRef}
                  style={styles.textInput}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (emailError) setEmailError('');
                  }}
                  onFocus={() => {
                    setFocusedField('email');
                    setTimeout(() => {
                      scrollViewRef.current?.scrollToEnd({ animated: true });
                    }, 120);
                  }}
                  onBlur={() => setFocusedField((prev) => (prev === 'email' ? null : prev))}
                  placeholder="Enter email address"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </Pressable>
              {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
            </View>

            {/* Field 3: Phone Number (Verified) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabelMuted}>Phone Number (Verified)</Text>
              <Pressable
                onPress={() => phoneInputRef.current?.focus()}
                style={[
                  styles.inputBox,
                  styles.inputBoxVerified,
                  focusedField === 'phone' && styles.inputBoxFocused,
                  Boolean(phoneError) && styles.inputBoxError,
                ]}
              >
                <Phone size={20} color={GREEN} strokeWidth={2} />
                <TextInput
                  ref={phoneInputRef}
                  style={[styles.textInput, styles.textInputVerified]}
                  value={phone}
                  onChangeText={(text) => {
                    setPhone(text);
                    if (phoneError) setPhoneError('');
                  }}
                  onFocus={() => {
                    setFocusedField('phone');
                    setTimeout(() => {
                      scrollViewRef.current?.scrollToEnd({ animated: true });
                    }, 120);
                  }}
                  onBlur={() => setFocusedField((prev) => (prev === 'phone' ? null : prev))}
                  placeholder="Enter phone number"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                />
              </Pressable>
              {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
            </View>
          </View>
        </ScrollView>

        {/* ==================================================================
            4. BOTTOM BUTTON (Save Changes)
           ================================================================== */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
        >
          {apiError ? (
            <View style={styles.apiErrorRow}>
              <Text style={styles.errorText}>{apiError}</Text>
              <Pressable onPress={() => loadProfile(true)}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : null}
          <Pressable
            accessibilityLabel="Save Changes"
            accessibilityRole="button"
            accessibilityState={{ disabled: saving || uploadingAvatar, busy: saving }}
            disabled={saving || uploadingAvatar}
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              (saving || uploadingAvatar) && { opacity: 0.7 },
              pressed && !saving && styles.pressed,
            ]}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={phoneOtpModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhoneOtpModalVisible(false)}
      >
        <View style={styles.otpOverlay}>
          <View style={styles.otpCard}>
            <Text style={styles.otpTitle}>Verify New Phone</Text>
            <Text style={styles.otpSubtitle}>
              Enter the {otpLength}-digit OTP sent to {phone.trim()}
            </Text>
            <TextInput
              style={styles.otpInput}
              value={phoneOtp}
              onChangeText={(v) => {
                setPhoneOtp(v.replace(/\D/g, '').slice(0, otpLength));
                if (phoneOtpError) setPhoneOtpError('');
              }}
              keyboardType="number-pad"
              maxLength={otpLength}
              placeholder={`Enter ${otpLength}-digit OTP`}
              placeholderTextColor="#9CA3AF"
            />
            {phoneOtpError ? (
              <Text style={styles.errorText}>{phoneOtpError}</Text>
            ) : null}
            <View style={styles.otpActions}>
              <Pressable
                onPress={() => setPhoneOtpModalVisible(false)}
                disabled={confirmingOtp}
                style={styles.otpCancelBtn}
              >
                <Text style={styles.otpCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Verify"
                accessibilityState={{ disabled: confirmingOtp, busy: confirmingOtp }}
                onPress={handleConfirmPhoneOtp}
                disabled={confirmingOtp}
                style={[styles.otpConfirmBtn, confirmingOtp && { opacity: 0.7 }]}
              >
                {confirmingOtp ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.otpConfirmText}>Verify</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },

  /* ==================================================================
      1. HEADER BLOCK (width: 390, height: 125, background: #111111)
     ================================================================== */
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
    opacity: 1,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* ==================================================================
      2. AVATAR SECTION
     ================================================================== */
  avatarSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 22,
  },
  avatarWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    position: 'relative',
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E5E5E5',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },

  /* ==================================================================
      3. FORM FIELDS
     ================================================================== */
  formContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    color: '#000000',
  },
  fieldLabelMuted: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    color: MUTED_GRAY,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    gap: 12,
  },
  inputBoxVerified: {
    backgroundColor: '#FAFAFA',
  },
  inputBoxFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  inputBoxError: {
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
  textInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: INK_DARK,
    padding: 0,
  },
  textInputVerified: {
    color: '#6B7280',
  },

  /* ==================================================================
      4. BOTTOM BUTTON
     ================================================================== */
  bottomBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  saveButton: {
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
  saveButtonText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  apiErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 12,
  },
  retryText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: GREEN,
  },
  otpOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  otpCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  otpTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    color: INK_DARK,
  },
  otpSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED_GRAY,
  },
  otpInput: {
    height: 48,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: INK_DARK,
  },
  otpActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  otpCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  otpCancelText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: INK_DARK,
  },
  otpConfirmBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: GREEN,
    minWidth: 84,
    alignItems: 'center',
  },
  otpConfirmText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
});

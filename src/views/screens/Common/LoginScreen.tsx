import React, { useRef, useState } from 'react';

import {
  Image,
  Keyboard,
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { SolarPanel, ArrowRight } from 'lucide-react-native';
import AppButton from '../../components/common/AppButton';
import TermsAndConditionsScreen from '../Customer/TermsAndConditionsScreen';
import { useLanguage } from '../../../i18n/LanguageContext';
import { Colors } from '../../../theme/colors';

const GREEN = Colors.primary;

/**
 * IMPORTANT: these strings must match the font FILE names (Android) /
 * PostScript names (iOS) exactly, e.g. BricolageGrotesque-Bold.ttf.
 * Use STATIC .ttf files (not the variable font) and rebuild the native app
 * after adding them. If you use Expo + @expo-google-fonts, replace these with
 * the keys you pass to useFonts, e.g. 'BricolageGrotesque_700Bold',
 * 'Manrope_400Regular', 'Manrope_500Medium', 'Manrope_600SemiBold',
 * 'Manrope_700Bold'.
 */
const FONTS = {
  headingBold: Platform.select({
    android: 'BricolageGrotesque-Bold',
    ios: 'Bricolage Grotesque',
    default: 'Bricolage Grotesque',
  }) as string,
  bodyRegular: Platform.select({
    android: 'Manrope-Regular',
    ios: 'Manrope',
    default: 'Manrope',
  }) as string,
  bodyMedium: Platform.select({
    android: 'Manrope-Medium',
    ios: 'Manrope',
    default: 'Manrope',
  }) as string,
  bodySemiBold: Platform.select({
    android: 'Manrope-SemiBold',
    ios: 'Manrope',
    default: 'Manrope',
  }) as string,
  bodyBold: Platform.select({
    android: 'Manrope-Bold',
    ios: 'Manrope',
    default: 'Manrope',
  }) as string,
};

function SolarHeaderIcon() {
  return (
    <View style={styles.headerIcon} accessibilityElementsHidden>
      <SolarPanel size={26} color="#FFFFFF" strokeWidth={2.2} />
    </View>
  );
}

type LoginScreenProps = {
  mobileNumber: string;
  onMobileNumberChange: (number: string) => void;
  onContinue: (number: string) => void;
  loading?: boolean;
  error?: string | null;
  onClearError?: () => void;
};

export default function LoginScreen({
  mobileNumber,
  onMobileNumberChange,
  onContinue,
  loading = false,
  error = null,
  onClearError,
}: LoginScreenProps) {
  const { t } = useLanguage();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [phoneError, setPhoneError] = useState<'empty' | 'invalid' | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [legalPage, setLegalPage] = useState<{
    slug: 'terms' | 'privacy';
    title: string;
  } | null>(null);
  const isComplete = /^[6-9]\d{9}$/.test(mobileNumber);
  const isGreen = (isFocused || isComplete) && phoneError === null && !error;
  const isRed = phoneError !== null || Boolean(error);

  const handleContinue = () => {
    if (loading) return;
    const trimmedNumber = mobileNumber.trim();
    if (!trimmedNumber) {
      setPhoneError('empty');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(trimmedNumber)) {
      setPhoneError('invalid');
      return;
    }

    setPhoneError(null);
    onClearError?.();
    Keyboard.dismiss();
    onContinue(trimmedNumber);
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
        <View style={styles.header}>
          <SolarHeaderIcon />
          <Text style={styles.headerTitle}>{t('joinTheFuture')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('securelyBidding')}
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          <View style={styles.formIntro}>
            <Text style={styles.title}>
              {t('loginAndSignUp').includes('&') ? (
                <>
                  {t('loginAndSignUp').split('&')[0]}
                  <Text style={styles.titleAmpersand}>&</Text>
                  {t('loginAndSignUp').split('&').slice(1).join('&')}
                </>
              ) : (
                t('loginAndSignUp')
              )}
            </Text>
            <Text style={styles.subtitle}>
              {t('loginSubtitle')}
            </Text>
          </View>

          <View style={styles.loginOptions}>
            <Text style={styles.phoneLabel}>{t('phoneNumber')}</Text>
            <Pressable
              onPress={() => inputRef.current?.focus()}
              style={[
                styles.inputContainer,
                isGreen && styles.inputContainerFocused,
                isRed && styles.inputContainerError,
              ]}
            >
              <Image
                accessible={false}
                resizeMode="contain"
                source={require('../../assets/login/phone-icon.png')}
                style={styles.phoneIcon}
              />
              {mobileNumber.length > 0 && (
                <Text style={styles.countryCode}>+91-</Text>
              )}
              <TextInput
                ref={inputRef}
                accessibilityLabel={t('mobileNumberPlaceholder')}
                autoComplete="off"
                importantForAutofill="no"
                keyboardType="phone-pad"
                maxLength={10}
                onChangeText={(number: string) => {
                  // Allow only digits, max 10 (strips any pasted +91)
                  const digitsOnly = number.replace(/^\+?91[-\s]?/, '').replace(/\D/g, '').slice(0, 10);
                  onMobileNumberChange(digitsOnly);
                  if (phoneError !== null) {
                    setPhoneError(null);
                  }
                  if (error) {
                    onClearError?.();
                  }
                }}
                onSubmitEditing={Keyboard.dismiss}
                onFocus={() => {
                  setIsFocused(true);
                  setPhoneError(null);
                  onClearError?.();
                }}
                onBlur={() => setIsFocused(false)}
                placeholder="+91-7458347582"
                placeholderTextColor="#787A76"
                returnKeyType="done"
                style={styles.input}
                underlineColorAndroid="transparent"
                value={mobileNumber}
              />
            </Pressable>
            {phoneError === 'empty' && (
              <Text style={styles.inputError}>{t('enterMobileError')}</Text>
            )}
            {phoneError === 'invalid' && (
              <Text style={styles.inputError}>{t('invalidPhoneError')}</Text>
            )}
            {phoneError === null && Boolean(error) && (
              <Text style={styles.inputError}>{error}</Text>
            )}

            <View style={styles.socialSection}>
              <View style={styles.separator}>
                <View style={styles.separatorLine} />
                <Text style={styles.separatorText}>{t('orSignInWith')}</Text>
                <View style={styles.separatorLine} />
              </View>

              <View style={styles.socialButtons}>
                <Pressable
                  accessibilityLabel={t('continueWithGoogle')}
                  accessibilityRole="button"
                  onPress={Keyboard.dismiss}
                  style={({ pressed }) => [
                    styles.socialButton,
                    pressed && styles.socialButtonPressed,
                  ]}
                >
                  <Image
                    accessible={false}
                    resizeMode="contain"
                    source={require('../../assets/login/google-mark.png')}
                    style={styles.googleLogo}
                  />
                </Pressable>
                <Pressable
                  accessibilityLabel={t('continueWithApple')}
                  accessibilityRole="button"
                  onPress={Keyboard.dismiss}
                  style={({ pressed }) => [
                    styles.socialButton,
                    pressed && styles.socialButtonPressed,
                  ]}
                >
                  <Image
                    accessible={false}
                    resizeMode="contain"
                    source={require('../../assets/login/apple-mark.png')}
                    style={styles.appleLogo}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.legalRow}>
          By continuing, you agree to our{' '}
          <Text
            accessibilityRole="link"
            style={styles.legalLink}
            onPress={() =>
              setLegalPage({ slug: 'terms', title: 'Terms & Conditions' })
            }
          >
            Terms & Conditions
          </Text>{' '}
          and{' '}
          <Text
            accessibilityRole="link"
            style={styles.legalLink}
            onPress={() =>
              setLegalPage({ slug: 'privacy', title: 'Privacy Policy' })
            }
          >
            Privacy Policy
          </Text>
          .
        </Text>
        <AppButton
          accessibilityLabel={t('continue')}
          height={48}
          loading={loading}
          title={t('continue')}
          onPress={handleContinue}
        />
      </View>

      <Modal
        visible={legalPage !== null}
        animationType="slide"
        onRequestClose={() => setLegalPage(null)}
      >
        {legalPage ? (
          <TermsAndConditionsScreen
            slug={legalPage.slug}
            title={legalPage.title}
            onBack={() => setLegalPage(null)}
          />
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerSafeArea: {
    backgroundColor: '#111111',
    borderBottomLeftRadius: 64,
    overflow: 'hidden',
  },
  header: {
    height: 210,
    paddingHorizontal: 32,
    paddingTop: 32,
    paddingBottom: 48,
    gap: 12,
    backgroundColor: '#111111',
    borderBottomLeftRadius: 64,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    width: 227,
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }), // weight is baked into the font file; no fontWeight
    fontSize: 32,
    lineHeight: 38, // a bit larger than fontSize so descenders are not clipped
    letterSpacing: 0,
    includeFontPadding: false,
  },
  titleAccent: {
    color: GREEN,
  },
  headerSubtitle: {
    width: '100%',
    maxWidth: 270,
    color: '#EFF6F2B2',
    fontFamily: Platform.select({
      android: 'Manrope-Regular',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: 0,
    includeFontPadding: false,
    marginTop: -8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  form: {
    width: '100%',
    maxWidth: 342,
    marginTop: 17,
  },
  formIntro: {
    width: '100%',
    gap: 8,
  },
  loginOptions: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'stretch',
    marginTop: 24,
  },
  title: {
    width: 342,
    maxWidth: '100%',
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  titleAmpersand: {
    color: '#007E3E',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
  },
  subtitle: {
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-Regular',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 25.6,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  phoneLabel: {
    marginBottom: 12,
    color: '#000000',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  inputContainer: {
    width: 342,
    maxWidth: '100%',
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    opacity: 1,
  },
  inputContainerActive: {
    borderColor: '#9E9E9E',
    borderWidth: 1.5,
  },
  inputContainerFocused: {
    borderColor: '#007E3E',
    borderWidth: 2,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  inputContainerError: {
    borderColor: '#E53935',
    borderWidth: 2,
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  phoneIcon: {
    width: 20,
    height: 20,
  },
  countryCode: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Regular',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '400',
    includeFontPadding: false,
    marginRight: 2,
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    backgroundColor: '#FFFFFF',
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Regular',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 0,
  },
  inputError: {
    marginTop: 5,
    color: '#C62828',
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
  },
  socialSection: {
    width: '100%',
    marginTop: 16,
    gap: 16,
  },
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  continueButton: {
    width: 342,
    maxWidth: '100%',
    height: 48,
    borderRadius: 200,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 12,
    paddingRight: 12,
    gap: 8,
    opacity: 1,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  separator: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  separatorLine: {
    height: 1,
    flex: 1,
    backgroundColor: '#E1E1E1',
  },
  separatorText: {
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-SemiBold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  socialButtons: {
    width: '100%',
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  socialButton: {
    width: 56,
    height: 56,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
  },
  socialButtonPressed: {
    opacity: 0.75,
  },
  googleLogo: {
    width: 22,
    height: 22,
  },
  appleLogo: {
    width: 20,
    height: 24,
  },
  legalRow: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 18,
    color: '#787A76',
    textAlign: 'center',
    marginBottom: 10,
  },
  legalLink: {
    color: GREEN,
    fontFamily: FONTS.bodySemiBold,
    textDecorationLine: 'underline',
  },
});


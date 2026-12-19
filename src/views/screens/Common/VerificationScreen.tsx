import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import AppButton from '../../components/common/AppButton';
import { useLanguage } from '../../../i18n/LanguageContext';

const GREEN = '#007E3E';
const DEFAULT_DIGIT_COUNT = 4;

type VerificationScreenProps = {
  phoneNumber?: string;
  onEditPhone?: () => void;
  onContinue?: (otp: string) => void;
  onResend?: () => Promise<number | void> | void;
  otpLength?: number;
  resendInSeconds?: number;
  loading?: boolean;
  resending?: boolean;
  error?: string | null;
  onClearError?: () => void;
};

export default function VerificationScreen({
  phoneNumber = '',
  onEditPhone,
  onContinue,
  onResend,
  otpLength = DEFAULT_DIGIT_COUNT,
  resendInSeconds = 30,
  loading = false,
  resending = false,
  error = null,
  onClearError,
}: VerificationScreenProps) {
  const { t } = useLanguage();
  const digitCount = otpLength > 0 ? otpLength : DEFAULT_DIGIT_COUNT;
  const [code, setCode] = useState<string[]>(() => Array(digitCount).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(resendInSeconds);
  const inputRefs = useRef<Array<React.ElementRef<typeof TextInput> | null>>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setCode((prev) => {
      if (prev.length === digitCount) return prev;
      return Array.from({ length: digitCount }, (_, i) => prev[i] ?? '');
    });
  }, [digitCount]);

  useEffect(() => {
    setSecondsLeft(resendInSeconds);
  }, [resendInSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft > 0]);

  const formattedPhone = phoneNumber
    ? `+91-${phoneNumber.replace(/^\+?91[-\s]?/, '')}`
    : '';

  const hasError = Boolean(localError || error);
  const errorMessage = localError || error;

  const handleCodeChange = (value: string, index: number) => {
    const digits = value.replace(/\D/g, '');
    let nextCode: string[];
    let nextIndex = index;

    // Pasted OTP (multiple digits when box was empty, or full OTP)
    if (digits.length > 1 && (!code[index] || digits.length >= digitCount)) {
      const clipped = digits.slice(0, digitCount);
      nextCode = Array.from(
        { length: digitCount },
        (_, digitIndex) => clipped[digitIndex] ?? '',
      );
      nextIndex = Math.min(clipped.length, digitCount - 1);
    } else {
      const singleDigit = digits.slice(-1);
      nextCode = [...code];
      nextCode[index] = singleDigit;
      if (singleDigit && index < digitCount - 1) {
        nextIndex = index + 1;
      }
    }

    setLocalError(null);
    onClearError?.();
    setCode(nextCode);
    setActiveIndex(nextIndex);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerify = () => {
    if (loading) return;
    Keyboard.dismiss();
    const entered = code.join('');
    if (entered.length < digitCount) {
      setLocalError('Invalid OTP');
      return;
    }
    setLocalError(null);
    onClearError?.();
    onContinue?.(entered);
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending || loading) return;
    setLocalError(null);
    onClearError?.();
    const nextSeconds = await onResend?.();
    setSecondsLeft(
      typeof nextSeconds === 'number' && nextSeconds > 0
        ? nextSeconds
        : resendInSeconds > 0
          ? resendInSeconds
          : 30,
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityLabel={t('backToLogin')}
          accessibilityRole="button"
          hitSlop={8}
          onPress={onEditPhone}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        <View style={styles.otpFocalArea}>
          <View style={styles.details}>
            <Text style={styles.heading}>{t('verifyYourNumber')}</Text>
            <View style={styles.phoneRow}>
              <Text style={styles.instruction} numberOfLines={1}>
                {t('enterOtpSentTo')}
              </Text>
              <Text style={styles.phoneNumber} numberOfLines={1}>
                {formattedPhone}
              </Text>
            </View>
          </View>

          <View style={styles.otpRow}>
            {Array.from({ length: digitCount }, (_, index) => (
              <Pressable
                key={index}
                onPress={() => {
                  setActiveIndex(index);
                  inputRefs.current[index]?.focus();
                }}
                style={[
                  styles.otpBox,
                  activeIndex === index && styles.otpBoxActive,
                  hasError && styles.otpBoxError,
                ]}
              >
                <TextInput
                  ref={(input) => {
                    inputRefs.current[index] = input;
                  }}
                  accessibilityLabel={`Verification code digit ${index + 1}`}
                  autoComplete="sms-otp"
                  textContentType="oneTimeCode"
                  style={styles.otpInput}
                  value={code[index] ?? ''}
                  onChangeText={(value) => handleCodeChange(value, index)}
                  onFocus={() => setActiveIndex(index)}
                  onKeyPress={({ nativeEvent }) => {
                    if (nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
                      const prevIndex = index - 1;
                      setActiveIndex(prevIndex);
                      inputRefs.current[prevIndex]?.focus();
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={digitCount}
                  returnKeyType={index === digitCount - 1 ? 'done' : 'next'}
                  onSubmitEditing={handleVerify}
                  textAlign="center"
                  underlineColorAndroid="transparent"
                  selectionColor={GREEN}
                />
              </Pressable>
            ))}
          </View>

          {hasError && (
            <Text style={styles.otpErrorText}>{errorMessage}</Text>
          )}

          <View style={styles.resendRow}>
            <Text style={styles.resendPrompt}>{t('didntReceiveCode')}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('resendOtp')}
              disabled={secondsLeft > 0 || resending || loading}
              onPress={handleResend}
              hitSlop={8}
            >
              <Text
                style={[
                  styles.resendAction,
                  (secondsLeft > 0 || resending) && styles.resendActionDisabled,
                ]}
              >
                {secondsLeft > 0 ? `${t('resendOtp')} (${secondsLeft}s)` : t('resendOtp')}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          accessibilityLabel={t('verifyAndProceed')}
          height={48}
          loading={loading}
          title={t('verifyAndProceed')}
          onPress={handleVerify}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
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
    opacity: 1,
    marginBottom: 12,
  },
  backButtonPressed: {
    opacity: 0.75,
  },
  backIcon: {
    width: 18,
    height: 18,
    position: 'relative',
  },
  backIconShaft: {
    position: 'absolute',
    left: 4,
    top: 8,
    width: 11,
    height: 2.5,
    backgroundColor: '#000000',
  },
  backIconHeadTop: {
    position: 'absolute',
    left: 2.5,
    top: 5,
    width: 8,
    height: 2.5,
    backgroundColor: '#000000',
    transform: [{ rotate: '-45deg' }],
  },
  backIconHeadBottom: {
    position: 'absolute',
    left: 2.5,
    top: 10.5,
    width: 8,
    height: 2.5,
    backgroundColor: '#000000',
    transform: [{ rotate: '45deg' }],
  },
  details: {
    width: '100%',
    justifyContent: 'center',
    gap: 12,
  },
  otpFocalArea: {
    width: '100%',
  },
  heading: {
    color: '#3A3A3A',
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
  instruction: {
    color: '#858585',
    fontSize: 14,
    marginRight: 4,
    flexShrink: 1,
  },
  phoneRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 0,
  },
  phoneNumber: {
    color: GREEN,
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  otpRow: {
    width: '100%',
    maxWidth: 342,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 8,
    gap: 14,
  },
  otpBox: {
    width: 64,
    height: 64,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    opacity: 1,
  },
  otpInput: {
    width: '100%',
    height: '100%',
    borderWidth: 0,
    padding: 0,
    color: '#252525',
    fontSize: 20,
    fontWeight: '700',
    backgroundColor: 'transparent',
  },
  otpBoxActive: {
    borderWidth: 2,
    borderColor: '#007E3E',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  otpBoxError: {
    borderWidth: 2,
    borderColor: '#C62828',
    shadowColor: '#C62828',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  otpErrorText: {
    marginTop: 8,
    color: '#C62828',
    fontSize: 12,
  },
  resendRow: {
    width: '100%',
    minHeight: 19,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 16,
    gap: 6,
  },
  resendPrompt: {
    color: '#8A8A8A',
    fontSize: 13,
  },
  resendAction: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  resendActionDisabled: {
    color: '#9E9E9E',
    textDecorationLine: 'none',
  },
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
});

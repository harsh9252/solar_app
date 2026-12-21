import React, { useEffect, useState, useRef } from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../../../../controllers/SettingsContext';
import { verifyOTP, resendOTP, getCompletionDetail } from '../../../../api/completion';
import { ApiError } from '../../../../api/errors';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const SCREEN_BG = '#FAFAFA';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface CompletionOtpScreenProps {
  onBack?: () => void;
  onVerifySuccess?: () => void;
  code: string; // Project completion code (e.g., ZBE-NNNNN)
}

export default function CompletionOtpScreen({
  onBack,
  onVerifySuccess,
  code,
}: CompletionOtpScreenProps) {
  const insets = useSafeAreaInsets();
  const { otp_length } = useSettings();
  const digitCount = otp_length > 0 ? otp_length : 4;
  const [otp, setOtp] = useState<string[]>(() => Array(digitCount).fill(''));
  const inputRefs = useRef<any[]>([]);
  const [completionDetail, setCompletionDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  // Fetch completion detail on mount
  useEffect(() => {
    async function fetchDetail() {
      setLoading(true);
      try {
        const detail = await getCompletionDetail(code);
        setCompletionDetail(detail);
        // Update lock/attempts state from API response
        if (detail.otp) {
          setAttempts(detail.otp.attempts || 0);
          setIsLocked(detail.otp.isLocked || false);
          setCooldownSeconds(detail.otp.cooldownSeconds || 0);
        }
      } catch (err: any) {
        console.error('Failed to fetch completion detail:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [code]);

  // Reset lock state when cooldown ends
  useEffect(() => {
    if (cooldownSeconds <= 0 && isLocked) {
      setIsLocked(false);
    }
  }, [cooldownSeconds, isLocked]);

  const handleDigitChange = (val: string, index: number) => {
    const clean = val.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    if (clean.length > 0) {
      newOtp[index] = clean[clean.length - 1];
      setOtp(newOtp);
      // Auto advance to next input
      if (index < digitCount - 1) {
        inputRefs.current[index + 1]?.focus();
      }
      // Enable verify button if all digits filled
      if (index === digitCount - 1 && newOtp.every(d => d.length > 0)) {
        // Will verify on submit
      }
    } else {
      newOtp[index] = '';
      setOtp(newOtp);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    // Check if locked
    if (isLocked) {
      // Show lock message - cooldown timer
      return;
    }

    // Check if all digits filled
    const allFilled = otp.every(d => d.length > 0);
    if (!allFilled) {
      // Show error - please fill all digits
      return;
    }

    const otpString = otp.join('');
    setLoading(true);
    try {
      const result = await verifyOTP(code, otpString);

      if (result.success && result.projectCompleted) {
        // OTP verified successfully - project completed
        setIsLocked(false);
        setAttempts(0);
        setCooldownSeconds(0);
        setOtp(Array(digitCount).fill(''));

        // Reset lock/resend state
        setResendDisabled(false);
        setResendCountdown(0);

        // Navigate to DLP or call success callback
        if (onVerifySuccess) {
          onVerifySuccess();
        }
      } else if (!result.success) {
        // OTP verification failed - increment attempts
        const newAttempts = (attempts || 0) + 1;
        setAttempts(newAttempts);
        setOtp(Array(digitCount).fill(''));

        if (newAttempts >= 5) {
          // Lock account after 5 failed attempts
          setIsLocked(true);
          // Start cooldown - typically 30 seconds or from API
          setCooldownSeconds(30); // Default, could be from API response
          setResendDisabled(true);
          // Set countdown timer
          const interval = setInterval(() => {
            setResendCountdown(prev => {
              const newVal = prev - 1;
              if (newVal <= 0) {
                clearInterval(interval);
                setResendDisabled(false);
                setResendCountdown(0);
                return 0;
              }
              return newVal;
            });
          }, 1000);
        }
      }
    } catch (err: any) {
      console.error('OTP verification error:', err);
      // Handle specific error codes
      if (err.code === '429') {
        // Too many attempts - show cooldown
        setIsLocked(true);
        setCooldownSeconds(30);
        setResendDisabled(true);
        setResendCountdown(30);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendDisabled) return;

    setResendDisabled(true);
    setResendCountdown(30); // Default cooldown, could fetch from API

    try {
      await resendOTP(code);
      // Reset OTP attempt state on resend
      setAttempts(0);
      setIsLocked(false);
      setCooldownSeconds(0);
      setOtp(Array(digitCount).fill(''));
      setResendCountdown(30);
    } catch (err: any) {
      console.error('Resend OTP error:', err);
      // Re-enable resend on error
      setResendDisabled(false);
      setResendCountdown(30);
    }
  };

  // Countdown timer
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    if (resendDisabled && resendCountdown > 0) {
      timeoutId = setTimeout(() => {
        setResendCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timeoutId);
  }, [resendDisabled, resendCountdown]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header with Circle Back Arrow */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.circleBackBtn, pressed && styles.circleBackBtnPressed]}
          hitSlop={8}
        >
          <ArrowLeft size={18} color={TEXT_DARK} strokeWidth={2.4} />
        </Pressable>
      </View>

      {/* Top Content */}
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#007E3E" />
        ) : completionDetail ? (
          <View style={styles.content}>
            <Text style={styles.title}>Enter Completion OTP</Text>
            <Text style={styles.subtitle}>
              Ask the customer for the {digitCount}-digit OTP shared after they have reviewed and approved the project.
            </Text>

            {/* OTP Status Info */}
            {isLocked && (
              <View style={styles.lockStatus}>
                <Text style={styles.lockMessage}>
                  Account locked. Try again in{' '}
                  <Text style={styles.lockCountdown}>
                    {resendCountdown > 0 ? resendCountdown + 's' : ''}
                  </Text>
                </Text>
              </View>
            )}

            {/* 4 OTP Digit Boxes */}
            <View style={styles.otpRow}>
              {[0, 1, 2, 3].map((index) => {
                const digit = otp[index];
                return (
                  <View
                    key={index}
                    style={[styles.otpBox, digit.length > 0 && styles.otpBoxFocused]}
                  >
                    <TextInput
                      ref={(ref) => {
                        inputRefs.current[index] = ref;
                      }}
                      style={styles.otpInput}
                      keyboardType="number-pad"
                      maxLength={1}
                      value={digit}
                      onChangeText={(val) => handleDigitChange(val, index)}
                      onKeyPress={(e) => handleKeyPress(e, index)}
                      placeholder="0"
                      placeholderTextColor="#D8D8D8"
                      selectTextOnFocus
                    />
                  </View>
                );
              })}
            </View>

            {/* Attempts Info (vendor doesn't see OTP, but sees attempts) */}
            {!isLocked && (
              <View style={styles.attemptsInfo}>
                <Text style={styles.attemptsText}>
                  Attempts: {attempts}/5
                </Text>
              </View>
            )}

            {isLocked && attempts >= 5 && (
              <View style={styles.lockedInfo}>
                <Text style={styles.lockedText}>
                  Account locked after 5 failed attempts. Resend in{' '}
                  <Text style={styles.lockCountdown}>
                    {resendCountdown > 0 ? resendCountdown + 's' : ''}
                  </Text>
                </Text>
              </View>
            )}
          </View>
        ) : (
          <Text style={styles.error}>Failed to load completion details. Please try again.</Text>
        )}
      </View>

      {/* ==================================================================
          FIXED BOTTOM BUTTON (Verify & Complete Project)
         ================================================================== */}
      <View
        style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom + 12, 16) }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Verify & Complete Project"
          onPress={handleVerify}
          style={({ pressed }) => [
            styles.verifyBtn,
            pressed && styles.verifyBtnPressed,
            isLocked && styles.verifyBtnDisabled,
          ]}
          disabled={isLocked}
        >
          <View style={styles.verifyIconCircle}>
            <ChevronRight size={22} color="#1E7D32" strokeWidth={2.8} />
          </View>
          <Text style={styles.verifyBtnText}>
            {isLocked ? 'Account Locked' : 'Verify & Complete Project'}
          </Text>
        </Pressable>

        {/* Resend OTP Link */}
        {!isLocked && (
          <View style={styles.resendContainer}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Resend OTP"
              onPress={handleResend}
              style={styles.resendBtn}
            >
              <Text style={styles.resendBtnText}>
                {resendDisabled ? `Resend in ${resendCountdown}s` : 'Resend OTP'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
    justifyContent: 'space-between',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  circleBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBackBtnPressed: {
    opacity: 0.75,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 8,
    lineHeight: 20,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 28,
    width: '100%',
  },
  otpBox: {
    flex: 1,
    maxWidth: 75.75,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  otpBoxFocused: {
    borderWidth: 2,
    borderColor: '#007E3E',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  otpInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontSize: 24,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  verifyBtn: {
    width: 335,
    maxWidth: '100%',
    height: 56,
    borderRadius: 30,
    backgroundColor: GREEN_LIGHT,
    borderWidth: 1,
    borderColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    paddingRight: 16,
  },
  verifyBtnPressed: {
    opacity: 0.88,
  },
  verifyBtnDisabled: {
    opacity: 0.5,
  },
  verifyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  verifyBtnText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#1E7D32',
    textAlign: 'center',
    marginRight: 44,
  },
  attemptsInfo: {
    marginTop: 12,
    alignItems: 'center',
  },
  attemptsText: {
    fontSize: 12,
    color: '#787A76',
    fontFamily: 'Manrope',
  },
  lockedInfo: {
    marginTop: 12,
    alignItems: 'center',
  },
  lockedText: {
    fontSize: 12,
    color: '#EF4444',
    fontFamily: 'Manrope',
  },
  error: {
    marginTop: 20,
    textAlign: 'center',
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontSize: 14,
  },
  lockStatus: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
    alignItems: 'center',
    marginBottom: 12,
  },
  lockMessage: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontSize: 14,
  },
  lockCountdown: {
    color: '#EF4444',
    fontWeight: '700',
  },
  resendContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  resendBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
  },
  resendBtnText: {
    fontSize: 14,
    color: '#007E3E',
    fontFamily: 'Manrope',
  },
});

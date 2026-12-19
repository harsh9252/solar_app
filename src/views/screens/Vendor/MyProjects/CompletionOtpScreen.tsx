import React, { useEffect, useState, useRef } from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import { useSettings } from '../../../../controllers/SettingsContext';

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
}

export default function CompletionOtpScreen({
  onBack,
  onVerifySuccess,
}: CompletionOtpScreenProps) {
  const insets = useSafeAreaInsets();
  const { otp_length } = useSettings();
  const digitCount = otp_length > 0 ? otp_length : 4;
  const [otp, setOtp] = useState<string[]>(() => Array(digitCount).fill(''));
  const inputRefs = useRef<any[]>([]);

  useEffect(() => {
    setOtp((prev) => {
      if (prev.length === digitCount) return prev;
      return Array.from({ length: digitCount }, (_, i) => prev[i] ?? '');
    });
  }, [digitCount]);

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

  const handleVerify = () => {
    onVerifySuccess?.();
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header with Circle Back Arrow */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [
            styles.circleBackBtn,
            pressed && styles.circleBackBtnPressed,
          ]}
          hitSlop={8}
        >
          <ArrowLeft size={18} color={TEXT_DARK} strokeWidth={2.4} />
        </Pressable>
      </View>

      {/* Top Content */}
      <View style={styles.content}>
        <Text style={styles.title}>Enter Completion OTP</Text>
        <Text style={styles.subtitle}>
          Ask the customer for the 4-digit OTP shared after they have reviewed and approved the project.
        </Text>

        {/* 4 OTP Digit Boxes */}
        <View style={styles.otpRow}>
          {[0, 1, 2, 3].map((index) => {
            const digit = otp[index];
            return (
              <View
                key={index}
                style={[
                  styles.otpBox,
                  digit.length > 0 && styles.otpBoxFocused,
                ]}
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
      </View>

      {/* ==================================================================
          FIXED BOTTOM BUTTON (Verify & Complete Project)
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 16) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Verify & Complete Project"
          onPress={handleVerify}
          style={({ pressed }) => [
            styles.verifyBtn,
            pressed && styles.verifyBtnPressed,
          ]}
        >
          <View style={styles.verifyIconCircle}>
            <ChevronRight size={22} color="#1E7D32" strokeWidth={2.8} />
          </View>
          <Text style={styles.verifyBtnText}>Verify & Complete Project</Text>
        </Pressable>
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
});

import React, { ComponentRef, useRef, useState } from 'react';
import {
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
import { ArrowLeft, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E7EB';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export type ContactUsScreenProps = {
  onBack?: () => void;
  onSubmitSuccess?: () => void;
};

export default function ContactUsScreen({
  onBack,
  onSubmitSuccess,
}: ContactUsScreenProps) {
  const insets = useSafeAreaInsets();
  const subjectInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const descriptionInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [focusedField, setFocusedField] = useState<'subject' | 'description' | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View
        style={[
          styles.successRoot,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 20,
          },
        ]}
      >
        <StatusBar barStyle="dark-content" />

        <View style={styles.centerWrap}>
          <View style={styles.iconOuterRing}>
            <View style={styles.iconInnerCircle}>
              <Check size={36} color={GREEN} strokeWidth={3.5} />
            </View>
          </View>

          <Text style={styles.successTitle}>Message Sent Successfully</Text>
          <Text style={styles.successSubtitle}>
            Thank you for reaching out. Our support team has received your message and will get back to you shortly.
          </Text>
        </View>

        <View style={styles.successBottom}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Profile"
            onPress={() => {
              setSubmitted(false);
              onSubmitSuccess?.();
              onBack?.();
            }}
            style={({ pressed }) => [
              styles.submitBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.submitBtnText}>Back to Profile</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (Dark Background with Back Button & Title)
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
          {/* Back Button */}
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

          {/* Title: Contact Us */}
          <Text style={styles.headerTitle}>Contact Us</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Field 1: Subject */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Subject</Text>
            <Pressable
              onPress={() => subjectInputRef.current?.focus()}
              style={[
                styles.inputBox,
                focusedField === 'subject' && styles.frameFocused,
              ]}
            >
              <TextInput
                ref={subjectInputRef}
                style={styles.textInputSingle}
                placeholder="Subject"
                placeholderTextColor="#9CA3AF"
                value={subject}
                onFocus={() => setFocusedField('subject')}
                onBlur={() =>
                  setFocusedField((prev) => (prev === 'subject' ? null : prev))
                }
                onChangeText={setSubject}
              />
            </Pressable>
          </View>

          {/* Field 2: Description */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Description</Text>
            <Pressable
              onPress={() => descriptionInputRef.current?.focus()}
              style={[
                styles.descriptionBox,
                focusedField === 'description' && styles.frameFocused,
              ]}
            >
              <TextInput
                ref={descriptionInputRef}
                style={styles.textInputMulti}
                multiline
                numberOfLines={6}
                placeholder="Explain us here..."
                placeholderTextColor="#9CA3AF"
                value={description}
                onFocus={() => setFocusedField('description')}
                onBlur={() =>
                  setFocusedField((prev) =>
                    prev === 'description' ? null : prev,
                  )
                }
                onChangeText={setDescription}
                textAlignVertical="top"
              />
            </Pressable>
          </View>
        </ScrollView>

        {/* Bottom Submit Button */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 16) + 12 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Submit"
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.submitBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.submitBtnText}>Submit</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardView: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block (width: 390, height: 125, background: #111111) */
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
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Form Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 20,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  inputBox: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  textInputSingle: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK_DARK,
    padding: 0,
  },
  descriptionBox: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  textInputMulti: {
    fontFamily: 'Manrope',
    fontSize: 14,
    lineHeight: 20,
    color: INK_DARK,
    minHeight: 108,
  },

  /* Bottom Submit Bar */
  frameFocused: {
    borderColor: GREEN,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    backgroundColor: '#FAFAFA',
  },
  submitBtn: {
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
  submitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },

  /* Success Screen */
  successRoot: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 16,
    marginTop: 'auto',
    marginBottom: 'auto',
  },
  iconOuterRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInnerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#C8E6C9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 28,
    color: INK_DARK,
    textAlign: 'center',
  },
  successSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: MUTED_GRAY,
    textAlign: 'center',
  },
  successBottom: {
    width: '100%',
    paddingBottom: 16,
  },
});

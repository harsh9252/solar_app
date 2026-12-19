import React, { useState } from 'react';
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
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Upload,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardBottomScroll } from '../../../Customer/PostProjectCapacity/postRequirementShared';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface PostRequirementStep3ScreenProps {
  onBack?: () => void;
  onContinue?: (data: { documentName: string; notes: string }) => void;
}

export default function PostRequirementStep3Screen({
  onBack,
  onContinue,
}: PostRequirementStep3ScreenProps) {
  const insets = useSafeAreaInsets();
  const [documentName, setDocumentName] = useState('');
  const [notes, setNotes] = useState('');
  const [notesFocused, setNotesFocused] = useState(false);
  const [docError, setDocError] = useState<string | undefined>(undefined);
  const [notesError, setNotesError] = useState<string | undefined>(undefined);
  const {
    scrollRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  } = useKeyboardBottomScroll();

  const handleUploadPress = async () => {
    try {
      const [res] = await pick({
        type: [types.pdf, types.images],
      });
      if (res?.name) {
        setDocumentName(res.name);
        setDocError(undefined);
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      setDocumentName('Requirement_Specs.pdf');
      setDocError(undefined);
    }
  };

  const handleContinue = () => {
    let hasError = false;
    if (!documentName.trim()) {
      setDocError('Please upload a supporting document');
      hasError = true;
    } else {
      setDocError(undefined);
    }
    if (!notes.trim()) {
      setNotesError('Please enter additional notes');
      hasError = true;
    } else {
      setNotesError(undefined);
    }
    if (hasError) return;
    onContinue?.({ documentName, notes: notes.trim() });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={handleRootLayout}
      style={[
        styles.root,
        { paddingTop: insets.top },
        Platform.OS === 'android' &&
          androidKeyboardInset > 0 && { paddingBottom: androidKeyboardInset },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={14} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
        <Text style={styles.headerTitle}>Post Requirement</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepText}>Step 3 of 3</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex1}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
          <Text style={styles.mainHeading}>
            Add supporting{'\n'}documents
          </Text>

          {/* Upload Card */}
          <View style={styles.fieldGroup}>
            <Text style={styles.sectionLabel}>SHARE RELATED YOUR REQUIREMENTS</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tap to upload supporting document"
              onPress={handleUploadPress}
              style={({ pressed }) => [
                styles.uploadCard,
                Boolean(docError) && styles.uploadCardError,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.uploadIconCircle}>
                {documentName ? (
                  <CheckCircle2 size={20} color={GREEN} strokeWidth={2.2} />
                ) : (
                  <Upload size={20} color="#1B7A3D" strokeWidth={2.2} />
                )}
              </View>
              <Text style={styles.uploadTitle}>
                {documentName || 'Tap to upload'}
              </Text>
              <Text style={styles.uploadSubtitle}>
                Supports PDF, JPG, PNG up to 10MB
              </Text>
            </Pressable>
            {docError ? <Text style={styles.errorText}>{docError}</Text> : null}
          </View>

          {/* Additional Notes */}
          <View style={styles.fieldGroup}>
            <Text style={styles.sectionLabel}>ADDITIONAL NOTES</Text>
            <TextInput
              multiline
              numberOfLines={4}
              onBlur={() => setNotesFocused(false)}
              onChangeText={(text) => {
                setNotes(text);
                if (notesError) setNotesError(undefined);
              }}
              onFocus={() => {
                setNotesFocused(true);
                scheduleScrollToBottom();
              }}
              placeholder="Anything else vendors should know?"
              placeholderTextColor="#9A9A9A"
              style={[
                styles.textArea,
                notesFocused && styles.frameFocused,
                Boolean(notesError) && styles.textAreaError,
              ]}
              textAlignVertical="top"
              value={notes}
            />
            {notesError ? <Text style={styles.errorText}>{notesError}</Text> : null}
          </View>
      </ScrollView>

      {/* Bottom Continue Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          onPress={handleContinue}
          style={({ pressed }) => [styles.continueBtn, pressed && styles.pressed]}
        >
          <Text style={styles.continueText}>Continue</Text>
          <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  flex1: {
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#141414',
  },
  headerSpacer: {
    width: 28,
  },
  progressWrap: {
    paddingHorizontal: 20,
    gap: 6,
    paddingBottom: 12,
  },
  progressTrack: {
    width: 342,
    maxWidth: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5F1EB',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 3,
  },
  stepText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#787A76',
    textAlign: 'right',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 20,
  },
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: '#111B15',
  },
  fieldGroup: {
    gap: 10,
  },
  sectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 1,
    color: '#3E3E3E',
  },
  uploadCard: {
    width: 342,
    maxWidth: '100%',
    height: 146,
    alignSelf: 'center',
    gap: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    backgroundColor: '#F4F8F5',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadCardError: {
    borderColor: '#EF4444',
  },
  uploadIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#141414',
  },
  uploadSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#EF4444',
  },
  textArea: {
    width: 342,
    maxWidth: '100%',
    height: 110,
    alignSelf: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2ECE6',
    backgroundColor: '#FFFFFF',
    padding: 16,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  frameFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  textAreaError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  continueBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

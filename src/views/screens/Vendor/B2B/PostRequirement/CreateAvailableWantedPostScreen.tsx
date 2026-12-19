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
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Upload,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import { useKeyboardBottomScroll } from '../../../Customer/PostProjectCapacity/postRequirementShared';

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

export interface CreateAvailableWantedPostScreenProps {
  onBack?: () => void;
  onContinue?: (data: {
    postType: 'Available' | 'Wanted';
    location: string;
    documentName: string;
    notes: string;
  }) => void;
}

export default function CreateAvailableWantedPostScreen({
  onBack,
  onContinue,
}: CreateAvailableWantedPostScreenProps) {
  const insets = useSafeAreaInsets();
  const [postType, setPostType] = useState<'Available' | 'Wanted'>('Available');
  const [location, setLocation] = useState('');
  const [locationFocused, setLocationFocused] = useState(false);
  const [documentName, setDocumentName] = useState('');
  const [notes, setNotes] = useState('');
  const [notesFocused, setNotesFocused] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const locationInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [errors, setErrors] = useState<{
    location?: string;
    doc?: string;
    notes?: string;
  }>({});

  const handleUploadPress = async () => {
    try {
      const [res] = await pick({
        type: [types.pdf, types.images],
      });
      if (res?.name) {
        setDocumentName(res.name);
        setErrors((prev) => ({ ...prev, doc: undefined }));
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      setDocumentName('Product_Details.pdf');
      setErrors((prev) => ({ ...prev, doc: undefined }));
    }
  };

  const handleContinue = () => {
    const nextErrors: { location?: string; doc?: string; notes?: string } = {};
    if (!location.trim()) nextErrors.location = 'Please enter location';
    if (!documentName.trim()) {
      nextErrors.doc = 'Please upload a product photo or document';
    }
    if (!notes.trim()) nextErrors.notes = 'Please enter additional notes';

    if (nextErrors.location || nextErrors.doc || nextErrors.notes) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onContinue?.({
      postType,
      location: location.trim(),
      documentName,
      notes: notes.trim(),
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.root, { paddingTop: insets.top }]}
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

      <ScrollView
        ref={scrollRef}
        style={styles.flex1}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom: notesFocused
              ? 280
              : Math.max(insets.bottom + 24, 32),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.mainHeading}>What are you posting?</Text>

        {/* Available / Wanted Switcher */}
        <View style={styles.segmentedTrack}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: postType === 'Available' }}
            onPress={() => setPostType('Available')}
            style={[
              styles.segmentedTab,
              postType === 'Available' && styles.segmentedTabActive,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                postType === 'Available' && styles.segmentedTextActive,
              ]}
            >
              Available
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: postType === 'Wanted' }}
            onPress={() => setPostType('Wanted')}
            style={[
              styles.segmentedTab,
              postType === 'Wanted' && styles.segmentedTabActive,
            ]}
          >
            <Text
              style={[
                styles.segmentedText,
                postType === 'Wanted' && styles.segmentedTextActive,
              ]}
            >
              Wanted
            </Text>
          </Pressable>
        </View>

        {/* LOCATION */}
        <View style={styles.fieldGroup}>
          <Text style={styles.sectionLabel}>LOCATION</Text>
          <Pressable
            onPress={() => locationInputRef.current?.focus()}
            style={[
              styles.locationFrame,
              locationFocused && styles.frameFocused,
              Boolean(errors.location) && styles.frameError,
            ]}
          >
            <MapPin size={18} color={GREEN} strokeWidth={2} />
            <TextInput
              ref={locationInputRef}
              onBlur={() => setLocationFocused(false)}
              onChangeText={(text) => {
                setLocation(text);
                if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
              }}
              onFocus={() => {
                setLocationFocused(true);
                scrollRef.current?.scrollTo({ y: 0, animated: true });
              }}
              placeholder="Enter location"
              placeholderTextColor="#9A9A9A"
              style={styles.locationInput}
              value={location}
            />
          </Pressable>
          {errors.location ? <Text style={styles.errorText}>{errors.location}</Text> : null}
        </View>

        {/* SHARE RELATED YOUR PRODUCT */}
        <View style={styles.fieldGroup}>
          <Text style={styles.sectionLabel}>SHARE RELATED YOUR PRODUCT</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tap to upload product document"
            onPress={handleUploadPress}
            style={({ pressed }) => [
              styles.uploadCard,
              Boolean(errors.doc) && styles.frameError,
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
          {errors.doc ? <Text style={styles.errorText}>{errors.doc}</Text> : null}
        </View>

        {/* ADDITIONAL NOTES */}
        <View style={styles.fieldGroup}>
          <Text style={styles.sectionLabel}>ADDITIONAL NOTES</Text>
          <TextInput
            multiline
            numberOfLines={4}
            onBlur={() => setNotesFocused(false)}
            onChangeText={(text) => {
              setNotes(text);
              if (errors.notes) setErrors((p) => ({ ...p, notes: undefined }));
            }}
            onFocus={() => {
              setNotesFocused(true);
              setTimeout(() => {
                scrollRef.current?.scrollToEnd({ animated: true });
              }, 150);
            }}
            placeholder="Anything else other should know?"
            placeholderTextColor="#9A9A9A"
            style={[
              styles.textArea,
              notesFocused && styles.frameFocused,
              Boolean(errors.notes) && styles.frameError,
            ]}
            textAlignVertical="top"
            value={notes}
          />
          {errors.notes ? <Text style={styles.errorText}>{errors.notes}</Text> : null}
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 18,
  },
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: '#111B15',
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: '#ECEEED',
    borderRadius: 10,
    padding: 4,
  },
  segmentedTab: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTabActive: {
    backgroundColor: GREEN,
  },
  segmentedText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#3E3E3E',
  },
  segmentedTextActive: {
    color: '#FFFFFF',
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
  locationFrame: {
    width: '100%',
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  locationInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
    paddingVertical: 0,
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
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  frameError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#EF4444',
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

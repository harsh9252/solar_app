import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Upload,
  FileText,
  X,
  Check,
} from 'lucide-react-native';
import { ProjectItem } from './Ongoing';

const GREEN = '#007E3E';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const CARD_BG = '#FFFFFF';
const BG_GRAY = '#F8F9FA';
const BORDER_COLOR = '#ECECEC';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const VISIT_REASONS = [
  'Routine Service & Cleaning',
  'Inverter & Battery Diagnostics',
  'Panel Deep Cleaning & Filter Wash',
  'Wiring & Safety Inspection',
  'Client Scheduled Maintenance',
];

export type UploadedFile = {
  name: string;
  size?: number;
  uri?: string;
};

export type VendorAMCScheduleVisitScreenProps = {
  project?: ProjectItem | null;
  onBack?: () => void;
  onSubmit?: (data: {
    reason: string;
    description: string;
    photos: UploadedFile[];
  }) => void;
};

export default function VendorAMCScheduleVisitScreen({
  project,
  onBack,
  onSubmit,
}: VendorAMCScheduleVisitScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const descriptionInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [reason, setReason] = useState('Routine Service & Cleaning');
  const [isReasonDropdownOpen, setIsReasonDropdownOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [descriptionFocused, setDescriptionFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [errors, setErrors] = useState<{
    reason?: string;
    description?: string;
    photos?: string;
  }>({});
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (descriptionFocused && keyboardHeight > 0) {
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 80);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [descriptionFocused, keyboardHeight]);

  const subtitle = 'Rooftop Solar • AMC-2025-0042';

  const handlePickFiles = async () => {
    try {
      const results = await pick({
        allowMultiSelection: false,
        type: [types.images, types.pdf],
      });
      if (results && results.length > 0) {
        const file = results[0];
        setUploadedFiles((prev) => [
          ...prev,
          {
            name: file.name ?? 'site_photo.jpg',
            size: file.size ?? 1024 * 1024 * 1.2,
            uri: file.uri,
          },
        ]);
        setErrors((prev) => ({ ...prev, photos: undefined }));
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Fallback preview upload
      setUploadedFiles((prev) => [
        ...prev,
        {
          name: 'Solar_Site_Visit_Photo.jpg',
          size: 1024 * 1024 * 1.5,
          uri: 'mock-photo-uri',
        },
      ]);
      setErrors((prev) => ({ ...prev, photos: undefined }));
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
    setIsReasonDropdownOpen(false);

    const nextErrors: {
      reason?: string;
      description?: string;
      photos?: string;
    } = {};
    if (!reason.trim()) {
      nextErrors.reason = 'Please select a visit reason';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a description';
    }
    if (uploadedFiles.length === 0) {
      nextErrors.photos = 'Please upload at least one photo or document';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit?.({
      reason,
      description: description.trim(),
      photos: uploadedFiles,
    });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back arrow, Title + Subtitle)
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.backButton}
          hitSlop={10}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Schedule Visit
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>

      {/* ==================================================================
          2. SCROLLABLE FORM
         ================================================================== */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom + 90, 100) +
              (Platform.OS === 'android' ? keyboardHeight : 0),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Field 1: Visit Reason */}
        <View style={[styles.formField, styles.reasonFieldGroup]}>
          <Text style={styles.fieldLabel}>Visit Reason</Text>
          <View style={styles.dropdownWrapper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Select visit reason"
              onPress={() => {
                Keyboard.dismiss();
                setDescriptionFocused(false);
                setIsReasonDropdownOpen((prev) => !prev);
              }}
              style={({ pressed }) => [
                styles.selectBox,
                isReasonDropdownOpen && styles.frameFocused,
                !isReasonDropdownOpen && errors.reason ? styles.frameError : null,
                pressed && styles.selectBoxPressed,
              ]}
            >
              <Text
                style={[
                  styles.selectText,
                  !reason && styles.selectPlaceholder,
                ]}
                numberOfLines={1}
              >
                {reason || 'Select'}
              </Text>
              {isReasonDropdownOpen ? (
                <ChevronUp size={20} color="#2B2B2B" strokeWidth={2.2} />
              ) : (
                <ChevronDown size={20} color="#2B2B2B" strokeWidth={2.2} />
              )}
            </Pressable>

            {/* Overlay Dropdown Options */}
            {isReasonDropdownOpen && (
              <View style={styles.inlineDropdownCard}>
                {VISIT_REASONS.map((item, index) => (
                  <Pressable
                    key={item}
                    style={({ pressed }) => [
                      styles.inlineDropdownItem,
                      index === VISIT_REASONS.length - 1 &&
                        styles.inlineDropdownItemLast,
                      pressed && styles.inlineDropdownItemPressed,
                    ]}
                    onPress={() => {
                      setReason(item);
                      setIsReasonDropdownOpen(false);
                      setErrors((prev) => ({ ...prev, reason: undefined }));
                    }}
                  >
                    <Text
                      style={[
                        styles.inlineDropdownItemText,
                        reason === item && styles.inlineDropdownItemSelectedText,
                      ]}
                    >
                      {item}
                    </Text>
                    {reason === item && (
                      <Check size={18} color={GREEN} strokeWidth={2.4} />
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </View>
          {errors.reason ? (
            <Text style={styles.errorText}>{errors.reason}</Text>
          ) : null}
        </View>

        {/* Field 2: Description */}
        <View style={[styles.formField, styles.lowerFieldGroup]}>
          <Text style={styles.fieldLabel}>Description</Text>
          <Pressable
            onPress={() => {
              setIsReasonDropdownOpen(false);
              descriptionInputRef.current?.focus();
            }}
            style={[
              styles.textAreaContainer,
              descriptionFocused && styles.frameFocused,
              !descriptionFocused && errors.description ? styles.frameError : null,
            ]}
          >
            <TextInput
              ref={descriptionInputRef}
              style={styles.textArea}
              placeholder="Explain us here..."
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
              value={description}
              onFocus={() => {
                setIsReasonDropdownOpen(false);
                setDescriptionFocused(true);
              }}
              onBlur={() => setDescriptionFocused(false)}
              onChangeText={(text) => {
                setDescription(text);
                if (errors.description && text.trim()) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
            />
          </Pressable>
          {errors.description ? (
            <Text style={styles.errorText}>{errors.description}</Text>
          ) : null}
        </View>

        {/* Field 3: Upload Photo (if any) */}
        <View style={[styles.formField, styles.lowerFieldGroup]}>
          <Text style={styles.fieldLabel}>Upload Photo (if any)</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tap to upload"
            onPress={handlePickFiles}
            style={({ pressed }) => [
              styles.uploadBox,
              errors.photos ? styles.frameError : null,
              pressed && styles.uploadBoxPressed,
            ]}
          >
            <View style={styles.uploadIconCircle}>
              <Upload size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <Text style={styles.uploadTitle}>Tap to upload</Text>
            <Text style={styles.uploadSubtitle}>
              Supports PDF, JPG, PNG up to 10MB
            </Text>
          </Pressable>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <View style={styles.uploadedDocsList}>
              {uploadedFiles.map((file, idx) => (
                <View key={`file-${idx}`} style={styles.docItem}>
                  <View style={styles.docItemLeft}>
                    <FileText size={18} color={GREEN} strokeWidth={2} />
                    <Text style={styles.docItemName} numberOfLines={1}>
                      {file.name}
                    </Text>
                  </View>
                  <Pressable
                    hitSlop={8}
                    onPress={() => handleRemoveFile(idx)}
                    style={styles.docRemoveBtn}
                  >
                    <X size={16} color={TEXT_MUTED} strokeWidth={2} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
          {errors.photos ? (
            <Text style={styles.errorText}>{errors.photos}</Text>
          ) : null}
        </View>
      </ScrollView>

      {/* ==================================================================
          3. FIXED BOTTOM SUBMIT BUTTON
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 16) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit"
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.submitBtn,
            pressed && styles.submitBtnPressed,
          ]}
        >
          <Text style={styles.submitBtnText}>Submit</Text>
        </Pressable>
      </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG_GRAY,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    lineHeight: 20,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },

  /* ScrollView */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 18,
  },

  /* Form Fields */
  formField: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: '#2B2B2B',
  },

  reasonFieldGroup: {
    zIndex: 20,
  },
  lowerFieldGroup: {
    zIndex: 1,
  },
  dropdownWrapper: {
    position: 'relative',
    zIndex: 20,
  },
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
  frameError: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#EF4444',
    marginTop: 6,
  },
  /* Dropdown Select */
  selectBox: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: CARD_BG,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectBoxPressed: {
    backgroundColor: '#F9FAFB',
  },
  selectText: {
    fontSize: 15,
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    fontWeight: '500',
  },
  selectPlaceholder: {
    color: '#9CA3AF',
  },

  /* Text Area */
  textAreaContainer: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    minHeight: 130,
  },
  textArea: {
    fontSize: 14,
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    padding: 0,
    lineHeight: 20,
  },

  /* Upload Box */
  uploadBox: {
    borderWidth: 1.5,
    borderColor: '#4ADE80',
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FFFE',
  },
  uploadBoxPressed: {
    backgroundColor: '#F0FDF4',
  },
  uploadIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },
  uploadSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 4,
  },

  uploadedDocsList: {
    marginTop: 10,
    gap: 8,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  docItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  docItemName: {
    fontSize: 13,
    fontFamily: 'Manrope',
    fontWeight: '600',
    color: TEXT_DARK,
    flex: 1,
  },
  docRemoveBtn: {
    padding: 4,
  },

  /* Fixed Bottom Bar */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  submitBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnPressed: {
    opacity: 0.9,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#FFFFFF',
  },

  selectBoxActive: {
    borderColor: GREEN,
  },
  inlineDropdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  inlineDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  inlineDropdownItemLast: {
    borderBottomWidth: 0,
  },
  inlineDropdownItemPressed: {
    backgroundColor: '#F9FAFB',
  },
  inlineDropdownItemText: {
    fontSize: 14.5,
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    fontWeight: '500',
  },
  inlineDropdownItemSelectedText: {
    fontWeight: '700',
    color: GREEN,
  },
});

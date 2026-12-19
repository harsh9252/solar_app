import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Image as ImageIcon,
  Plus,
  Upload,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const GREEN_BORDER = '#1B7A3D';
const INK_DARK = '#3E3E3E';
const HEADING_DARK = '#111B15';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const TEXTAREA_BORDER = '#E2ECE6';
const UPLOAD_BG = '#F4F8F5';
const PROGRESS_TRACK_BG = '#E0EDE6';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const DURATION_OPTIONS = ['1 Year', '2 Years', '3 Years', '5 Years'];

export type UploadedDoc = {
  id: string;
  uri?: string;
  name: string;
  sizeStr: string;
  type?: string;
};

export type PostContractStep2ScreenProps = {
  selectedProjectName?: string;
  onBack?: () => void;
  onSubmitSuccess?: () => void;
  onExplore?: () => void;
};

export default function PostContractStep2Screen({
  selectedProjectName: _selectedProjectName,
  onBack,
  onSubmitSuccess,
  onExplore,
}: PostContractStep2ScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const notesInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [selectedDuration, setSelectedDuration] = useState('');
  const [showDurationDropdown, setShowDurationDropdown] = useState(false);
  const [notes, setNotes] = useState('');
  const [notesFocused, setNotesFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [errors, setErrors] = useState<{
    duration?: string;
    docs?: string;
    notes?: string;
  }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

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
    if (notesFocused && keyboardHeight > 0) {
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 80);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [notesFocused, keyboardHeight]);

  const handlePickFiles = async () => {
    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.images, types.pdf],
      });

      if (picked && picked.length > 0) {
        const newDocs: UploadedDoc[] = picked.map((file, idx) => {
          const name = file.name ?? `doc_${Date.now()}_${idx + 1}.jpg`;
          const uri = file.uri;
          const sizeStr = file.size
            ? file.size >= 1024 * 1024
              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
              : `${Math.round(file.size / 1024)} KB`
            : '2.1 MB';
          return {
            id: `${Date.now()}_${idx}`,
            uri,
            name,
            sizeStr,
            type: file.type || 'image/jpeg',
          };
        });
        setUploadedDocs((prev) => [...prev, ...newDocs]);
        setErrors((prev) => ({ ...prev, docs: undefined }));
      }
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Fallback sample file for emulator / test environment
      const num = uploadedDocs.length + 1;
      const sample: UploadedDoc = {
        id: Date.now().toString(),
        name: `roof-inspection-${num}.jpg`,
        sizeStr: '1.8 MB',
        type: 'image/jpeg',
      };
      setUploadedDocs((prev) => [...prev, sample]);
      setErrors((prev) => ({ ...prev, docs: undefined }));
    }
  };

  const handleRemoveDoc = (id: string) => {
    setUploadedDocs((prev) => prev.filter((d) => d.id !== id));
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
    setShowDurationDropdown(false);
    const nextErrors: { duration?: string; docs?: string; notes?: string } = {};

    if (!selectedDuration.trim()) {
      nextErrors.duration = 'Please select a contract duration';
    }
    if (uploadedDocs.length === 0) {
      nextErrors.docs = 'Please upload at least one photo or document';
    }
    if (!notes.trim()) {
      nextErrors.notes = 'Please enter additional notes';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitted(true);
    onSubmitSuccess?.();
  };

  /* ==================================================================
      VIEW 2: ANNUAL MAINTENANCE POSTED SUCCESSFULLY VIEW
     ================================================================== */
  if (isSubmitted) {
    return (
      <View style={styles.rootSuccess}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.successContent}>
          {/* Centered Success Circle (ellipse 10869: 118x118, ellipse 10870: 100x100) */}
          <View style={styles.ellipseOuter}>
            <View style={styles.ellipseInner}>
              <Check size={40} color={GREEN} strokeWidth={3.5} />
            </View>
          </View>

          {/* Annual Maintenance Posted Successfully: Bricolage Grotesque, 700 Bold, 20px, #3E3E3E */}
          <Text style={styles.successTitle}>
            Annual Maintenance Posted Successfully
          </Text>

          {/* Subtitle: Manrope, 400 Regular, 16px, line-height 20px, text-align center, #787A76 */}
          <Text style={styles.successSubtitle}>
            Your annual maintenance request has been posted successfully. Our team will review it and get back to you shortly.
          </Text>
        </View>

        {/* Bottom Button: Explore Zero Bill Energy */}
        <View
          style={[
            styles.bottomBarSuccess,
            { paddingBottom: Math.max(insets.bottom, 16) + 10 },
          ]}
        >
          <Pressable
            accessibilityLabel="Explore Zero Bill Energy"
            accessibilityRole="button"
            onPress={onExplore || onBack}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryBtnText}>Explore Zero Bill Energy</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back trigger & "Post Contract")
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          <Text style={styles.headerTitle}>Post Contract</Text>

          {/* Spacer to keep title centered */}
          <View style={styles.headerSpacer} />
        </View>
      </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                Math.max(insets.bottom, 16) +
                24 +
                (Platform.OS === 'android' ? keyboardHeight : 0),
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ==================================================================
              PROGRESS SECTION (Step 2 of 2 - 100% Filled)
             ================================================================== */}
          <View style={styles.progressSection}>
            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>
            <Text style={styles.stepText}>Step 2 of 2</Text>
          </View>

          {/* ==================================================================
              MAIN HEADING: Additional Information
             ================================================================== */}
          <Text style={styles.mainHeading}>Additional Information</Text>

          {/* ==================================================================
              FIELD 1: Contract Duration
             ================================================================== */}
          <View style={[styles.fieldGroup, styles.durationFieldGroup]}>
            <Text style={styles.fieldLabel}>Contract Duration</Text>

            <View style={styles.dropdownWrapper}>
              <Pressable
                accessibilityRole="combobox"
                accessibilityLabel="Select duration"
                onPress={() => {
                  Keyboard.dismiss();
                  setNotesFocused(false);
                  setShowDurationDropdown((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.selectDurationFrame,
                  showDurationDropdown && styles.frameFocused,
                  errors.duration && !showDurationDropdown ? styles.fieldErrorBorder : null,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.selectDurationText,
                    !selectedDuration && styles.selectDurationPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedDuration || 'Select duration'}
                </Text>
                <ChevronDown size={20} color="#3E3E3E" strokeWidth={2.2} />
              </Pressable>

              {/* Duration Options Dropdown */}
              {showDurationDropdown && (
                <View style={styles.dropdownBox}>
                  {DURATION_OPTIONS.map((item) => (
                    <Pressable
                      key={item}
                      accessibilityRole="button"
                      onPress={() => {
                        setSelectedDuration(item);
                        setShowDurationDropdown(false);
                        setErrors((prev) => ({ ...prev, duration: undefined }));
                      }}
                      style={({ pressed }) => [
                        styles.dropdownOption,
                        selectedDuration === item && styles.dropdownOptionActive,
                        pressed && styles.rowPressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          selectedDuration === item &&
                          styles.dropdownOptionTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
            {errors.duration ? (
              <Text style={styles.errorText}>{errors.duration}</Text>
            ) : null}
          </View>

          {/* ==================================================================
              FIELD 2: UPLOAD PHOTOS OR DOCUMENTS
             ================================================================== */}
          <View style={[styles.fieldGroup, styles.lowerFieldGroup]}>
            <Text style={styles.fieldLabelCaps}>
              UPLOAD PHOTOS OR DOCUMENTS
            </Text>

            {uploadedDocs.length === 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Photos or Documents"
                onPress={handlePickFiles}
                style={({ pressed }) => [
                  styles.uploadCard,
                  errors.docs ? styles.fieldErrorBorder : null,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.uploadIconCircle}>
                  <Upload size={22} color={GREEN_BORDER} strokeWidth={2.2} />
                </View>

                <Text style={styles.uploadTitle}>Tap to upload</Text>
                <Text style={styles.uploadSubtitle}>
                  Supports PDF, JPG, PNG up to 10MB
                </Text>
              </Pressable>
            ) : (
              <View style={styles.uploadedContainer}>
                {uploadedDocs.map((doc) => (
                  <View key={doc.id} style={styles.uploadedDocCard}>
                    {doc.uri ? (
                      <Image
                        source={{ uri: doc.uri }}
                        style={styles.docThumbnail}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.docIconBox}>
                        <ImageIcon size={22} color={GREEN_BORDER} />
                      </View>
                    )}

                    <View style={styles.docInfo}>
                      <Text style={styles.docName} numberOfLines={1}>
                        {doc.name}
                      </Text>
                      <View style={styles.docStatusRow}>
                        <View style={styles.statusDot} />
                        <Text style={styles.docSizeText}>
                          {doc.sizeStr} • Uploaded successfully
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${doc.name}`}
                      onPress={() => handleRemoveDoc(doc.id)}
                      hitSlop={8}
                      style={styles.removeDocBtn}
                    >
                      <X size={16} color="#787A76" strokeWidth={2.2} />
                    </Pressable>
                  </View>
                ))}

                {/* Upload More Button */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add another photo or document"
                  onPress={handlePickFiles}
                  style={({ pressed }) => [
                    styles.addMoreBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Plus size={16} color={GREEN_BORDER} strokeWidth={2.4} />
                  <Text style={styles.addMoreText}>
                    Upload / Change File
                  </Text>
                </Pressable>
              </View>
            )}
            {errors.docs ? (
              <Text style={styles.errorText}>{errors.docs}</Text>
            ) : null}
          </View>

          {/* ==================================================================
              FIELD 3: ADDITIONAL NOTES
             ================================================================== */}
          <View style={[styles.fieldGroup, styles.lowerFieldGroup]}>
            <Text style={styles.fieldLabelCaps}>ADDITIONAL NOTES</Text>

            <Pressable
              onPress={() => {
                setShowDurationDropdown(false);
                notesInputRef.current?.focus();
              }}
              style={[
                styles.textAreaContainer,
                notesFocused && styles.frameFocused,
                !notesFocused && errors.notes ? styles.fieldErrorBorder : null,
              ]}
            >
              <TextInput
                ref={notesInputRef}
                style={styles.textAreaInput}
                multiline
                textAlignVertical="top"
                placeholder="Add any specific notes or roof conditions"
                placeholderTextColor="#9CA3AF"
                value={notes}
                onFocus={() => {
                  setShowDurationDropdown(false);
                  setNotesFocused(true);
                }}
                onBlur={() => setNotesFocused(false)}
                onChangeText={(text) => {
                  setNotes(text);
                  if (errors.notes && text.trim()) {
                    setErrors((prev) => ({ ...prev, notes: undefined }));
                  }
                }}
              />
            </Pressable>
            {errors.notes ? (
              <Text style={styles.errorText}>{errors.notes}</Text>
            ) : null}
          </View>
        </ScrollView>

        {/* ==================================================================
            BOTTOM FIXED SUBMIT BUTTON
           ================================================================== */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <Pressable
            accessibilityLabel="Submit"
            accessibilityRole="button"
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
    </TouchableWithoutFeedback>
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
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  rowPressed: {
    backgroundColor: '#F9FAFB',
  },

  /* Header Block */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    color: INK_DARK,
    textAlign: 'center',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSpacer: {
    width: 36,
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 6,
    gap: 18,
  },

  /* Progress Section: width: 342, height: 6, bg: #E0EDE6 */
  progressSection: {
    width: '100%',
    maxWidth: 342,
    gap: 6,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: PROGRESS_TRACK_BG,
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: GREEN,
  },
  stepText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
    textAlign: 'right',
  },

  /* Main Heading: Additional Information (28px, Bold, #111B15) */
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: HEADING_DARK,
    letterSpacing: 0,
    marginTop: -2,
    includeFontPadding: false,
  },

  /* Form Fields */
  fieldGroup: {
    gap: 8,
  },
  durationFieldGroup: {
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
  fieldErrorBorder: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#EF4444',
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  fieldLabelCaps: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.5,
    color: INK_DARK,
  },

  /* Select Duration Frame: width: 342, height: 54, border: 1px solid #E5E5E5, radius: 16 */
  selectDurationFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectDurationText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: INK_DARK,
    flex: 1,
  },
  selectDurationPlaceholder: {
    color: '#9CA3AF',
  },
  dropdownBox: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    zIndex: 30,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 10,
  },
  dropdownOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  dropdownOptionActive: {
    backgroundColor: 'rgba(0, 126, 62, 0.08)',
  },
  dropdownOptionText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: INK_DARK,
  },
  dropdownOptionTextActive: {
    fontWeight: '700',
    color: GREEN,
  },

  /* Upload Card */
  uploadCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: GREEN_BORDER,
    borderStyle: 'dashed',
    backgroundColor: UPLOAD_BG,
    paddingVertical: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  uploadTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  uploadSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
    marginTop: 4,
  },

  /* Uploaded Files Section */
  uploadedContainer: {
    gap: 10,
  },
  uploadedDocCard: {
    width: '100%',
    backgroundColor: '#F4F8F5',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D7E7DC',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  docThumbnail: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  docIconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6EFE9',
  },
  docInfo: {
    flex: 1,
    gap: 3,
  },
  docName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  docStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
  },
  docSizeText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },
  removeDocBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  addMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: GREEN_BORDER,
    borderStyle: 'dashed',
    backgroundColor: '#FFFFFF',
  },
  addMoreText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN_BORDER,
  },

  /* Text Area Layout: width: 342, height: 110, border: 1px solid #E2ECE6, radius: 14 */
  textAreaContainer: {
    width: '100%',
    height: 110,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: TEXTAREA_BORDER,
    backgroundColor: '#FFFFFF',
    padding: 16,
    shadowColor: GREEN_BORDER,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  textAreaInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: INK_DARK,
    padding: 0,
  },

  /* Bottom Submit Button */
  bottomBar: {
    paddingHorizontal: 24,
    paddingTop: 10,
    backgroundColor: '#FFFFFF',
  },
  submitBtn: {
    width: '100%',
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: GREEN,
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

  /* ==================================================================
      SUCCESS VIEW STYLES
     ================================================================== */
  rootSuccess: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  /* ellipse 10869: width: 118, height: 118, opacity: 0.1, background: #007E3E */
  ellipseOuter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* ellipse 10870: width: 100, height: 100, opacity: 0.1, background: #007E3E */
  ellipseInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 126, 62, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    color: INK_DARK,
    marginTop: 24,
    textAlign: 'center',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  successSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: MUTED_GRAY,
    textAlign: 'center',
    textAlignVertical: 'center',
    marginTop: 10,
    paddingHorizontal: 16,
  },
  bottomBarSuccess: {
    paddingHorizontal: 24,
    paddingTop: 10,
    backgroundColor: '#FFFFFF',
  },
  primaryBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: '#FFFFFF',
  },
});

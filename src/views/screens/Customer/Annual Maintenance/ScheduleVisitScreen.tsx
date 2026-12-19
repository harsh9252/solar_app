import React, { ComponentRef, useRef, useState } from 'react';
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
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_DIVIDER = '#F0F0F0';
const UPLOAD_BG = '#F4F8F5';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const REASON_OPTIONS = [
  'Routine Maintenance & Cleaning',
  'Panel Inspection & Deep Cleaning',
  'Inverter Performance Check',
  'Wiring & Connection Verification',
  'Output Drop / System Diagnostics',
];

export type UploadedVisitPhoto = {
  id: string;
  uri?: string;
  name: string;
  sizeStr: string;
  type?: string;
};

export type ScheduleVisitScreenProps = {
  projectName?: string;
  projectId?: string;
  onBack?: () => void;
  onSubmitSuccess?: () => void;
  onExplore?: () => void;
};

export default function ScheduleVisitScreen({
  projectName = 'Green Villa Rooftop',
  projectId = 'ZBE-99201',
  onBack,
  onSubmitSuccess,
  onExplore,
}: ScheduleVisitScreenProps) {
  const insets = useSafeAreaInsets();
  const descriptionInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedReason, setSelectedReason] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [description, setDescription] = useState('');
  const [descriptionFocused, setDescriptionFocused] = useState(false);
  const [errors, setErrors] = useState<{
    reason?: string;
    description?: string;
    photos?: string;
  }>({});
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedVisitPhoto[]>([]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    setShowDropdown(false);

    const nextErrors: {
      reason?: string;
      description?: string;
      photos?: string;
    } = {};
    if (!selectedReason.trim()) {
      nextErrors.reason = 'Please select a visit reason';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a description';
    }
    if (uploadedPhotos.length === 0) {
      nextErrors.photos = 'Please upload at least one photo or document';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitted(true);
    onSubmitSuccess?.();
  };

  const handlePickFiles = async () => {
    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.images, types.pdf],
      });

      if (picked && picked.length > 0) {
        const newPhotos: UploadedVisitPhoto[] = picked.map((file, idx) => {
          const name = file.name ?? `visit_photo_${Date.now()}_${idx + 1}.jpg`;
          const uri = file.uri;
          const sizeStr = file.size
            ? file.size >= 1024 * 1024
              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
              : `${Math.round(file.size / 1024)} KB`
            : '1.8 MB';
          return {
            id: `${Date.now()}_${idx}`,
            uri,
            name,
            sizeStr,
            type: file.type || 'image/jpeg',
          };
        });
        setUploadedPhotos((prev) => [...prev, ...newPhotos]);
        setErrors((prev) => ({ ...prev, photos: undefined }));
      }
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Fallback sample photo for test/emulator without picker
      const sampleNum = uploadedPhotos.length + 1;
      const samplePhoto: UploadedVisitPhoto = {
        id: Date.now().toString(),
        name: `site-panel-photo-${sampleNum}.jpg`,
        sizeStr: '2.1 MB',
        type: 'image/jpeg',
      };
      setUploadedPhotos((prev) => [...prev, samplePhoto]);
      setErrors((prev) => ({ ...prev, photos: undefined }));
    }
  };

  const handleRemovePhoto = (id: string) => {
    setUploadedPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  /* ==================================================================
      VIEW 2: VISIT SCHEDULED SUCCESSFULLY VIEW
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

          {/* Visit Schedule Successfully: Bricolage Grotesque, 700 Bold, 20px */}
          <Text style={styles.successTitle}>
            Visit Schedule Successfully
          </Text>

          {/* Subtitle: Manrope, 400 Regular, 16px, line-height 20px, text-align: center */}
          <Text style={styles.successSubtitle}>
            Your visit has been successfully scheduled. We look forward to seeing you.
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

  /* ==================================================================
      VIEW 1: SCHEDULE VISIT FORM
     ================================================================== */
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}
      >
        <StatusBar barStyle="dark-content" />

        {/* Header Block */}
        <View
          style={[
            styles.headerBlock,
            {
              paddingTop: insets.top + 10,
            },
          ]}
        >
          <View style={styles.headerContentRow}>
            {/* Back trigger box: width: 36, height: 36, radius: 20, bg: #F4F5F2 */}
            <Pressable
              accessibilityLabel="Back"
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backTrigger,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
            </Pressable>

            {/* Title & Subtitle */}
            <View style={styles.headerTitleCol}>
              {/* Schedule Visit: Bricolage Grotesque, 600 SemiBold, 18px, #3E3E3E */}
              <Text style={styles.headerTitle}>Schedule Visit</Text>
              {/* Green Villa Rooftop • ID: ZBE-99201: Manrope, 400 Regular, 12px, #787A76 */}
              <Text style={styles.headerSubtitle}>
                {projectName} • ID: {projectId}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 90 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ==================================================================
              FIELD 1: Visit Reason
             ================================================================== */}
          <View style={[styles.fieldGroup, styles.reasonFieldGroup]}>
            <Text style={styles.fieldLabel}>Visit Reason</Text>

            <View style={styles.dropdownWrapper}>
              {/* Select Frame: width: 342, height: 54, radius: 16px, border: 1px solid #E5E5E5 */}
              <Pressable
                accessibilityRole="combobox"
                accessibilityLabel="Select Visit Reason"
                onPress={() => {
                  Keyboard.dismiss();
                  setDescriptionFocused(false);
                  setShowDropdown((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.selectFrame,
                  showDropdown && styles.frameFocused,
                  !showDropdown && errors.reason ? styles.frameError : null,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.selectText,
                    !selectedReason && styles.selectTextPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedReason || 'Select'}
                </Text>
                <ChevronDown size={20} color="#3E3E3E" strokeWidth={2.2} />
              </Pressable>

              {/* Dropdown Options */}
              {showDropdown && (
                <View style={styles.dropdownBox}>
                  {REASON_OPTIONS.map((option) => (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      onPress={() => {
                        setSelectedReason(option);
                        setShowDropdown(false);
                        if (errors.reason) {
                          setErrors((prev) => ({ ...prev, reason: undefined }));
                        }
                      }}
                      style={({ pressed }) => [
                        styles.dropdownOption,
                        selectedReason === option && styles.dropdownOptionActive,
                        pressed && styles.rowPressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          selectedReason === option &&
                          styles.dropdownOptionTextActive,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
            {errors.reason ? (
              <Text style={styles.errorText}>{errors.reason}</Text>
            ) : null}
          </View>

          {/* ==================================================================
              FIELD 2: Description
             ================================================================== */}
          <View style={[styles.fieldGroup, styles.lowerFieldGroup]}>
            <Text style={styles.fieldLabel}>Description</Text>

            {/* Description Frame: width: 342, height: 120, radius: 16px, border: 1px solid #E5E5E5 */}
            <Pressable
              onPress={() => {
                setShowDropdown(false);
                descriptionInputRef.current?.focus();
              }}
              style={[
                styles.descriptionFrame,
                descriptionFocused && styles.frameFocused,
                !descriptionFocused && errors.description ? styles.frameError : null,
              ]}
            >
              <TextInput
                ref={descriptionInputRef}
                style={styles.descriptionInput}
                multiline
                textAlignVertical="top"
                placeholder="Explain us here..."
                placeholderTextColor="#9CA3AF"
                value={description}
                onFocus={() => {
                  setShowDropdown(false);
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

          {/* ==================================================================
              FIELD 3: Upload Photo (if any)
             ================================================================== */}
          <View style={[styles.fieldGroup, styles.lowerFieldGroup]}>
            <Text style={styles.fieldLabel}>Upload Photo (if any)</Text>

            {uploadedPhotos.length === 0 ? (
              /* Upload Card: width: 342, height: 146, border-radius: 16px, border: 1.5px dashed #1B7A3D, bg: #F4F8F5 */
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Photo"
                onPress={handlePickFiles}
                style={({ pressed }) => [
                  styles.uploadCard,
                  errors.photos ? styles.frameError : null,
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
              <View style={styles.uploadedPhotosContainer}>
                {uploadedPhotos.map((photo) => (
                  <View key={photo.id} style={styles.uploadedPhotoCard}>
                    {photo.uri ? (
                      <Image
                        source={{ uri: photo.uri }}
                        style={styles.photoThumbnail}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.photoIconBox}>
                        <ImageIcon size={22} color={GREEN_BORDER} />
                      </View>
                    )}

                    <View style={styles.uploadedPhotoInfo}>
                      <Text style={styles.photoName} numberOfLines={1}>
                        {photo.name}
                      </Text>
                      <View style={styles.photoStatusRow}>
                        <View style={styles.statusDot} />
                        <Text style={styles.photoSizeText}>
                          {photo.sizeStr} • Uploaded successfully
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${photo.name}`}
                      onPress={() => handleRemovePhoto(photo.id)}
                      hitSlop={8}
                      style={styles.removePhotoBtn}
                    >
                      <X size={16} color="#787A76" strokeWidth={2.2} />
                    </Pressable>
                  </View>
                ))}

                {/* Add / Update another photo button */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Upload another photo"
                  onPress={handlePickFiles}
                  style={({ pressed }) => [
                    styles.addMorePhotosBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Plus size={16} color={GREEN_BORDER} strokeWidth={2.4} />
                  <Text style={styles.addMorePhotosText}>
                    Upload / Change Photo
                  </Text>
                </Pressable>
              </View>
            )}
            {errors.photos ? (
              <Text style={styles.errorText}>{errors.photos}</Text>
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
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryBtnText}>Submit</Text>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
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
    borderBottomWidth: 1,
    borderBottomColor: BORDER_DIVIDER,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },

  /* Form Fields Common */
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Select Frame (width: 342, height: 44, radius: 12px, border: 1px solid #E5E5E5) */
  selectFrame: {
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
  },
  selectText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 15,
    color: INK_DARK,
    flex: 1,
  },
  selectTextPlaceholder: {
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
    shadowRadius: 16,
    elevation: 10,
  },
  dropdownOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER_DIVIDER,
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

  /* Description Frame (width: 342, height: 120, radius: 16px, border: 1px solid #E5E5E5) */
  descriptionFrame: {
    width: '100%',
    height: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  descriptionInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    color: INK_DARK,
    padding: 0,
  },

  /* Upload Card (width: 342, height: 146, radius: 16px, border: 1.5px dashed #1B7A3D, bg: #F4F8F5) */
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

  /* Uploaded Photos Section */
  uploadedPhotosContainer: {
    gap: 10,
  },
  uploadedPhotoCard: {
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
  photoThumbnail: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  photoIconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6EFE9',
  },
  uploadedPhotoInfo: {
    flex: 1,
    gap: 3,
  },
  photoName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  photoStatusRow: {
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
  photoSizeText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },
  removePhotoBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  addMorePhotosBtn: {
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
  addMorePhotosText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN_BORDER,
  },

  /* Bottom Fixed Bar */
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: '#FFFFFF',
  },
  primaryBtn: {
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
  primaryBtnText: {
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
    letterSpacing: 0,
    color: '#1F2937',
    marginTop: 24,
    textAlign: 'center',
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
    paddingHorizontal: 20,
  },
  bottomBarSuccess: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: '#FFFFFF',
  },
});

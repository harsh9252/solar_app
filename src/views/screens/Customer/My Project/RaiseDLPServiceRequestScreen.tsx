import React, { useRef, useState } from 'react';
import {
  Keyboard,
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
  Check,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Upload,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';
const BORDER = '#E5E7EB';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const MANROPE_REGULAR_FONT = Platform.select({
  android: 'Manrope-Regular',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_SEMIBOLD_FONT = Platform.select({
  android: 'Manrope-SemiBold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

export type RaiseDLPServiceRequestScreenProps = {
  onBack?: () => void;
  onSubmitSuccess?: () => void;
  projectTitle?: string;
  projectId?: string;
};

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  type: 'image' | 'pdf';
}

const DLP_REASONS = [
  'Inverter malfunction / error code',
  'Solar panel defect / generation drop',
  'AC/DC wiring or Earthing problem',
  'Structural mounting / alignment defect',
  'Water leakage / roof penetrations',
  'Monitoring system / meter discrepancy',
  'Other workmanship issue',
];

export default function RaiseDLPServiceRequestScreen({
  onBack,
  onSubmitSuccess,
  projectTitle = 'Rooftop Solar',
  projectId: _projectId = 'ZBE-99201',
}: RaiseDLPServiceRequestScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [descriptionFocused, setDescriptionFocused] = useState(false);
  const descriptionInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    reason?: string;
    description?: string;
    evidence?: string;
  }>({});

  const handlePickDocument = async () => {
    try {
      const { pick, types } = await import(
        '@react-native-documents/picker'
      );
      const picked = await pick({
        type: [types.images, types.pdf],
        allowMultiSelection: true,
      });

      if (picked && picked.length > 0) {
        const newFiles: UploadedFile[] = picked.map((file, idx) => {
          const name = file.name ?? `evidence_${Date.now()}_${idx + 1}.jpg`;
          const isPdf =
            file.type?.includes('pdf') || name.toLowerCase().endsWith('.pdf');
          const sizeStr = file.size
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : '2.4 MB';
          return {
            id: `${Date.now()}_${idx}`,
            name,
            size: sizeStr,
            type: isPdf ? 'pdf' : 'image',
          };
        });
        setUploadedFiles((prev) => [...prev, ...newFiles]);
        setErrors((prev) => ({ ...prev, evidence: undefined }));
      }
    } catch {
      // Fallback sample file for preview / testing
      const id = Date.now().toString();
      const newFile: UploadedFile = {
        id,
        name: `supportive_evidence_${uploadedFiles.length + 1}.jpg`,
        size: '2.1 MB',
        type: 'image',
      };
      setUploadedFiles((prev) => [...prev, newFile]);
      setErrors((prev) => ({ ...prev, evidence: undefined }));
    }
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = () => {
    const nextErrors: {
      reason?: string;
      description?: string;
      evidence?: string;
    } = {};
    if (!selectedReason.trim()) {
      nextErrors.reason = 'Please select a report reason';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please describe the issue';
    }
    if (uploadedFiles.length === 0) {
      nextErrors.evidence = 'Please upload at least one photo or document';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setDropdownOpen(false);
      Keyboard.dismiss();
      return;
    }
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

        <View style={{ height: 20 }} />

        {/* Center Success Info */}
        <View style={styles.centerWrap}>
          <View style={styles.iconOuter}>
            <View style={styles.iconInner}>
              <Check size={36} color={GREEN} strokeWidth={3.5} />
            </View>
          </View>

          <Text style={styles.successTitle}>
            Service Request Submitted Successfully
          </Text>
          <Text style={styles.successSubtitle}>
            Your DLP service request has been submitted to the vendor and support
            team. We'll track resolution under your Defect Liability Period.
          </Text>
        </View>

        {/* Bottom Back Button */}
        <View style={styles.successBottom}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Project"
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
            <Text style={styles.submitBtnText}>Back to Project</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Raise DLP service requests.</Text>
          <Text style={styles.headerSubtitle}>{projectTitle}</Text>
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
            { paddingBottom: insets.bottom + 120 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Field 1: Report Reason */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Report Reason</Text>
            <View style={styles.selectWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select Report Reason"
                onPress={() => {
                  Keyboard.dismiss();
                  setDropdownOpen((prev) => !prev);
                }}
                style={({ pressed }) => [
                  styles.selectBox,
                  dropdownOpen && styles.selectBoxFocused,
                  !!errors.reason && styles.selectBoxError,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.selectText,
                    !selectedReason && styles.selectPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedReason || 'Select'}
                </Text>
                <ChevronDown
                  size={18}
                  color="#6B7280"
                  strokeWidth={2}
                  style={dropdownOpen ? styles.chevronRotated : undefined}
                />
              </Pressable>

              {dropdownOpen ? (
                <View style={styles.dropdownMenu}>
                  {DLP_REASONS.map((item, index) => {
                    const isSelected = selectedReason === item;
                    return (
                      <Pressable
                        key={item}
                        accessibilityRole="button"
                        onPress={() => {
                          setSelectedReason(item);
                          setErrors((prev) => ({ ...prev, reason: undefined }));
                          setDropdownOpen(false);
                        }}
                        style={({ pressed }) => [
                          styles.dropdownItem,
                          index === DLP_REASONS.length - 1 &&
                            styles.dropdownItemLast,
                          isSelected && styles.dropdownItemSelected,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            isSelected && styles.dropdownItemTextSelected,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
            {errors.reason ? (
              <Text style={styles.errorText}>{errors.reason}</Text>
            ) : null}
          </View>

          {/* Field 2: Description */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Description</Text>
            <Pressable
              onPress={() => {
                setDescriptionFocused(true);
                descriptionInputRef.current?.focus();
              }}
              style={[
                styles.descriptionBox,
                descriptionFocused && styles.descriptionBoxFocused,
                !!errors.description && styles.descriptionBoxError,
              ]}
            >
              <TextInput
                ref={descriptionInputRef}
                style={styles.textInput}
                multiline
                numberOfLines={5}
                placeholder="Explain us here..."
                placeholderTextColor="#9CA3AF"
                value={description}
                onFocus={() => setDescriptionFocused(true)}
                onBlur={() => setDescriptionFocused(false)}
                onEndEditing={() => setDescriptionFocused(false)}
                onChangeText={(text) => {
                  setDescription(text);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                textAlignVertical="top"
              />
            </Pressable>
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </View>

          {/* Field 3: Add Supportive Evidence */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Add Supportive Evidence</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tap to upload evidence"
              onPress={handlePickDocument}
              style={({ pressed }) => [
                styles.uploadDashedBox,
                !!errors.evidence && styles.uploadDashedBoxError,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.uploadIconCircle}>
                <Upload size={20} color={GREEN} strokeWidth={2.2} />
              </View>
              <Text style={styles.uploadMainText}>Tap to upload</Text>
              <Text style={styles.uploadSubText}>
                Supports PDF, JPG, PNG up to 10MB
              </Text>
            </Pressable>

            {/* Uploaded Files Chips */}
            {errors.evidence ? (
              <Text style={styles.errorText}>{errors.evidence}</Text>
            ) : null}

            {uploadedFiles.length > 0 && (
              <View style={styles.uploadedList}>
                {uploadedFiles.map((file) => (
                  <View key={file.id} style={styles.fileChip}>
                    <View style={styles.fileIconBox}>
                      {file.type === 'pdf' ? (
                        <FileText size={16} color="#D32F2F" />
                      ) : (
                        <ImageIcon size={16} color={GREEN} />
                      )}
                    </View>
                    <View style={styles.fileInfo}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Text style={styles.fileSize}>{file.size}</Text>
                    </View>
                    <Pressable
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${file.name}`}
                      onPress={() => handleRemoveFile(file.id)}
                      style={styles.removeBtn}
                    >
                      <X size={16} color="#6B7280" />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>

        {/* Bottom Submit Button */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 16) + 26 },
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
    opacity: 0.85,
  },

  /* Header */
  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: '#141414',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },

  /* Scroll Body */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 20,
  },

  /* Fields */
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#374151',
    includeFontPadding: false,
  },
  selectBox: {
    height: 50,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectBoxFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  selectBoxError: {
    borderColor: '#D32F2F',
  },
  selectWrap: {
    position: 'relative',
    zIndex: 20,
    elevation: 20,
  },
  errorText: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#D32F2F',
    includeFontPadding: false,
  },
  chevronRotated: {
    transform: [{ rotate: '180deg' }],
  },
  dropdownMenu: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 58,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 30,
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  dropdownItemSelected: {
    backgroundColor: '#F4F8F5',
  },
  dropdownItemText: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontSize: 14,
    color: INK,
  },
  dropdownItemTextSelected: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    color: GREEN,
  },
  selectText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    color: INK,
    flex: 1,
  },
  selectPlaceholder: {
    color: '#9CA3AF',
  },

  /* Description Box */
  descriptionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    minHeight: 130,
  },
  descriptionBoxFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  descriptionBoxError: {
    borderColor: '#D32F2F',
  },
  textInput: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: INK,
    minHeight: 100,
    padding: 0,
  },

  /* Supportive Evidence Upload */
  uploadDashedBoxError: {
    borderColor: '#D32F2F',
  },
  uploadDashedBox: {
    backgroundColor: '#F4F8F5',
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    paddingVertical: 26,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  uploadMainText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  uploadSubText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
    marginTop: 4,
  },

  /* Uploaded files */
  uploadedList: {
    gap: 8,
    marginTop: 6,
  },
  fileChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fileIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: INK,
  },
  fileSize: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11,
    color: MUTED,
  },
  removeBtn: {
    padding: 4,
  },

  /* Bottom Submit Bar */
  bottomBar: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 24,
    paddingTop: 8,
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

  /* Success Screen styles */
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
    width: '100%',
  },
  iconOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#E5F6EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  iconInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#C8ECCF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 26,
    color: INK,
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13.5,
    lineHeight: 20,
    color: MUTED,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  successBottom: {
    width: '100%',
    paddingBottom: 16,
  },
});

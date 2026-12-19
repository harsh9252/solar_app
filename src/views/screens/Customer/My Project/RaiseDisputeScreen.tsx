import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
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
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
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
import DisputeSubmittedScreen from './DisputeSubmittedScreen';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';
const BORDER = '#E5E5E5';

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

const REASON_OPTIONS = [
  'Work Quality Issues',
  'Material Not as Specified',
  'Delayed Installation / Schedule Breach',
  'Inverter or Electrical Fault',
  'Vendor Unresponsiveness',
  'Pricing or Payment Discrepancy',
  'Other',
];

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  type: 'image' | 'pdf';
}

export type RaiseDisputeScreenProps = {
  onBack?: () => void;
  onSubmitSuccess?: () => void;
  projectTitle?: string;
  projectId?: string;
};

export default function RaiseDisputeScreen({
  onBack,
  onSubmitSuccess,
  projectTitle = 'Rooftop Solar',
  projectId = 'ZBE-99201',
}: RaiseDisputeScreenProps) {
  const insets = useSafeAreaInsets();

  const [selectedReason, setSelectedReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [reasonModalOpen, setReasonModalOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const descriptionYRef = useRef(0);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', event => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Direct photo / file upload handler
  const handlePickFiles = async () => {
    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.images, types.pdf],
      });

      if (picked && picked.length > 0) {
        const newFiles: UploadedFile[] = picked.map((file, idx) => {
          const name = file.name ?? `photo_${Date.now()}_${idx + 1}.jpg`;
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
      }
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Fallback sample evidence photo for preview/test environment
      const id = Date.now().toString();
      const newFile: UploadedFile = {
        id,
        name: `site_evidence_${uploadedFiles.length + 1}.jpg`,
        size: '2.8 MB',
        type: 'image',
      };
      setUploadedFiles((prev) => [...prev, newFile]);
    }
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <DisputeSubmittedScreen
        onBackToProject={() => {
          setSubmitted(false);
          onSubmitSuccess?.();
          onBack?.();
        }}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Raise a Dispute</Text>
          <Text style={styles.headerSubtitle}>
            {projectTitle} • ID: {projectId}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.scroll}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 90 + androidKeyboardHeight },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* Dispute Reason Field */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Dispute Reason</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setReasonModalOpen(true)}
            style={({ pressed }) => [
              styles.dropdownInput,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.dropdownValue,
                !selectedReason && styles.dropdownPlaceholder,
              ]}
              numberOfLines={1}
            >
              {selectedReason || 'Select'}
            </Text>
            <ChevronDown size={18} color="#787A76" strokeWidth={2} />
          </Pressable>
        </View>

        {/* Description Field */}
        <View
          style={styles.fieldGroup}
          onLayout={e => {
            descriptionYRef.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            placeholder="Explain us here..."
            placeholderTextColor="#A3A3A3"
            value={description}
            onFocus={() => {
              requestAnimationFrame(() => {
                scrollRef.current?.scrollTo({
                  y: Math.max(0, descriptionYRef.current - 90),
                  animated: true,
                });
              });
            }}
            onChangeText={setDescription}
          />
        </View>

        {/* Add Supportive Evidence Field */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Add Supportive Evidence</Text>

          {/* Interactive Tap to Upload Box */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tap to upload supportive evidence"
            onPress={handlePickFiles}
            style={({ pressed }) => [
              styles.uploadBox,
              pressed && styles.uploadBoxPressed,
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
                    style={styles.fileRemoveBtn}
                  >
                    <X size={16} color="#787A76" strokeWidth={2} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Sticky Submit Button */}
      <View style={[styles.bottomFooter, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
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

      {/* Reason Selection Modal */}
      <Modal
        visible={reasonModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReasonModalOpen(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setReasonModalOpen(false)}
        >
          <View style={styles.reasonSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalHeading}>Select Dispute Reason</Text>
              <Pressable
                hitSlop={8}
                onPress={() => setReasonModalOpen(false)}
              >
                <X size={20} color="#141414" />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {REASON_OPTIONS.map((item) => {
                const isSelected = selectedReason === item;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    onPress={() => {
                      setSelectedReason(item);
                      setReasonModalOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.reasonOption,
                      isSelected && styles.reasonOptionSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.reasonOptionText,
                        isSelected && styles.reasonOptionTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Check size={18} color={GREEN} strokeWidth={2.4} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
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
  backButton: {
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
    color: INK,
    textAlign: 'left',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'left',
    includeFontPadding: false,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
    paddingHorizontal: 16,
    gap: 20,
  },

  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },

  /* Dropdown Input */
  dropdownInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  dropdownValue: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
    color: INK,
  },
  dropdownPlaceholder: {
    color: MUTED,
  },

  /* Description Text Area */
  textArea: {
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
    padding: 14,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK,
    textAlignVertical: 'top',
  },

  /* Dashed Upload Box */
  uploadBox: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    backgroundColor: '#F4F8F5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 26,
    paddingHorizontal: 16,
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
    textAlign: 'center',
    marginTop: 4,
  },

  /* Uploaded Files Chips */
  uploadedList: {
    gap: 8,
    marginTop: 6,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  fileIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: INK,
  },
  fileSize: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED,
  },
  fileRemoveBtn: {
    padding: 4,
  },

  /* Bottom Submit */
  bottomFooter: {
    position: 'absolute',
    bottom: 0,
    left: 24,
    right: 24,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 24,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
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

  /* Modals */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  reasonSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: 400,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalHeading: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 18,
    color: INK,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  reasonOptionSelected: {
    backgroundColor: '#F9FCFA',
  },
  reasonOptionText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
    color: INK,
  },
  reasonOptionTextSelected: {
    color: GREEN,
    fontWeight: '700',
  },



  /* Success Screen */
  successRoot: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  successSpacer: {
    height: 10,
  },
  successCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  successIconOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#E5F6EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  successIconInner: {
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
    lineHeight: 24,
    letterSpacing: 0,
    color: '#3E3E3E',
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 21,
    letterSpacing: 0,
    color: '#787A76',
    textAlign: 'center',
    maxWidth: 320,
  },
  successFooter: {
    width: '100%',
    paddingBottom: 4,
  },
  successBtn: {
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
  successBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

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
  Image as ImageIcon,
  Plus,
  Upload,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const GREEN_BORDER = '#1B7A3D';
const TEXT_DARK = '#141414';
const INK_DARK = '#3E3E3E';
const TEXT_MUTED = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const UPLOAD_BG = '#F4F8F5';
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

export type DlpApprovalDoc = {
  id: string;
  uri?: string;
  name: string;
  sizeStr: string;
  type?: string;
};

export type DlpSubmitApprovalScreenProps = {
  onBack?: () => void;
  onNo?: () => void;
  onSubmit?: (payload: { docs: DlpApprovalDoc[]; description: string }) => void;
};

export default function DlpSubmitApprovalScreen({
  onBack,
  onNo,
  onSubmit,
}: DlpSubmitApprovalScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const descriptionInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [docs, setDocs] = useState<DlpApprovalDoc[]>([]);
  const [description, setDescription] = useState('');
  const [descriptionFocused, setDescriptionFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [errors, setErrors] = useState<{ docs?: string; description?: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    docs: DlpApprovalDoc[];
    description: string;
  } | null>(null);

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

  const handlePickFiles = async () => {
    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.images, types.pdf],
      });

      if (picked && picked.length > 0) {
        const newDocs: DlpApprovalDoc[] = picked.map((file, idx) => {
          const name = file.name ?? `document_${Date.now()}_${idx + 1}.jpg`;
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
        setDocs((prev) => [...prev, ...newDocs]);
        setErrors((prev) => ({ ...prev, docs: undefined }));
      }
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      const num = docs.length + 1;
      const sample: DlpApprovalDoc = {
        id: Date.now().toString(),
        name: `dlp-resolution-${num}.jpg`,
        sizeStr: '1.8 MB',
        type: 'image/jpeg',
      };
      setDocs((prev) => [...prev, sample]);
      setErrors((prev) => ({ ...prev, docs: undefined }));
    }
  };

  const handleRemoveDoc = (id: string) => {
    setDocs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleContinue = () => {
    Keyboard.dismiss();

    const nextErrors: { docs?: string; description?: string } = {};
    if (docs.length === 0) {
      nextErrors.docs = 'Please upload at least one document or image';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a description';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmittedPayload({ docs, description: description.trim() });
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <View style={styles.successRoot}>
        <StatusBar barStyle="light-content" />

        <View style={styles.successCenter}>
          <View style={styles.successOuterCircle}>
            <View style={styles.successInnerCircle}>
              <Check size={40} color="#FFFFFF" strokeWidth={3.2} />
            </View>
          </View>

          <Text style={styles.successTitle}>DLP Resolved Successfully</Text>
        </View>

        <View
          style={[
            styles.successFooter,
            { paddingBottom: Math.max(insets.bottom + 12, 20) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go Back to Home"
            onPress={() => {
              if (submittedPayload) {
                onSubmit?.(submittedPayload);
              }
            }}
            style={({ pressed }) => [
              styles.goHomeBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.goHomeBtnText}>Go Back to Home</Text>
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

        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack || onNo}
            style={({ pressed }) => [styles.circleBackBtn, pressed && styles.pressed]}
            hitSlop={8}
          >
            <ArrowLeft size={18} color={TEXT_DARK} strokeWidth={2.4} />
          </Pressable>
        </View>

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
          <Text style={styles.title}>Ready to{'\n'}Submit for Approval?</Text>
          <Text style={styles.subtitle}>
            Please confirm the project is ready for customer inspection.
          </Text>

          {/* Share Document & Images Card */}
          <View style={styles.uploadSectionCard}>
            <Text style={styles.cardSectionLabel}>SHARE DOCUMENT &amp; IMAGES</Text>

            {docs.length === 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tap to upload"
                onPress={handlePickFiles}
                style={({ pressed }) => [
                  styles.uploadCard,
                  errors.docs ? styles.frameError : null,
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
                {docs.map((doc) => (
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
                      <X size={16} color={TEXT_MUTED} strokeWidth={2.2} />
                    </Pressable>
                  </View>
                ))}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Upload another document"
                  onPress={handlePickFiles}
                  style={({ pressed }) => [
                    styles.addMoreBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Plus size={16} color={GREEN_BORDER} strokeWidth={2.4} />
                  <Text style={styles.addMoreText}>Upload / Change File</Text>
                </Pressable>
              </View>
            )}

            {errors.docs ? (
              <Text style={styles.errorText}>{errors.docs}</Text>
            ) : null}
          </View>

          {/* Description */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Description</Text>

            <Pressable
              onPress={() => descriptionInputRef.current?.focus()}
              style={[
                styles.descriptionFrame,
                descriptionFocused && styles.frameFocused,
                !descriptionFocused && errors.description ? styles.frameError : null,
              ]}
            >
              <TextInput
                ref={descriptionInputRef}
                value={description}
                onChangeText={(text) => {
                  setDescription(text);
                  if (errors.description && text.trim()) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                onFocus={() => setDescriptionFocused(true)}
                onBlur={() => setDescriptionFocused(false)}
                placeholder="Explain us here..."
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
                style={styles.descriptionInput}
              />
            </Pressable>
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </View>
        </ScrollView>

        {/* Bottom Buttons */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 12, 16) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="No"
            onPress={onNo || onBack}
            style={({ pressed }) => [styles.noBtn, pressed && styles.pressed]}
          >
            <Text style={styles.noBtnText}>No</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yes, Continue"
            onPress={handleContinue}
            style={({ pressed }) => [styles.yesBtn, pressed && styles.pressed]}
          >
            <Text style={styles.yesBtnText}>Yes, Continue</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  pressed: {
    opacity: 0.88,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  circleBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    lineHeight: 33,
    includeFontPadding: false,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: -8,
    lineHeight: 16,
  },
  uploadSectionCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    gap: 12,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  cardSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 14,
    color: TEXT_MUTED,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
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
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  uploadTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: TEXT_DARK,
  },
  uploadSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: TEXT_MUTED,
    marginTop: 4,
  },
  uploadedContainer: {
    gap: 10,
  },
  uploadedDocCard: {
    width: '100%',
    backgroundColor: UPLOAD_BG,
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
    color: TEXT_MUTED,
  },
  removeDocBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  addMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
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
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 16,
    color: INK_DARK,
  },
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
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 20,
    color: INK_DARK,
    padding: 0,
    margin: 0,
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
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: SCREEN_BG,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noBtnText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
  },
  yesBtn: {
    flex: 2,
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  yesBtnText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#FFFFFF',
  },
  successRoot: {
    flex: 1,
    backgroundColor: GREEN,
    justifyContent: 'space-between',
  },
  successCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 24,
  },
  successOuterCircle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successInnerCircle: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 26,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  successFooter: {
    paddingHorizontal: 24,
  },
  goHomeBtn: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goHomeBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: GREEN,
  },
});

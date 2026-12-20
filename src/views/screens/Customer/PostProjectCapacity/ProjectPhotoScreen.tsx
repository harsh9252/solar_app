import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  FileText,
  Upload,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  deleteRequirementFile,
  getRequirementActionErrorMessage,
  MAX_ELECTRICITY_BILLS,
  MAX_REQUIREMENT_PHOTOS,
  REQUIREMENT_FILE_MAX_BYTES,
  RequirementDraftFile,
} from '../../../../api/requirements';
import { inferMimeType } from '../../../../api/upload';
import { useSettings } from '../../../../controllers/SettingsContext';
import { formatINR } from '../../../../utils/format';
import AuthImage from '../../../components/common/AuthImage';
import StatusBanner from '../../../components/common/StatusBanner';
import {
  POST_REQUIREMENT_HEADER_BOTTOM,
  POST_REQUIREMENT_HEADER_TITLE,
  POST_REQUIREMENT_HEADER_TOP,
  POST_REQUIREMENT_HEADING,
  POST_REQUIREMENT_INPUT_FOCUSED,
  POST_REQUIREMENT_PROGRESS_TRACK,
  PostRequirementBackButton,
  useKeyboardBottomScroll,
} from './postRequirementShared';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#9A9A9A';
const PAGE = 20;

export type ProjectPhotoSelection = {
  files: string[];
  photos: RequirementDraftFile[];
  electricityBills: RequirementDraftFile[];
  notes: string;
};

type ProjectPhotoScreenProps = {
  headerTitle?: string;
  capacityKnown?: boolean;
  requirementId?: string;
  initialPhotos?: RequirementDraftFile[];
  initialBills?: RequirementDraftFile[];
  initialNotes?: string;
  externalErrors?: {
    photos?: string;
    electricityBills?: string;
    notes?: string;
  };
  bannerMessage?: string | null;
  onDismissBanner?: () => void;
  onDraftChange?: (selection: {
    photos: RequirementDraftFile[];
    electricityBills: RequirementDraftFile[];
    notes: string;
  }) => void;
  onBack?: () => void;
  onContinue?: (selection: ProjectPhotoSelection) => void;
};

function formatFileSize(bytes?: number) {
  if (!bytes) {
    return 'Ready to upload';
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function isSupportedFile(name: string, mimeType: string | null) {
  if (mimeType === 'application/pdf') {
    return true;
  }
  if (mimeType && mimeType.startsWith('image/')) {
    return true;
  }
  const lower = name.toLowerCase();
  return (
    lower.endsWith('.pdf') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp')
  );
}

function isImageFile(file: RequirementDraftFile): boolean {
  if (file.type?.startsWith('image/')) return true;
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp')
  );
}

export default function ProjectPhotoScreen({
  headerTitle = 'Post Requirement',
  capacityKnown = true,
  requirementId,
  initialPhotos,
  initialBills,
  initialNotes = '',
  externalErrors,
  bannerMessage,
  onDismissBanner,
  onDraftChange,
  onBack,
  onContinue,
}: ProjectPhotoScreenProps) {
  const insets = useSafeAreaInsets();
  const { capacity_estimation_fee } = useSettings();
  const notesInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [files, setFiles] = useState<RequirementDraftFile[]>(initialPhotos ?? []);
  const [bills, setBills] = useState<RequirementDraftFile[]>(initialBills ?? []);
  const [notes, setNotes] = useState(initialNotes);
  const [notesFocused, setNotesFocused] = useState(false);
  const [fileError, setFileError] = useState<string | undefined>(undefined);
  const [billError, setBillError] = useState<string | undefined>(undefined);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  useEffect(() => {
    if (initialPhotos) setFiles(initialPhotos);
  }, [initialPhotos]);

  useEffect(() => {
    if (initialBills) setBills(initialBills);
  }, [initialBills]);

  useEffect(() => {
    setNotes(initialNotes ?? '');
  }, [initialNotes]);

  useEffect(() => {
    if (externalErrors?.photos) setFileError(externalErrors.photos);
    if (externalErrors?.electricityBills) {
      setBillError(externalErrors.electricityBills);
    }
  }, [externalErrors]);

  const emitDraft = (
    nextPhotos = files,
    nextBills = bills,
    nextNotes = notes,
  ) => {
    onDraftChange?.({
      photos: nextPhotos,
      electricityBills: nextBills,
      notes: nextNotes,
    });
  };

  const handleContinue = () => {
    let hasError = false;
    if (files.length === 0) {
      setFileError('Please upload at least one roof or site photograph');
      hasError = true;
    }
    if (!capacityKnown && bills.length === 0) {
      setBillError('Please upload 3 to 6 months of electricity bills');
      hasError = true;
    }
    if (hasError) return;

    onContinue?.({
      files: files.map(file => file.uri),
      photos: files,
      electricityBills: bills,
      notes: notes.trim(),
    });
  };

  const {
    scrollRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  } = useKeyboardBottomScroll();

  const handlePickFor = async (target: 'photos' | 'bills') => {
    const currentList = target === 'photos' ? files : bills;
    const maxAllowed =
      target === 'photos' ? MAX_REQUIREMENT_PHOTOS : MAX_ELECTRICITY_BILLS;
    if (currentList.length >= maxAllowed) {
      Alert.alert(
        'Limit reached',
        `Maximum ${maxAllowed} ${target === 'photos' ? 'photos' : 'electricity bills'} allowed.`,
      );
      return;
    }

    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.pdf, types.images],
      });

      const accepted: RequirementDraftFile[] = [];
      const rejected: string[] = [];

      picked.forEach((file, idx) => {
        const name = file.name ?? `file_${Date.now()}_${idx}`;
        const mime = inferMimeType(name, file.type);
        if (!isSupportedFile(name, mime)) {
          rejected.push(`${name} — unsupported file type`);
          return;
        }
        if (file.size != null && file.size > REQUIREMENT_FILE_MAX_BYTES) {
          rejected.push(`${name} — larger than 10MB`);
          return;
        }
        accepted.push({
          uri: file.uri,
          name,
          type: mime,
          size: file.size ?? undefined,
          category: target === 'photos' ? 'photo' : 'electricity_bill',
        });
      });

      if (accepted.length > 0) {
        const existingUris = new Set(currentList.map(item => item.uri));
        const merged = [
          ...currentList,
          ...accepted.filter(item => !existingUris.has(item.uri)),
        ].slice(0, maxAllowed);

        if (target === 'photos') {
          setFileError(undefined);
          setFiles(merged);
          emitDraft(merged, bills, notes);
        } else {
          setBillError(undefined);
          setBills(merged);
          emitDraft(files, merged, notes);
        }

        if (currentList.length + accepted.length > maxAllowed) {
          Alert.alert(
            'Limit reached',
            `Only ${maxAllowed} ${target === 'photos' ? 'photos' : 'electricity bills'} can be attached.`,
          );
        }
      }

      if (rejected.length > 0) {
        Alert.alert(
          'Some files were not added',
          `${rejected.join('\n')}\n\nSupported: PDF, JPG, PNG up to 10MB.`,
        );
      }
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      Alert.alert(
        'Upload failed',
        'Could not open the file picker. Please try again.',
      );
    }
  };

  const removeFile = async (
    target: 'photos' | 'bills',
    file: RequirementDraftFile,
  ) => {
    if (deletingKey) return;
    if (file.isExisting && file.id && requirementId) {
      setDeletingKey(file.id);
      try {
        await deleteRequirementFile(requirementId, file.id);
      } catch (err) {
        Alert.alert('Delete File', getRequirementActionErrorMessage(err));
        setDeletingKey(null);
        return;
      }
      setDeletingKey(null);
    }

    if (target === 'photos') {
      const next = files.filter(item => item.uri !== file.uri);
      setFiles(next);
      emitDraft(next, bills, notes);
    } else {
      const next = bills.filter(item => item.uri !== file.uri);
      setBills(next);
      emitDraft(files, next, notes);
    }
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= files.length) return;
    const next = [...files];
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;
    setFiles(next);
    emitDraft(next, bills, notes);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={handleRootLayout}
      style={[
        styles.root,
        Platform.OS === 'android' &&
          androidKeyboardInset > 0 && { paddingBottom: androidKeyboardInset },
      ]}
    >
      <StatusBar barStyle="dark-content" />
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + POST_REQUIREMENT_HEADER_TOP },
        ]}
      >
        <PostRequirementBackButton onPress={onBack} style={styles.backButton} />
        <Text style={styles.headerTitle}>{headerTitle}</Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepText}>Step 4 of 4</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          notesFocused && styles.scrollContentFocused,
        ]}
        keyboardShouldPersistTaps="handled"
        scrollEnabled
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      >
        {bannerMessage ? (
          <StatusBanner
            message={bannerMessage}
            variant="error"
            onDismiss={onDismissBanner}
            style={{ marginBottom: 12 }}
          />
        ) : null}

        <Text style={styles.heading}>About your project</Text>

        <Text style={styles.label}>
          UPLOAD ROOF OR SITE PHOTOGRAPHS ({files.length}/{MAX_REQUIREMENT_PHOTOS})
        </Text>
        <Pressable
          accessibilityLabel="Tap to upload files"
          accessibilityRole="button"
          onPress={() => handlePickFor('photos')}
          style={({ pressed }) => [
            styles.uploadCard,
            !!fileError && styles.uploadCardError,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.uploadIcon}>
            <Upload size={20} color={GREEN} strokeWidth={2.2} />
          </View>
          <Text style={styles.uploadTitle}>Tap to upload</Text>
          <Text style={styles.uploadHint}>
            Supports PDF, JPG, PNG up to 10MB (max {MAX_REQUIREMENT_PHOTOS})
          </Text>
          {files.length > 0 ? (
            <Text style={styles.uploadCount}>
              {files.length} file{files.length > 1 ? 's' : ''} selected
            </Text>
          ) : null}
        </Pressable>
        {fileError ? <Text style={styles.errorText}>{fileError}</Text> : null}

        {files.length > 0 ? (
          <View style={styles.fileList}>
            {files.map((file, index) => {
              const showImage = isImageFile(file);
              const isDeleting = Boolean(file.id && deletingKey === file.id);
              return (
                <View key={file.id || file.uri} style={styles.fileRow}>
                  {showImage ? (
                    file.isExisting ? (
                      <AuthImage
                        source={{ uri: file.uri }}
                        style={styles.fileThumb}
                        resizeMode="cover"
                      />
                    ) : (
                      <Image
                        source={{ uri: file.uri }}
                        style={styles.fileThumb}
                        resizeMode="cover"
                      />
                    )
                  ) : (
                    <View style={styles.fileIcon}>
                      <FileText size={15} color={GREEN} strokeWidth={2} />
                    </View>
                  )}
                  <View style={styles.fileCopy}>
                    <Text numberOfLines={1} style={styles.fileName}>
                      {file.name}
                    </Text>
                    <Text style={styles.fileMeta}>
                      {formatFileSize(file.size)} ·{' '}
                      {file.isExisting ? 'Uploaded' : 'Ready to upload'}
                    </Text>
                  </View>
                  {files.length > 1 ? (
                    <View style={styles.reorderGroup}>
                      <Pressable
                        accessibilityLabel={`Move ${file.name} up`}
                        accessibilityRole="button"
                        disabled={index === 0}
                        hitSlop={6}
                        onPress={() => movePhoto(index, -1)}
                        style={[
                          styles.reorderBtn,
                          index === 0 && styles.reorderBtnDisabled,
                        ]}
                      >
                        <ArrowUp size={13} color={MUTED} strokeWidth={2.2} />
                      </Pressable>
                      <Pressable
                        accessibilityLabel={`Move ${file.name} down`}
                        accessibilityRole="button"
                        disabled={index === files.length - 1}
                        hitSlop={6}
                        onPress={() => movePhoto(index, 1)}
                        style={[
                          styles.reorderBtn,
                          index === files.length - 1 && styles.reorderBtnDisabled,
                        ]}
                      >
                        <ArrowDown size={13} color={MUTED} strokeWidth={2.2} />
                      </Pressable>
                    </View>
                  ) : null}
                  <Pressable
                    accessibilityLabel={`Remove ${file.name}`}
                    accessibilityRole="button"
                    disabled={isDeleting}
                    hitSlop={8}
                    onPress={() => removeFile('photos', file)}
                    style={({ pressed }) => [
                      styles.removeButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    {isDeleting ? (
                      <ActivityIndicator size="small" color={MUTED} />
                    ) : (
                      <X size={14} color={MUTED} strokeWidth={2.2} />
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        ) : null}

        {!capacityKnown ? (
          <View style={styles.billsBlock}>
            <Text style={[styles.label, styles.notesLabel]}>
              ELECTRICITY BILLS (3–6 MONTHS) ({bills.length}/{MAX_ELECTRICITY_BILLS})
            </Text>
            {capacity_estimation_fee !== null ? (
              <Text style={styles.feeHint}>
                {formatINR(capacity_estimation_fee)} will be charged for capacity
                estimation (status: pending).
              </Text>
            ) : null}
            <Pressable
              accessibilityLabel="Tap to upload electricity bills"
              accessibilityRole="button"
              onPress={() => handlePickFor('bills')}
              style={({ pressed }) => [
                styles.uploadCard,
                !!billError && styles.uploadCardError,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.uploadIcon}>
                <Upload size={20} color={GREEN} strokeWidth={2.2} />
              </View>
              <Text style={styles.uploadTitle}>Upload electricity bills</Text>
              <Text style={styles.uploadHint}>
                3 to 6 months bills (PDF, JPG, PNG up to 10MB)
              </Text>
              {bills.length > 0 ? (
                <Text style={styles.uploadCount}>
                  {bills.length} bill{bills.length > 1 ? 's' : ''} selected
                </Text>
              ) : null}
            </Pressable>
            {billError ? <Text style={styles.errorText}>{billError}</Text> : null}

            {bills.length > 0 ? (
              <View style={styles.fileList}>
                {bills.map(bill => {
                  const showImage = isImageFile(bill);
                  const isDeleting = Boolean(bill.id && deletingKey === bill.id);
                  return (
                    <View key={bill.id || bill.uri} style={styles.fileRow}>
                      {showImage ? (
                        bill.isExisting ? (
                          <AuthImage
                            source={{ uri: bill.uri }}
                            style={styles.fileThumb}
                            resizeMode="cover"
                          />
                        ) : (
                          <Image
                            source={{ uri: bill.uri }}
                            style={styles.fileThumb}
                            resizeMode="cover"
                          />
                        )
                      ) : (
                        <View style={styles.fileIcon}>
                          <FileText size={15} color={GREEN} strokeWidth={2} />
                        </View>
                      )}
                      <View style={styles.fileCopy}>
                        <Text numberOfLines={1} style={styles.fileName}>
                          {bill.name}
                        </Text>
                        <Text style={styles.fileMeta}>
                          {formatFileSize(bill.size)} · Electricity bill
                        </Text>
                      </View>
                      <Pressable
                        accessibilityLabel={`Remove ${bill.name}`}
                        accessibilityRole="button"
                        disabled={isDeleting}
                        hitSlop={8}
                        onPress={() => removeFile('bills', bill)}
                        style={({ pressed }) => [
                          styles.removeButton,
                          pressed && styles.pressed,
                        ]}
                      >
                        {isDeleting ? (
                          <ActivityIndicator size="small" color={MUTED} />
                        ) : (
                          <X size={14} color={MUTED} strokeWidth={2.2} />
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>
        ) : null}

        <Text style={[styles.label, styles.notesLabel]}>ADDITIONAL NOTES</Text>
        <Pressable
          accessibilityLabel="Additional notes"
          onPress={() => notesInputRef.current?.focus()}
          style={[styles.notesCard, notesFocused && styles.notesCardFocused]}
        >
          <TextInput
            ref={notesInputRef}
            accessibilityLabel="Additional notes"
            autoComplete="off"
            importantForAutofill="no"
            multiline
            onBlur={() => setNotesFocused(false)}
            onChangeText={val => {
              setNotes(val);
              emitDraft(files, bills, val);
            }}
            onContentSizeChange={() => {
              if (notesFocused) {
                scheduleScrollToBottom(40);
              }
            }}
            onFocus={() => {
              setNotesFocused(true);
              scheduleScrollToBottom();
            }}
            placeholder="Add any specific notes or roof conditions (optional)"
            placeholderTextColor={MUTED}
            style={styles.notesInput}
            textAlignVertical="top"
            underlineColorAndroid="transparent"
            value={notes}
          />
        </Pressable>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + 12 },
          androidKeyboardInset > 0 && styles.footerKeyboardOpen,
        ]}
      >
        <Pressable
          accessibilityLabel="Continue"
          accessibilityRole="button"
          onPress={handleContinue}
          style={({ pressed }) => [styles.continueButton, pressed && styles.pressed]}
        >
          <Text style={styles.continueText}>Continue</Text>
          <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  pressed: { opacity: 0.85 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PAGE,
    paddingBottom: POST_REQUIREMENT_HEADER_BOTTOM,
  },
  backButton: {
    position: 'absolute',
    left: PAGE,
    bottom: POST_REQUIREMENT_HEADER_BOTTOM - 1,
  },
  headerTitle: POST_REQUIREMENT_HEADER_TITLE,

  progressSection: {
    paddingHorizontal: PAGE,
    gap: 6,
    paddingBottom: 4,
  },
  progressTrack: POST_REQUIREMENT_PROGRESS_TRACK,
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#007E3E',
  },
  stepText: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    textAlign: 'right',
  },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: PAGE, paddingTop: 16, paddingBottom: 20 },
  scrollContentFocused: { paddingBottom: 28 },

  heading: POST_REQUIREMENT_HEADING,

  label: {
    marginTop: 22,
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  feeHint: {
    marginTop: 6,
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '600',
  },
  billsBlock: {
    marginTop: 4,
  },

  uploadCard: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 26,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    backgroundColor: '#F4F8F5',
  },
  uploadIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D2E4E0',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  uploadTitle: {
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
  },
  uploadHint: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  uploadCount: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
  },

  fileList: { marginTop: 12, gap: 8 },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
  },
  fileThumb: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  fileIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF6EE',
  },
  fileCopy: { flex: 1, gap: 2 },
  fileName: {
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '700',
  },
  fileMeta: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 10.5,
    fontWeight: '400',
  },
  reorderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reorderBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderBtnDisabled: {
    opacity: 0.35,
  },
  removeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notesLabel: { marginTop: 24 },
  notesCard: {
    height: 110,
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2ECE6',
    backgroundColor: '#FFFFFF',
  },
  notesCardFocused: POST_REQUIREMENT_INPUT_FOCUSED,
  notesInput: {
    flex: 1,
    padding: 0,
    backgroundColor: '#FFFFFF',
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },

  footer: {
    paddingHorizontal: PAGE,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  footerKeyboardOpen: {
    paddingBottom: 12,
  },
  uploadCardError: {
    borderColor: '#D92D20',
  },
  errorText: {
    marginTop: 6,
    color: '#D92D20',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  continueButton: {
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
  continueText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

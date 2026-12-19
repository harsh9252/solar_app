import React, { useRef, useState } from 'react';
import {
  Alert,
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
  ArrowRight,
  FileText,
  Upload,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
const MAX_FILE_SIZE = 10 * 1024 * 1024;

type UploadedFile = {
  uri: string;
  name: string;
  size: number;
};

export type ProjectPhotoSelection = {
  files: string[];
  notes: string;
};

type ProjectPhotoScreenProps = {
  headerTitle?: string;
  onBack?: () => void;
  onContinue?: (selection: ProjectPhotoSelection) => void;
};

function formatFileSize(bytes: number) {
  if (!bytes) {
    return 'Unknown size';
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
    lower.endsWith('.png')
  );
}

export default function ProjectPhotoScreen({
  headerTitle = 'Post Requirement',
  onBack,
  onContinue,
}: ProjectPhotoScreenProps) {
  const insets = useSafeAreaInsets();
  const notesInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [notes, setNotes] = useState('');
  const [notesFocused, setNotesFocused] = useState(false);
  const [fileError, setFileError] = useState<string | undefined>(undefined);

  const handleContinue = () => {
    if (files.length === 0) {
      setFileError('Please upload at least one photo or document');
      return;
    }
    onContinue?.({
      files: files.map(file => file.uri),
      notes: notes.trim(),
    });
  };
  const {
    scrollRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  } = useKeyboardBottomScroll();

  const handlePickFiles = async () => {
    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.pdf, types.images],
      });

      const accepted: UploadedFile[] = [];
      const rejected: string[] = [];

      picked.forEach(file => {
        const name = file.name ?? 'Unnamed file';
        if (!isSupportedFile(name, file.type)) {
          rejected.push(`${name} — unsupported file type`);
          return;
        }
        if (file.size != null && file.size > MAX_FILE_SIZE) {
          rejected.push(`${name} — larger than 10MB`);
          return;
        }
        accepted.push({ uri: file.uri, name, size: file.size ?? 0 });
      });

      if (accepted.length > 0) {
        setFileError(undefined);
        setFiles(current => {
          const existing = new Set(current.map(file => file.uri));
          return [...current, ...accepted.filter(file => !existing.has(file.uri))];
        });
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

  const removeFile = (uri: string) => {
    setFiles(current => current.filter(file => file.uri !== uri));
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
        <Text style={styles.heading}>About your project</Text>

        <Text style={styles.label}>UPLOAD ROOF OR SITE PHOTOGRAPHS</Text>
        <Pressable
          accessibilityLabel="Tap to upload files"
          accessibilityRole="button"
          onPress={handlePickFiles}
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
            Supports PDF, JPG, PNG up to 10MB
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
            {files.map(file => (
              <View key={file.uri} style={styles.fileRow}>
                <View style={styles.fileIcon}>
                  <FileText size={15} color={GREEN} strokeWidth={2} />
                </View>
                <View style={styles.fileCopy}>
                  <Text numberOfLines={1} style={styles.fileName}>
                    {file.name}
                  </Text>
                  <Text style={styles.fileMeta}>
                    {formatFileSize(file.size)} · Uploaded successfully
                  </Text>
                </View>
                <Pressable
                  accessibilityLabel={`Remove ${file.name}`}
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => removeFile(file.uri)}
                  style={({ pressed }) => [
                    styles.removeButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <X size={14} color={MUTED} strokeWidth={2.2} />
                </Pressable>
              </View>
            ))}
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
            onChangeText={setNotes}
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
  fileIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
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

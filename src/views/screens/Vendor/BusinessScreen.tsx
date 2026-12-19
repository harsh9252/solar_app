import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react-native';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';

const GREEN = '#007E3E';
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type KycDoc = {
  uri: string;
  name: string;
  size: number | null;
};

type DocKey = 'gst' | 'pan';

function formatSize(bytes: number | null) {
  if (bytes == null || bytes <= 0) {
    return '';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function docMeta(doc: KycDoc) {
  const size = formatSize(doc.size);
  return size ? `${size} · Uploaded successfully` : 'Uploaded successfully';
}

type FileRowProps = {
  doc: KycDoc;
  label: string;
  onRemove: () => void;
};

function FileRow({ doc, label, onRemove }: FileRowProps) {
  return (
    <View style={styles.fileRow}>
      <View style={styles.fileIcon}>
        <FileText size={16} color={GREEN} strokeWidth={2} />
      </View>
      <View style={styles.fileCopy}>
        <Text style={styles.fileName} numberOfLines={1}>
          {doc.name}
        </Text>
        <Text style={styles.fileMeta}>{docMeta(doc)}</Text>
      </View>
      <Pressable
        accessibilityLabel={`Remove ${label}`}
        accessibilityRole="button"
        hitSlop={8}
        onPress={onRemove}
        style={({ pressed }) => (pressed ? styles.pressed : null)}
      >
        <Trash2 size={18} color="#3E3E3E" strokeWidth={1.8} />
      </Pressable>
    </View>
  );
}

type UploadBoxProps = {
  label: string;
  onPress: () => void;
};

function UploadBox({ label, onPress }: UploadBoxProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.uploadBox, pressed && styles.pressed]}
    >
      <View style={styles.uploadIconCircle}>
        <Upload size={20} color={GREEN} strokeWidth={2.2} />
      </View>
      <Text style={styles.uploadTitle}>Tap to upload</Text>
      <Text style={styles.uploadHint}>Supports PDF, JPG, PNG up to 10MB</Text>
    </Pressable>
  );
}

type BusinessScreenProps = {
  onContinue?: () => void;
  onBack?: () => void;
};

export default function BusinessScreen({ onContinue, onBack }: BusinessScreenProps) {
  const [docs, setDocs] = useState<Record<DocKey, KycDoc | null>>({
    gst: {
      uri: '',
      name: 'GST_Certificate_2026.pdf',
      size: 1468006,
    },
    pan: null,
  });
  const [errors, setErrors] = useState<Partial<Record<DocKey, string>>>({});

  const setDoc = (key: DocKey, doc: KycDoc | null) => {
    setDocs(prev => ({ ...prev, [key]: doc }));
    if (doc) {
      setErrors(prev => ({ ...prev, [key]: undefined }));
    }
  };

  const handleContinue = () => {
    const nextErrors: Partial<Record<DocKey, string>> = {};
    if (!docs.gst) {
      nextErrors.gst = 'Please upload your GST Registration Certificate';
    }
    if (!docs.pan) {
      nextErrors.pan = 'Please upload your Company PAN Card';
    }
    if (nextErrors.gst || nextErrors.pan) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onContinue?.();
  };

  const pickDocument = async (key: DocKey) => {
    try {
      const [file] = await pick({
        mode: 'import',
        type: [types.pdf, types.images],
      });

      if (!file) {
        return;
      }

      if (file.size != null && file.size > MAX_SIZE_BYTES) {
        Alert.alert(
          'File too large',
          `${file.name ?? 'This file'} is ${formatSize(file.size)}. Please choose a file up to 10 MB.`,
        );
        return;
      }

      setDoc(key, {
        uri: file.uri,
        name: file.name ?? 'Document',
        size: file.size,
      });
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      Alert.alert(
        'Upload failed',
        'Could not open your files. Please try again.',
      );
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {/* Back button */}
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        {/* Heading */}
        <Text style={styles.heading}>Business &amp; KYC Docs</Text>

        {/* GST card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>GST Registration Certificate</Text>
            <View style={[styles.badge, !docs.gst && styles.badgePending]}>
              <Text style={[styles.badgeText, !docs.gst && styles.badgeTextPending]}>
                {docs.gst ? 'READY' : 'PENDING'}
              </Text>
            </View>
          </View>

          {docs.gst ? (
            <FileRow
              doc={docs.gst}
              label="GST registration certificate"
              onRemove={() => setDoc('gst', null)}
            />
          ) : (
            <UploadBox
              label="Upload GST registration certificate"
              onPress={() => pickDocument('gst')}
            />
          )}
          {!!errors.gst && <Text style={styles.errorText}>{errors.gst}</Text>}
        </View>

        {/* PAN upload */}
        <Text style={styles.sectionLabel}>Company Pan Card</Text>

        {docs.pan ? (
          <View style={styles.card}>
            <FileRow
              doc={docs.pan}
              label="company pan card"
              onRemove={() => setDoc('pan', null)}
            />
          </View>
        ) : (
          <UploadBox
            label="Upload company pan card"
            onPress={() => pickDocument('pan')}
          />
        )}
        {!!errors.pan && <Text style={styles.errorText}>{errors.pan}</Text>}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AppButton
          accessibilityLabel="Continue"
          height={48}
          title="Continue"
          onPress={handleContinue}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
  },

  /* back button */
  backButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 18,
  },
  pressed: { opacity: 0.75 },

  /* heading */
  heading: {
    color: '#3E3E3E',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 26,
    letterSpacing: 0,
    includeFontPadding: false,
    marginBottom: 18,
  },

  /* card */
  card: {
    width: '100%',
    minHeight: 123,
    gap: 12,
    opacity: 1,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    flexShrink: 1,
    color: '#303030',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: '#E4F3E8',
  },
  badgePending: {
    backgroundColor: '#F1F1F1',
  },
  badgeText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  badgeTextPending: {
    color: '#8A8A8A',
  },

  /* uploaded file row */
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#F4F7F5',
  },
  fileIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E4F3E8',
  },
  fileCopy: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    color: '#2F2F2F',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 13,
    letterSpacing: 0,
  },
  fileMeta: {
    color: '#7A7A7A',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 12,
    letterSpacing: 0,
  },

  /* upload area */
  sectionLabel: {
    color: '#303030',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
    marginTop: 18,
    marginBottom: 8,
  },
  uploadBox: {
    width: '100%',
    minHeight: 146,
    gap: 8,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    borderRadius: 16,
    backgroundColor: '#F4F8F5',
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

  errorText: {
    color: '#C62828',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
  },

  /* footer */
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FAFAFA',
  },
});

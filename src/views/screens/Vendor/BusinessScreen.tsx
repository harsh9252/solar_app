import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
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
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import StatusBanner from '../../components/common/StatusBanner';
import {
  deleteKycDocument,
  getVendorErrorMessage,
  getVendorStatus,
  KYC_ALLOWED_MIME_TYPES,
  KYC_MAX_BYTES,
  uploadKycDocument,
  type VendorKycDocument,
} from '../../../api/vendor';
import {
  pickCamera,
  pickDocument,
  pickImage,
  type PickedFile,
  validateFile,
} from '../../../api/upload';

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
  id?: string;
  uri: string;
  name: string;
  size: number | null;
  status: string;
  rejectionReason?: string | null;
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
  const statusText =
    doc.status === 'rejected'
      ? 'Rejected — please re-upload'
      : doc.status === 'approved'
        ? 'Verified'
        : doc.status === 'submitted'
          ? 'Submitted for review'
          : 'Uploaded successfully';
  return size ? `${size} · ${statusText}` : statusText;
}

function canDeleteDoc(status?: string): boolean {
  const s = (status ?? 'draft').toLowerCase();
  return s === 'draft' || s === 'rejected';
}

function mapServerDoc(doc: VendorKycDocument): KycDoc {
  return {
    id: doc.id,
    uri: doc.url ?? '',
    name: doc.name,
    size: doc.size ?? null,
    status: doc.status,
    rejectionReason: doc.rejectionReason ?? null,
  };
}

type FileRowProps = {
  doc: KycDoc;
  label: string;
  deleting?: boolean;
  onRemove: () => void;
};

function FileRow({ doc, label, deleting, onRemove }: FileRowProps) {
  const deletable = canDeleteDoc(doc.status);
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
      {deletable ? (
        <Pressable
          accessibilityLabel={`Remove ${label}`}
          accessibilityRole="button"
          disabled={deleting}
          hitSlop={8}
          onPress={onRemove}
          style={({ pressed }) => (pressed ? styles.pressed : null)}
        >
          {deleting ? (
            <ActivityIndicator size="small" color="#3E3E3E" />
          ) : (
            <Trash2 size={18} color="#3E3E3E" strokeWidth={1.8} />
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

type UploadBoxProps = {
  label: string;
  uploading?: boolean;
  onPress: () => void;
};

function UploadBox({ label, uploading, onPress }: UploadBoxProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={uploading}
      onPress={onPress}
      style={({ pressed }) => [styles.uploadBox, pressed && !uploading && styles.pressed]}
    >
      <View style={styles.uploadIconCircle}>
        {uploading ? (
          <ActivityIndicator size="small" color={GREEN} />
        ) : (
          <Upload size={20} color={GREEN} strokeWidth={2.2} />
        )}
      </View>
      <Text style={styles.uploadTitle}>
        {uploading ? 'Uploading...' : 'Tap to upload'}
      </Text>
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
    gst: null,
    pan: null,
  });
  const [loading, setLoading] = useState(true);
  const [uploadingKey, setUploadingKey] = useState<DocKey | null>(null);
  const [deletingKey, setDeletingKey] = useState<DocKey | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<DocKey, string>>>({});

  const loadExistingDocs = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const status = await getVendorStatus();
      const gstDoc = status.documents.find(d => d.type === 'gst');
      const panDoc = status.documents.find(d => d.type === 'pan');
      setDocs({
        gst: gstDoc
          ? {
              ...mapServerDoc(gstDoc),
              rejectionReason:
                gstDoc.rejectionReason ??
                status.documentRejections.gst ??
                null,
            }
          : null,
        pan: panDoc
          ? {
              ...mapServerDoc(panDoc),
              rejectionReason:
                panDoc.rejectionReason ??
                status.documentRejections.pan ??
                null,
            }
          : null,
      });
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExistingDocs();
  }, [loadExistingDocs]);

  const setDoc = (key: DocKey, doc: KycDoc | null) => {
    setDocs(prev => ({ ...prev, [key]: doc }));
    if (doc) {
      setErrors(prev => ({ ...prev, [key]: undefined }));
    }
  };

  const handleUploadFile = async (key: DocKey, file: PickedFile) => {
    const validation = validateFile(file, {
      maxSizeBytes: KYC_MAX_BYTES,
      allowedTypes: KYC_ALLOWED_MIME_TYPES,
    });
    if (!validation.valid) {
      setErrors(prev => ({
        ...prev,
        [key]: validation.error || 'Only PDF, JPG, PNG up to 10MB allowed.',
      }));
      return;
    }

    setUploadingKey(key);
    setApiError(null);
    setErrors(prev => ({ ...prev, [key]: undefined }));

    try {
      const existing = docs[key];
      if (existing?.id && canDeleteDoc(existing.status)) {
        await deleteKycDocument(existing.id).catch(() => {});
      }
      const uploaded = await uploadKycDocument(key, file);
      setDoc(key, mapServerDoc(uploaded));
    } catch (err) {
      setErrors(prev => ({
        ...prev,
        [key]: getVendorErrorMessage(err),
      }));
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRemove = async (key: DocKey) => {
    const existing = docs[key];
    if (!existing) return;
    if (!canDeleteDoc(existing.status)) {
      setErrors(prev => ({
        ...prev,
        [key]: 'Only draft or rejected documents can be deleted.',
      }));
      return;
    }
    if (!existing.id) {
      setDoc(key, null);
      return;
    }
    setDeletingKey(key);
    setApiError(null);
    try {
      await deleteKycDocument(existing.id);
      setDoc(key, null);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setDeletingKey(null);
    }
  };

  const pickSourceAndUpload = (key: DocKey) => {
    if (uploadingKey) return;
    Alert.alert('Upload Document', 'Choose upload source', [
      {
        text: 'Camera (Scan)',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files[0]) handleUploadFile(key, files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage()
            .then(files => {
              if (files[0]) handleUploadFile(key, files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'PDF / Files',
        onPress: () => {
          pickDocument({ allowMultiple: false })
            .then(files => {
              if (files[0]) handleUploadFile(key, files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleContinue = () => {
    if (uploadingKey || deletingKey) return;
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

  const gstBadgeLabel = docs.gst
    ? docs.gst.status === 'rejected'
      ? 'REJECTED'
      : docs.gst.status === 'approved'
        ? 'APPROVED'
        : 'READY'
    : 'PENDING';

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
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

        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onRetry={loadExistingDocs}
            onDismiss={() => setApiError(null)}
            style={{ marginBottom: 14 }}
          />
        ) : null}

        {loading ? (
          <View style={{ paddingVertical: 32, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={GREEN} />
          </View>
        ) : (
          <>
            {/* GST card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>GST Registration Certificate</Text>
                <View
                  style={[
                    styles.badge,
                    !docs.gst && styles.badgePending,
                    docs.gst?.status === 'rejected' && styles.badgeRejected,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      !docs.gst && styles.badgeTextPending,
                      docs.gst?.status === 'rejected' && styles.badgeTextRejected,
                    ]}
                  >
                    {gstBadgeLabel}
                  </Text>
                </View>
              </View>

              {docs.gst ? (
                <FileRow
                  doc={docs.gst}
                  label="GST registration certificate"
                  deleting={deletingKey === 'gst'}
                  onRemove={() => handleRemove('gst')}
                />
              ) : (
                <UploadBox
                  label="Upload GST registration certificate"
                  uploading={uploadingKey === 'gst'}
                  onPress={() => pickSourceAndUpload('gst')}
                />
              )}
              {docs.gst?.rejectionReason ? (
                <Text style={styles.errorText}>
                  Reason: {docs.gst.rejectionReason}
                </Text>
              ) : null}
              {!!errors.gst && <Text style={styles.errorText}>{errors.gst}</Text>}
            </View>

            {/* PAN upload */}
            <Text style={styles.sectionLabel}>Company Pan Card</Text>

            {docs.pan ? (
              <View style={styles.card}>
                <FileRow
                  doc={docs.pan}
                  label="company pan card"
                  deleting={deletingKey === 'pan'}
                  onRemove={() => handleRemove('pan')}
                />
                {docs.pan.rejectionReason ? (
                  <Text style={styles.errorText}>
                    Reason: {docs.pan.rejectionReason}
                  </Text>
                ) : null}
              </View>
            ) : (
              <UploadBox
                label="Upload company pan card"
                uploading={uploadingKey === 'pan'}
                onPress={() => pickSourceAndUpload('pan')}
              />
            )}
            {!!errors.pan && <Text style={styles.errorText}>{errors.pan}</Text>}
          </>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <AppButton
          accessibilityLabel="Continue"
          height={48}
          title="Continue"
          loading={Boolean(uploadingKey || deletingKey)}
          disabled={loading || Boolean(uploadingKey || deletingKey)}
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
  badgeRejected: {
    backgroundColor: '#FEE2E2',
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
  badgeTextRejected: {
    color: '#B91C1C',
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

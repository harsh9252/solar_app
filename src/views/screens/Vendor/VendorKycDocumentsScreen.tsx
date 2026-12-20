import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthImage from '../../components/common/AuthImage';
import StatusBanner from '../../components/common/StatusBanner';
import {
  deleteKycDocument,
  getVendorErrorMessage,
  getVendorStatus,
  KYC_ALLOWED_MIME_TYPES,
  KYC_MAX_BYTES,
  submitKyc,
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
import { fieldErrors, isApiError } from '../../../api/errors';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type PickedDoc = {
  id?: string;
  name: string;
  size?: number | null;
  uri?: string;
  status?: string;
  rejectionReason?: string | null;
};

function canDeleteDoc(status?: string): boolean {
  const s = (status ?? 'draft').toLowerCase();
  return s === 'draft' || s === 'rejected';
}

function mapDoc(
  doc: VendorKycDocument | undefined,
  fallbackReason?: string | null,
): PickedDoc | null {
  if (!doc) return null;
  return {
    id: doc.id,
    name: doc.name,
    size: doc.size,
    uri: doc.url,
    status: doc.status,
    rejectionReason: doc.rejectionReason ?? fallbackReason ?? null,
  };
}

function formatSize(bytes?: number | null): string {
  if (!bytes) return '';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function docStatusLabel(doc: PickedDoc | null): string {
  if (!doc) return 'PENDING';
  const s = (doc.status ?? 'draft').toLowerCase();
  if (s === 'approved') return 'APPROVED';
  if (s === 'rejected') return 'REJECTED';
  if (s === 'submitted') return 'SUBMITTED';
  return 'READY';
}

export type VendorKycDocumentsScreenProps = {
  onBack?: () => void;
  onSave?: () => void;
};

export default function VendorKycDocumentsScreen({
  onBack,
  onSave,
}: VendorKycDocumentsScreenProps) {
  const insets = useSafeAreaInsets();

  const [gstFile, setGstFile] = useState<PickedDoc | null>(null);
  const [panFile, setPanFile] = useState<PickedDoc | null>(null);
  const [kycStatus, setKycStatus] = useState<string>('draft');
  const [overallReason, setOverallReason] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingType, setUploadingType] = useState<'gst' | 'pan' | null>(null);
  const [deletingType, setDeletingType] = useState<'gst' | 'pan' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ gst?: string; pan?: string }>({});

  const loadStatus = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setApiError(null);
    try {
      const status = await getVendorStatus();
      setKycStatus(status.kycStatus);
      setOverallReason(status.rejectionReason ?? null);
      const gstDoc = status.documents.find(d => d.type === 'gst');
      const panDoc = status.documents.find(d => d.type === 'pan');
      setGstFile(mapDoc(gstDoc, status.documentRejections.gst));
      setPanFile(mapDoc(panDoc, status.documentRejections.pan));
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStatus(false);
  }, [loadStatus]);

  const handleUpload = async (docType: 'gst' | 'pan', file: PickedFile) => {
    const validation = validateFile(file, {
      maxSizeBytes: KYC_MAX_BYTES,
      allowedTypes: KYC_ALLOWED_MIME_TYPES,
    });
    if (!validation.valid) {
      setErrors(prev => ({
        ...prev,
        [docType]: validation.error || 'Only PDF, JPG, PNG up to 10MB allowed.',
      }));
      return;
    }

    setUploadingType(docType);
    setApiError(null);
    setErrors(prev => ({ ...prev, [docType]: undefined }));
    try {
      const existing = docType === 'gst' ? gstFile : panFile;
      if (existing?.id && canDeleteDoc(existing.status)) {
        await deleteKycDocument(existing.id).catch(() => {});
      }
      const uploaded = await uploadKycDocument(docType, file);
      const mapped = mapDoc(uploaded);
      if (docType === 'gst') setGstFile(mapped);
      else setPanFile(mapped);
    } catch (err) {
      setErrors(prev => ({ ...prev, [docType]: getVendorErrorMessage(err) }));
    } finally {
      setUploadingType(null);
    }
  };

  const pickDocumentForType = (docType: 'gst' | 'pan') => {
    if (uploadingType || submitting) return;
    Alert.alert('Upload Document', 'Choose upload source', [
      {
        text: 'Camera (Scan)',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files[0]) handleUpload(docType, files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage()
            .then(files => {
              if (files[0]) handleUpload(docType, files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'PDF / Files',
        onPress: () => {
          pickDocument({ allowMultiple: false })
            .then(files => {
              if (files[0]) handleUpload(docType, files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleRemove = async (docType: 'gst' | 'pan') => {
    const existing = docType === 'gst' ? gstFile : panFile;
    if (!existing) return;
    if (!canDeleteDoc(existing.status)) {
      setErrors(prev => ({
        ...prev,
        [docType]: 'Only draft or rejected documents can be deleted.',
      }));
      return;
    }
    if (!existing.id) {
      if (docType === 'gst') setGstFile(null);
      else setPanFile(null);
      return;
    }
    setDeletingType(docType);
    setApiError(null);
    try {
      await deleteKycDocument(existing.id);
      if (docType === 'gst') setGstFile(null);
      else setPanFile(null);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setDeletingType(null);
    }
  };

  const handleSave = async () => {
    if (submitting || uploadingType || deletingType) return;
    const nextErrors: { gst?: string; pan?: string } = {};
    if (!gstFile) {
      nextErrors.gst = 'Please upload GST Registration Certificate';
    }
    if (!panFile) {
      nextErrors.pan = 'Please upload Company PAN Card';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setApiError(null);
    setSubmitting(true);
    try {
      await submitKyc();
      onSave?.();
    } catch (err) {
      const mapped = fieldErrors(err);
      const docErrors: { gst?: string; pan?: string } = {};
      if (mapped.gst) docErrors.gst = mapped.gst;
      if (mapped.pan) docErrors.pan = mapped.pan;

      if (isApiError(err) && err.status === 422) {
        const lower = err.message.toLowerCase();
        if (!docErrors.gst && lower.includes('gst')) {
          docErrors.gst = err.message;
        }
        if (!docErrors.pan && lower.includes('pan')) {
          docErrors.pan = err.message;
        }
      }
      if (Object.keys(docErrors).length > 0) {
        setErrors(docErrors);
      } else {
        setApiError(getVendorErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER (width 390, height 125, background #111111)
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 38 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>KYC Documents</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadStatus(true)}
            tintColor={GREEN}
            colors={[GREEN]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {kycStatus === 'rejected' ? (
          <StatusBanner
            message={
              overallReason
                ? `KYC Rejected: ${overallReason}`
                : 'KYC Rejected. Please re-upload rejected documents and resubmit.'
            }
            variant="error"
          />
        ) : kycStatus === 'submitted' ? (
          <StatusBanner
            message="Verification pending — your documents are under review."
            variant="warning"
          />
        ) : null}

        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onRetry={() => loadStatus(false)}
            onDismiss={() => setApiError(null)}
          />
        ) : null}

        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={GREEN} />
          </View>
        ) : (
          <>
            {/* ==================================================================
                2. GST REGISTRATION CERTIFICATE CARD (342 x 123)
               ================================================================== */}
            <View style={styles.docCard}>
              <View style={styles.docCardHeader}>
                <Text style={styles.docCardTitle}>GST Registration Certificate</Text>

                {gstFile ? (
                  <View
                    style={[
                      styles.readyBadge,
                      gstFile.status === 'rejected' && styles.rejectedBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.readyBadgeText,
                        gstFile.status === 'rejected' && styles.rejectedBadgeText,
                      ]}
                    >
                      {docStatusLabel(gstFile)}
                    </Text>
                  </View>
                ) : null}
              </View>

              {gstFile ? (
                <View style={styles.fileRow}>
                  <View style={styles.fileIconBox}>
                    <FileText size={16} color={GREEN} strokeWidth={2} />
                  </View>

                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName} numberOfLines={1}>
                      {gstFile.name}
                    </Text>
                    <Text style={styles.fileMeta} numberOfLines={1}>
                      {formatSize(gstFile.size)}
                      {formatSize(gstFile.size) ? ' • ' : ''}
                      {gstFile.status === 'rejected'
                        ? 'Rejected'
                        : gstFile.status === 'approved'
                          ? 'Approved'
                          : 'Uploaded successfully'}
                    </Text>
                  </View>

                  {canDeleteDoc(gstFile.status) ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Remove GST certificate"
                      disabled={deletingType === 'gst'}
                      hitSlop={8}
                      onPress={() => handleRemove('gst')}
                      style={({ pressed }) => [styles.trashBtn, pressed && styles.pressed]}
                    >
                      {deletingType === 'gst' ? (
                        <ActivityIndicator size="small" color="#3E3E3E" />
                      ) : (
                        <Trash2 size={16} color="#3E3E3E" strokeWidth={2} />
                      )}
                    </Pressable>
                  ) : null}
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Upload GST certificate"
                  disabled={uploadingType === 'gst'}
                  onPress={() => pickDocumentForType('gst')}
                  style={({ pressed }) => [
                    styles.emptyDocRow,
                    errors.gst && styles.frameError,
                    pressed && styles.pressed,
                  ]}
                >
                  {uploadingType === 'gst' ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : (
                    <Upload size={16} color={GREEN} strokeWidth={2} />
                  )}
                  <Text style={styles.emptyDocText}>
                    {uploadingType === 'gst'
                      ? 'Uploading GST certificate...'
                      : 'Tap to upload GST certificate'}
                  </Text>
                </Pressable>
              )}
              {gstFile?.rejectionReason ? (
                <Text style={styles.errorText}>
                  Reason: {gstFile.rejectionReason}
                </Text>
              ) : null}
            </View>
            {errors.gst ? <Text style={styles.errorText}>{errors.gst}</Text> : null}

            {/* ==================================================================
                3. COMPANY PAN CARD UPLOAD CARD (342 x 146)
               ================================================================== */}
            <Text style={styles.fieldLabel}>Company Pan Card</Text>

            {panFile && panFile.status === 'rejected' && (
              <StatusBanner
                message={
                  panFile.rejectionReason
                    ? `PAN Rejected: ${panFile.rejectionReason}`
                    : 'PAN Card rejected — tap below to re-upload'
                }
                variant="error"
              />
            )}

            {panFile && canDeleteDoc(panFile.status) ? (
              <View style={styles.docCard}>
                <View style={styles.docCardHeader}>
                  <Text style={styles.docCardTitle}>Company Pan Card</Text>
                  <View
                    style={[
                      styles.readyBadge,
                      panFile.status === 'rejected' && styles.rejectedBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.readyBadgeText,
                        panFile.status === 'rejected' && styles.rejectedBadgeText,
                      ]}
                    >
                      {docStatusLabel(panFile)}
                    </Text>
                  </View>
                </View>
                <View style={styles.fileRow}>
                  <View style={styles.fileIconBox}>
                    <FileText size={16} color={GREEN} strokeWidth={2} />
                  </View>
                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName} numberOfLines={1}>
                      {panFile.name}
                    </Text>
                    <Text style={styles.fileMeta} numberOfLines={1}>
                      {formatSize(panFile.size)}
                      {formatSize(panFile.size) ? ' • ' : ''}
                      {panFile.status === 'rejected'
                        ? 'Rejected'
                        : 'Uploaded successfully'}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove PAN card"
                    disabled={deletingType === 'pan'}
                    hitSlop={8}
                    onPress={() => handleRemove('pan')}
                    style={({ pressed }) => [styles.trashBtn, pressed && styles.pressed]}
                  >
                    {deletingType === 'pan' ? (
                      <ActivityIndicator size="small" color="#3E3E3E" />
                    ) : (
                      <Trash2 size={16} color="#3E3E3E" strokeWidth={2} />
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload company PAN card"
                disabled={uploadingType === 'pan' || (Boolean(panFile) && !canDeleteDoc(panFile?.status))}
                onPress={() => pickDocumentForType('pan')}
                style={({ pressed }) => [
                  styles.uploadCard,
                  errors.pan && styles.frameError,
                  pressed && styles.uploadCardPressed,
                ]}
              >
                {panFile?.uri ? (
                  <AuthImage
                    source={{ uri: panFile.uri }}
                    style={styles.uploadPreviewImage}
                    resizeMode="cover"
                  />
                ) : null}

                <View style={styles.uploadIconCircle}>
                  {uploadingType === 'pan' ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : (
                    <Upload size={18} color={GREEN} strokeWidth={2.2} />
                  )}
                </View>

                {panFile ? (
                  <Text style={styles.uploadFileText} numberOfLines={1}>
                    {panFile.name} ({docStatusLabel(panFile)})
                  </Text>
                ) : null}

                <Text style={styles.uploadHint}>
                  {uploadingType === 'pan'
                    ? 'Uploading...'
                    : 'Supports PDF, JPG, PNG up to 10MB'}
                </Text>
              </Pressable>
            )}
            {errors.pan ? <Text style={styles.errorText}>{errors.pan}</Text> : null}
          </>
        )}
      </ScrollView>

      {/* ==================================================================
          4. SAVE CHANGES
         ================================================================== */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save changes"
          accessibilityState={{ disabled: submitting || loading || Boolean(uploadingType), busy: submitting }}
          disabled={submitting || loading || Boolean(uploadingType)}
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            (submitting || loading || Boolean(uploadingType)) && { opacity: 0.7 },
            pressed && !submitting && styles.pressed,
          ]}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.saveBtnText}>
              {kycStatus === 'rejected' ? 'Resubmit KYC' : 'Save Changes'}
            </Text>
          )}
        </Pressable>
      </View>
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
    transform: [{ scale: 0.98 }],
  },

  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 17,
    paddingBottom: 24,
    gap: 12,
  },

  /* width 342, height 123, radius 16, padding 16, gap 12, border 1px #E5E5E5 */
  docCard: {
    width: '100%',
    minHeight: 123,
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
  },
  docCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  docCardTitle: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },

  /* ready frame: 44 x 18, radius 6, padding 2/6, background #007E3E1A */
  readyBadge: {
    minWidth: 44,
    height: 18,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 126, 62, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectedBadge: {
    backgroundColor: '#FEE2E2',
  },
  readyBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 9,
    lineHeight: 11,
    letterSpacing: 0.4,
    color: GREEN,
    includeFontPadding: false,
  },
  rejectedBadgeText: {
    color: '#B91C1C',
  },

  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F7F8F7',
  },
  fileIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    flex: 1,
    gap: 3,
  },
  fileName: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 13,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  fileMeta: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  trashBtn: {
    padding: 4,
  },

  emptyDocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#C9C9C9',
    backgroundColor: '#FAFAFA',
  },
  emptyDocText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 14,
    color: MUTED_GRAY,
  },

  fieldLabel: {
    marginTop: 6,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },

  /* width 342, height 146, radius 16, dashed 1.5, gap 8, padding 24 */
  uploadCard: {
    width: '100%',
    height: 146,
    gap: 8,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C9C9C9',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  uploadPreviewImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.35,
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
    marginTop: 4,
    marginBottom: 4,
  },
  uploadCardPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  uploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadFileText: {
    maxWidth: '100%',
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 13,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  uploadHint: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11,
    lineHeight: 13,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    backgroundColor: '#FAFAFA',
  },
  saveBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  saveBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#FFFFFF',
  },
});

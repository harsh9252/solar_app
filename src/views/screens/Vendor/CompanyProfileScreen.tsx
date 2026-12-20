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
  Camera,
  FileText,
  ImageOff,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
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
} from '../../../api/vendor';
import {
  pickCamera,
  pickDocument,
  pickImage,
  type PickedFile as UploadPickedFile,
  validateFile,
} from '../../../api/upload';
import { fieldErrors, isApiError } from '../../../api/errors';

const GREEN = '#007E3E';
const MAX_LOGO_BYTES = 1 * 1024 * 1024;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_PHOTOS = 5;

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type PickedFile = {
  id?: string;
  uri: string;
  name: string;
  size: number | null;
  status?: string;
};

type PhotoItem = {
  id?: string;
  uri: string;
  status?: string;
};

function canDeleteDoc(status?: string): boolean {
  const s = (status ?? 'draft').toLowerCase();
  return s === 'draft' || s === 'rejected';
}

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

function certMeta(file: PickedFile) {
  const size = formatSize(file.size);
  return size ? `${size} · Uploaded successfully` : 'Uploaded successfully';
}

type CompanyProfileScreenProps = {
  onContinue?: () => void;
  onBack?: () => void;
};

export default function CompanyProfileScreen({
  onContinue,
  onBack,
}: CompanyProfileScreenProps) {
  const [logo, setLogo] = useState<PickedFile | null>(null);
  const [certs, setCerts] = useState<PickedFile[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploadingTarget, setUploadingTarget] = useState<
    'logo' | 'certs' | 'photos' | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    logo?: string;
    certs?: string;
    photos?: string;
  }>({});

  const loadExistingDocs = useCallback(async () => {
    setLoadingDocs(true);
    setApiError(null);
    try {
      const status = await getVendorStatus();
      const logoDoc = status.documents.find(d => d.type === 'logo');
      if (logoDoc) {
        setLogo({
          id: logoDoc.id,
          uri: logoDoc.url ?? '',
          name: logoDoc.name,
          size: logoDoc.size ?? null,
          status: logoDoc.status,
        });
      }
      const certDocs = status.documents.filter(d => d.type === 'certification');
      if (certDocs.length > 0) {
        setCerts(
          certDocs.map(d => ({
            id: d.id,
            uri: d.url ?? '',
            name: d.name,
            size: d.size ?? null,
            status: d.status,
          })),
        );
      }
      const photoDocs = status.documents.filter(d => d.type === 'project_image');
      if (photoDocs.length > 0) {
        setPhotos(
          photoDocs.map(d => ({
            id: d.id,
            uri: d.url ?? '',
            status: d.status,
          })),
        );
      }
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    loadExistingDocs();
  }, [loadExistingDocs]);

  const uploadLogoFile = async (file: UploadPickedFile) => {
    const validation = validateFile(file, {
      maxSizeBytes: MAX_LOGO_BYTES,
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
    });
    if (!validation.valid) {
      setErrors(prev => ({
        ...prev,
        logo: validation.error || 'Logo must be JPG or PNG up to 1MB.',
      }));
      return;
    }

    setUploadingTarget('logo');
    setApiError(null);
    setErrors(prev => ({ ...prev, logo: undefined }));
    try {
      if (logo?.id && canDeleteDoc(logo.status)) {
        await deleteKycDocument(logo.id).catch(() => {});
      }
      const doc = await uploadKycDocument('logo', file);
      setLogo({
        id: doc.id,
        uri: doc.url || file.uri,
        name: doc.name || file.name,
        size: doc.size ?? file.size ?? null,
        status: doc.status,
      });
    } catch (err) {
      setErrors(prev => ({ ...prev, logo: getVendorErrorMessage(err) }));
    } finally {
      setUploadingTarget(null);
    }
  };

  const pickLogo = () => {
    if (uploadingTarget || submitting) return;
    Alert.alert('Company Brand Logo', 'Choose upload source', [
      {
        text: 'Camera',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files[0]) uploadLogoFile(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage()
            .then(files => {
              if (files[0]) uploadLogoFile(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const uploadCertFiles = async (files: UploadPickedFile[]) => {
    setUploadingTarget('certs');
    setApiError(null);
    setErrors(prev => ({ ...prev, certs: undefined }));
    try {
      const uploaded: PickedFile[] = [];
      for (const file of files) {
        const validation = validateFile(file, {
          maxSizeBytes: KYC_MAX_BYTES,
          allowedTypes: KYC_ALLOWED_MIME_TYPES,
        });
        if (!validation.valid) {
          setErrors(prev => ({
            ...prev,
            certs: validation.error || 'Only PDF, JPG, PNG up to 10MB allowed.',
          }));
          continue;
        }
        const doc = await uploadKycDocument('certification', file);
        uploaded.push({
          id: doc.id,
          uri: doc.url || file.uri,
          name: doc.name || file.name,
          size: doc.size ?? file.size ?? null,
          status: doc.status,
        });
      }
      if (uploaded.length > 0) {
        setCerts(prev => [...prev, ...uploaded]);
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, certs: getVendorErrorMessage(err) }));
    } finally {
      setUploadingTarget(null);
    }
  };

  const pickCerts = () => {
    if (uploadingTarget || submitting) return;
    Alert.alert('Industry Certification', 'Choose upload source', [
      {
        text: 'Camera (Scan)',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files.length > 0) uploadCertFiles(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage({ allowMultiple: true })
            .then(files => {
              if (files.length > 0) uploadCertFiles(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'PDF / Files',
        onPress: () => {
          pickDocument({ allowMultiple: true })
            .then(files => {
              if (files.length > 0) uploadCertFiles(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const uploadPhotoFiles = async (files: UploadPickedFile[]) => {
    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) return;

    setUploadingTarget('photos');
    setApiError(null);
    setErrors(prev => ({ ...prev, photos: undefined }));
    try {
      const uploaded: PhotoItem[] = [];
      for (const file of files.slice(0, remaining)) {
        const validation = validateFile(file, {
          maxSizeBytes: MAX_FILE_BYTES,
          allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
        });
        if (!validation.valid) {
          setErrors(prev => ({
            ...prev,
            photos: validation.error || 'Only JPG/PNG photos up to 10MB allowed.',
          }));
          continue;
        }
        const doc = await uploadKycDocument('project_image', file);
        uploaded.push({
          id: doc.id,
          uri: doc.url || file.uri,
          status: doc.status,
        });
      }
      if (uploaded.length > 0) {
        setPhotos(prev => [...prev, ...uploaded].slice(0, MAX_PHOTOS));
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, photos: getVendorErrorMessage(err) }));
    } finally {
      setUploadingTarget(null);
    }
  };

  const pickPhotos = () => {
    if (uploadingTarget || submitting) return;
    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      Alert.alert('Limit reached', `You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }

    Alert.alert('Installation Photo', 'Choose upload source', [
      {
        text: 'Camera',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files.length > 0) uploadPhotoFiles(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage({ allowMultiple: true })
            .then(files => {
              if (files.length > 0) uploadPhotoFiles(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleRemoveCert = async (index: number) => {
    const target = certs[index];
    if (!target || !canDeleteDoc(target.status)) return;
    if (target.id) {
      try {
        await deleteKycDocument(target.id);
      } catch (err) {
        setApiError(getVendorErrorMessage(err));
        return;
      }
    }
    setCerts(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemovePhoto = async (index: number) => {
    const target = photos[index];
    if (!target || !canDeleteDoc(target.status)) return;
    if (target.id) {
      try {
        await deleteKycDocument(target.id);
      } catch (err) {
        setApiError(getVendorErrorMessage(err));
        return;
      }
    }
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (submitting || uploadingTarget) return;

    const nextErrors: { logo?: string; certs?: string; photos?: string } = {};
    if (!logo) {
      nextErrors.logo = 'Please upload your company brand logo';
    }
    if (certs.length === 0) {
      nextErrors.certs = 'Please upload at least one industry certification';
    }
    if (photos.length === 0) {
      nextErrors.photos = 'Please upload at least one installation photo';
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
      if (onContinue) {
        onContinue();
      } else {
        Alert.alert(
          'Submitted',
          'Your company profile has been sent for verification.',
        );
      }
    } catch (err) {
      const mapped = fieldErrors(err);
      const inlineErrors: { logo?: string; certs?: string; photos?: string } = {};
      if (mapped.logo) inlineErrors.logo = mapped.logo;
      if (mapped.certification || mapped.certifications) {
        inlineErrors.certs = mapped.certification ?? mapped.certifications;
      }
      if (mapped.project_image || mapped.projectImages || mapped.photos) {
        inlineErrors.photos =
          mapped.project_image ?? mapped.projectImages ?? mapped.photos;
      }

      if (isApiError(err) && err.status === 422) {
        const msgLower = err.message.toLowerCase();
        if (!inlineErrors.logo && msgLower.includes('logo')) {
          inlineErrors.logo = err.message;
        }
        if (!inlineErrors.certs && msgLower.includes('cert')) {
          inlineErrors.certs = err.message;
        }
        if (!inlineErrors.photos && (msgLower.includes('photo') || msgLower.includes('project_image'))) {
          inlineErrors.photos = err.message;
        }
      }

      if (Object.keys(inlineErrors).length > 0) {
        setErrors(inlineErrors);
      }
      setApiError(getVendorErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
        <Text style={styles.heading}>Company Profile</Text>

        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onRetry={loadingDocs ? loadExistingDocs : undefined}
            onDismiss={() => setApiError(null)}
            style={{ marginBottom: 14 }}
          />
        ) : null}

        {loadingDocs ? (
          <View style={{ paddingVertical: 32, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={GREEN} />
          </View>
        ) : (
          <>
            {/* Brand logo */}
            <Pressable
              accessibilityLabel="Upload company brand logo"
              accessibilityRole="button"
              disabled={uploadingTarget === 'logo'}
              onPress={pickLogo}
              style={({ pressed }) => [styles.logoRow, pressed && styles.pressed]}
            >
              <View style={styles.logoBox}>
                {uploadingTarget === 'logo' ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : logo && logo.uri ? (
                  <AuthImage source={{ uri: logo.uri }} style={styles.logoImage} />
                ) : (
                  <Camera size={22} color="#6B6B6B" strokeWidth={1.6} />
                )}
              </View>
              <View style={styles.logoCopy}>
                <Text style={styles.logoTitle}>Company Brand Logo</Text>
                <Text style={styles.logoHint}>JPG or PNG format, up to 1MB</Text>
                <Text style={styles.logoLink} numberOfLines={1}>
                  {uploadingTarget === 'logo'
                    ? 'Uploading logo...'
                    : logo
                      ? logo.name
                      : 'Upload Logo'}
                </Text>
              </View>
            </Pressable>
            {!!errors.logo && <Text style={styles.errorText}>{errors.logo}</Text>}

            {/* Certifications */}
            <Text style={styles.sectionLabel}>Industry Certifications</Text>

            {certs.length > 0 && (
              <View style={styles.certList}>
                {certs.map((file, index) => (
                  <View key={`${file.id ?? file.uri}-${index}`} style={styles.fileRow}>
                    <View style={styles.fileIcon}>
                      <FileText size={16} color={GREEN} strokeWidth={2} />
                    </View>
                    <View style={styles.fileCopy}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Text style={styles.fileMeta}>{certMeta(file)}</Text>
                    </View>
                    {canDeleteDoc(file.status) ? (
                      <Pressable
                        accessibilityLabel="Remove certification"
                        accessibilityRole="button"
                        hitSlop={8}
                        onPress={() => handleRemoveCert(index)}
                        style={({ pressed }) => (pressed ? styles.pressed : null)}
                      >
                        <Trash2 size={18} color="#3E3E3E" strokeWidth={1.8} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
              </View>
            )}

            {certs.length === 0 && (
              <Pressable
                accessibilityLabel="Upload industry certification"
                accessibilityRole="button"
                disabled={uploadingTarget === 'certs'}
                onPress={pickCerts}
                style={({ pressed }) => [styles.uploadBox, pressed && styles.pressed]}
              >
                <View style={styles.uploadIconCircle}>
                  {uploadingTarget === 'certs' ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : (
                    <Upload size={20} color={GREEN} strokeWidth={2.2} />
                  )}
                </View>
                <Text style={styles.uploadTitle}>
                  {uploadingTarget === 'certs' ? 'Uploading...' : 'Tap to upload'}
                </Text>
                <Text style={styles.uploadHint}>Supports PDF, JPG, PNG up to 10MB</Text>
              </Pressable>
            )}
            {!!errors.certs && <Text style={styles.errorText}>{errors.certs}</Text>}

            {/* Work photos */}
            <Text style={styles.sectionLabel}>Previous Installations &amp; Work</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosRow}
            >
              {photos.map((photo, index) => (
                <View key={`${photo.id ?? photo.uri}-${index}`} style={styles.photoTile}>
                  {photo.uri ? (
                    <AuthImage source={{ uri: photo.uri }} style={styles.photo} resizeMode="cover" />
                  ) : (
                    <View style={[styles.photo, styles.photoPlaceholder]}>
                      <ImageOff size={18} color="#B4B4B4" strokeWidth={1.8} />
                    </View>
                  )}
                  {canDeleteDoc(photo.status) ? (
                    <Pressable
                      accessibilityLabel="Remove photo"
                      accessibilityRole="button"
                      hitSlop={6}
                      onPress={() => handleRemovePhoto(index)}
                      style={({ pressed }) => [
                        styles.photoRemove,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Trash2 size={12} color="#FFFFFF" strokeWidth={2} />
                    </Pressable>
                  ) : null}
                </View>
              ))}

              {photos.length === 0 && (
                <View style={[styles.photoTile, styles.photoPlaceholder]}>
                  <ImageOff size={18} color="#B4B4B4" strokeWidth={1.8} />
                </View>
              )}

              {photos.length < MAX_PHOTOS && (
                <Pressable
                  accessibilityLabel="Add work photo"
                  accessibilityRole="button"
                  disabled={uploadingTarget === 'photos'}
                  onPress={pickPhotos}
                  style={({ pressed }) => [styles.photoTile, styles.addTile, pressed && styles.pressed]}
                >
                  {uploadingTarget === 'photos' ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : (
                    <>
                      <Plus size={16} color={GREEN} strokeWidth={2.2} />
                      <Text style={styles.addTileText}>Add Photo</Text>
                    </>
                  )}
                </Pressable>
              )}
            </ScrollView>
            {!!errors.photos && <Text style={styles.errorText}>{errors.photos}</Text>}

            {certs.length > 0 && (
              <Pressable
                accessibilityRole="button"
                disabled={uploadingTarget === 'certs'}
                onPress={pickCerts}
                style={({ pressed }) => [styles.addMore, pressed && styles.pressed]}
              >
                <Plus size={14} color={GREEN} strokeWidth={2.2} />
                <Text style={styles.addMoreText}>Add another certificate</Text>
              </Pressable>
            )}
          </>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <AppButton
          accessibilityLabel="Submit & Verify Profile"
          height={48}
          title="Submit & Verify Profile"
          loading={submitting || Boolean(uploadingTarget)}
          disabled={loadingDocs || submitting || Boolean(uploadingTarget)}
          onPress={handleSubmit}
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
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  pressed: { opacity: 0.75 },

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

  /* heading */
  heading: {
    color: '#3E3E3E',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 24,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
    marginBottom: 18,
  },

  /* brand logo */
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F1F1',
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  logoCopy: {
    flex: 1,
    gap: 2,
  },
  logoTitle: {
    color: '#303030',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  logoHint: {
    color: '#8A8A8A',
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 15,
  },
  logoLink: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    textDecorationLine: 'underline',
    marginTop: 2,
  },

  /* section label */
  sectionLabel: {
    color: '#303030',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: 20,
    marginBottom: 8,
  },

  /* certifications */
  certList: {
    gap: 8,
  },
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
    lineHeight: 17,
  },
  fileMeta: {
    color: '#7A7A7A',
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 15,
  },

  /* upload box */
  uploadBox: {
    width: '100%',
    minHeight: 146,
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    borderRadius: 16,
    backgroundColor: '#F4F8F5',
  },
  errorText: {
    color: '#C62828',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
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
  addMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  addMoreText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
  },

  /* photos */
  photosRow: {
    flexDirection: 'row',
    gap: 10,
    paddingRight: 4,
  },
  photoTile: {
    width: 84,
    height: 84,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  photoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EFEFEF',
    backgroundColor: '#FAFAFA',
  },
  addTile: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  addTileText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '600',
  },

  /* footer */
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FAFAFA',
  },
});

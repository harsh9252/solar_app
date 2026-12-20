import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
  BatteryCharging,
  Camera,
  Cpu,
  Droplets,
  Flame,
  Image as ImageIcon,
  Plus,
  Sun,
  Upload,
  Wind,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthImage from '../../components/common/AuthImage';
import StatusBanner from '../../components/common/StatusBanner';
import {
  getVendorErrorMessage,
  getVendorProfile,
  getVendorStatus,
  KYC_ALLOWED_MIME_TYPES,
  KYC_MAX_BYTES,
  updateVendorProfile,
  uploadKycDocument,
} from '../../../api/vendor';
import {
  pickCamera,
  pickDocument,
  pickImage,
  type PickedFile as UploadPickedFile,
  validateFile,
} from '../../../api/upload';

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

type PickedFile = { id?: string; name: string; uri?: string | null };

type ServiceKey =
  | 'rooftop_solar'
  | 'solar_heater'
  | 'wind_turbine'
  | 'solar_pump'
  | 'battery_storage'
  | 'bos';

type Service = {
  key: ServiceKey;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
};

const SERVICES: Service[] = [
  { key: 'rooftop_solar', label: 'Rooftop solar', icon: Sun },
  { key: 'solar_heater', label: 'Solar heater', icon: Flame },
  { key: 'wind_turbine', label: 'Wind Turbine', icon: Wind },
  { key: 'solar_pump', label: 'Solar pump', icon: Droplets },
  { key: 'battery_storage', label: 'Battery energy storage', icon: BatteryCharging },
  { key: 'bos', label: 'BOS(balance of system)', icon: Cpu },
];

export type VendorEditProfileScreenProps = {
  onBack?: () => void;
  onSave?: () => void;
};

export default function VendorEditProfileScreen({
  onBack,
  onSave,
}: VendorEditProfileScreenProps) {
  const insets = useSafeAreaInsets();

  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<PickedFile | null>(null);
  const [photos, setPhotos] = useState<PickedFile[]>([]);
  const [selectedServices, setSelectedServices] = useState<ServiceKey[]>([
    'battery_storage',
  ]);
  const [loading, setLoading] = useState(true);
  const [uploadingTarget, setUploadingTarget] = useState<
    'logo' | 'certificate' | 'photos' | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    certificate?: string;
    photos?: string;
    services?: string;
  }>({});

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [profile, status] = await Promise.all([
        getVendorProfile(),
        getVendorStatus().catch(() => null),
      ]);

      if (profile.logoUrl) {
        setLogoUri(profile.logoUrl);
      } else {
        const logoDoc = status?.documents.find(d => d.type === 'logo');
        if (logoDoc?.url) setLogoUri(logoDoc.url);
      }

      if (profile.systems && profile.systems.length > 0) {
        const validKeys = new Set(SERVICES.map(s => s.key));
        const mapped = profile.systems
          .map(s => s.replace(/-/g, '_') as ServiceKey)
          .filter(s => validKeys.has(s));
        if (mapped.length > 0) {
          setSelectedServices(mapped);
        }
      }

      if (profile.gallery && profile.gallery.length > 0) {
        setPhotos(
          profile.gallery.map((g, idx) => ({
            id: g.id,
            name: g.name ?? `Photo_${idx + 1}.jpg`,
            uri: g.url,
          })),
        );
      } else if (status) {
        const photoDocs = status.documents.filter(d => d.type === 'project_image');
        if (photoDocs.length > 0) {
          setPhotos(
            photoDocs.map(d => ({ id: d.id, name: d.name, uri: d.url ?? null })),
          );
        }
      }

      if (status) {
        const certDoc = status.documents.find(d => d.type === 'certification');
        if (certDoc) {
          setCertificate({
            id: certDoc.id,
            name: certDoc.name,
            uri: certDoc.url ?? null,
          });
        }
      }
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  const handleUploadLogo = async (file: UploadPickedFile) => {
    const validation = validateFile(file, {
      maxSizeBytes: 2 * 1024 * 1024,
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
    });
    if (!validation.valid) {
      setApiError(validation.error || 'Logo must be JPG or PNG up to 2MB.');
      return;
    }
    setUploadingTarget('logo');
    setApiError(null);
    try {
      const doc = await uploadKycDocument('logo', file);
      setLogoUri(doc.url || file.uri);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setUploadingTarget(null);
    }
  };

  const handlePickLogo = () => {
    if (uploadingTarget || submitting) return;
    Alert.alert('Company Logo', 'Choose upload source', [
      {
        text: 'Camera',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files[0]) handleUploadLogo(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage()
            .then(files => {
              if (files[0]) handleUploadLogo(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleUploadCertificate = async (file: UploadPickedFile) => {
    const validation = validateFile(file, {
      maxSizeBytes: KYC_MAX_BYTES,
      allowedTypes: KYC_ALLOWED_MIME_TYPES,
    });
    if (!validation.valid) {
      setErrors(prev => ({
        ...prev,
        certificate: validation.error || 'Only PDF, JPG, PNG up to 10MB allowed.',
      }));
      return;
    }
    setUploadingTarget('certificate');
    setApiError(null);
    setErrors(prev => ({ ...prev, certificate: undefined }));
    try {
      const doc = await uploadKycDocument('certification', file);
      setCertificate({
        id: doc.id,
        name: doc.name || file.name,
        uri: doc.url || file.uri,
      });
    } catch (err) {
      setErrors(prev => ({ ...prev, certificate: getVendorErrorMessage(err) }));
    } finally {
      setUploadingTarget(null);
    }
  };

  const handlePickCertificate = () => {
    if (uploadingTarget || submitting) return;
    Alert.alert('Industry Certification', 'Choose upload source', [
      {
        text: 'Camera (Scan)',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files[0]) handleUploadCertificate(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage()
            .then(files => {
              if (files[0]) handleUploadCertificate(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'PDF / Files',
        onPress: () => {
          pickDocument({ allowMultiple: false })
            .then(files => {
              if (files[0]) handleUploadCertificate(files[0]);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleUploadPhotos = async (files: UploadPickedFile[]) => {
    setUploadingTarget('photos');
    setApiError(null);
    setErrors(prev => ({ ...prev, photos: undefined }));
    try {
      const uploaded: PickedFile[] = [];
      for (const file of files) {
        const validation = validateFile(file, {
          maxSizeBytes: KYC_MAX_BYTES,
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
          name: doc.name || file.name,
          uri: doc.url || file.uri,
        });
      }
      if (uploaded.length > 0) {
        setPhotos(prev => [...prev, ...uploaded]);
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, photos: getVendorErrorMessage(err) }));
    } finally {
      setUploadingTarget(null);
    }
  };

  const handlePickPhotos = () => {
    if (uploadingTarget || submitting) return;
    Alert.alert('Installation Photo', 'Choose upload source', [
      {
        text: 'Camera',
        onPress: () => {
          pickCamera()
            .then(files => {
              if (files.length > 0) handleUploadPhotos(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      {
        text: 'Photo Gallery',
        onPress: () => {
          pickImage({ allowMultiple: true })
            .then(files => {
              if (files.length > 0) handleUploadPhotos(files);
            })
            .catch(err => setApiError(getVendorErrorMessage(err)));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const toggleService = (key: ServiceKey) => {
    setSelectedServices((prev) => {
      const next = prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key];
      if (next.length > 0) {
        setErrors((e) => ({ ...e, services: undefined }));
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (submitting || uploadingTarget || loading) return;
    const nextErrors: {
      certificate?: string;
      photos?: string;
      services?: string;
    } = {};
    if (!certificate) {
      nextErrors.certificate = 'Please upload your certification';
    }
    if (photos.length === 0) {
      nextErrors.photos = 'Please add at least one installation photo';
    }
    if (selectedServices.length === 0) {
      nextErrors.services = 'Please select at least one service';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setApiError(null);
    setSubmitting(true);
    try {
      await updateVendorProfile({
        systems: selectedServices,
        gallery: photos.map(p => p.uri).filter((u): u is string => Boolean(u)),
        ...(logoUri ? { logoUrl: logoUri } : {}),
      });
      onSave?.();
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER (background #111111)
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

        <Text style={styles.headerTitle}>Edit Profile</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onRetry={loading ? loadProfileData : undefined}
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
                2. PROFILE PHOTO
               ================================================================== */}
            <View style={styles.avatarWrap}>
              <View style={styles.avatarCircle}>
                {uploadingTarget === 'logo' ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : logoUri ? (
                  <AuthImage
                    source={{ uri: logoUri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                ) : (
                  <Image
                    source={require('../../assets/brand-leaf-logo.png')}
                    style={styles.avatarImage}
                    resizeMode="contain"
                  />
                )}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
                disabled={uploadingTarget === 'logo'}
                onPress={handlePickLogo}
                hitSlop={8}
                style={({ pressed }) => [styles.cameraBadge, pressed && styles.pressed]}
              >
                <Camera size={13} color={INK_DARK} strokeWidth={2} />
              </Pressable>
            </View>

            {/* ==================================================================
                3. INDUSTRY CERTIFICATIONS
               ================================================================== */}
            <Text style={styles.sectionLabel}>Industry Certifications</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Upload industry certificate"
              disabled={uploadingTarget === 'certificate'}
              onPress={handlePickCertificate}
              style={({ pressed }) => [
                styles.certCard,
                errors.certificate && styles.frameError,
                pressed && styles.certCardPressed,
              ]}
            >
              {certificate?.uri ? (
                <AuthImage
                  source={{ uri: certificate.uri }}
                  style={styles.certPreviewImage}
                  resizeMode="cover"
                />
              ) : null}

              <View style={styles.uploadIconCircle}>
                {uploadingTarget === 'certificate' ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <Upload size={16} color={GREEN} strokeWidth={2.2} />
                )}
              </View>

              {certificate ? (
                <Text style={styles.certFileText} numberOfLines={1}>
                  {certificate.name}
                </Text>
              ) : null}

              <Text style={styles.certHint}>
                {uploadingTarget === 'certificate'
                  ? 'Uploading...'
                  : 'Supports PDF, JPG, PNG up to 10MB'}
              </Text>
            </Pressable>
            {errors.certificate ? (
              <Text style={styles.errorText}>{errors.certificate}</Text>
            ) : null}

            {/* ==================================================================
                4. PREVIOUS INSTALLATIONS & WORK (PHOTOS)
               ================================================================== */}
            <Text style={styles.sectionLabel}>Previous Installations &amp; Work</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoRow}
            >
              {photos.map((photo, index) => (
                <View key={`${photo.id ?? photo.name}-${index}`} style={styles.photoTile}>
                  {photo.uri ? (
                    <AuthImage source={{ uri: photo.uri }} style={styles.photoImage} />
                  ) : (
                    <ImageIcon size={20} color={MUTED_GRAY} strokeWidth={2} />
                  )}
                </View>
              ))}

              {photos.length === 0 ? (
                <View style={styles.photoTile}>
                  <ImageIcon size={20} color="#9E9E9E" strokeWidth={2} />
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add installation photo"
                disabled={uploadingTarget === 'photos'}
                onPress={handlePickPhotos}
                style={({ pressed }) => [
                  styles.addPhotoTile,
                  errors.photos && styles.frameError,
                  pressed && styles.pressed,
                ]}
              >
                {uploadingTarget === 'photos' ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <>
                    <Plus size={16} color={GREEN} strokeWidth={2.4} />
                    <Text style={styles.addPhotoText}>Add Photo</Text>
                  </>
                )}
              </Pressable>
            </ScrollView>
            {errors.photos ? (
              <Text style={styles.errorText}>{errors.photos}</Text>
            ) : null}

            {/* ==================================================================
                5. SERVICES / SYSTEMS WORKED ON
               ================================================================== */}
            <Text style={styles.sectionLabel}>Previous Installations &amp; Work</Text>

            <View style={styles.chipWrap}>
              {[SERVICES.slice(0, 2), SERVICES.slice(2, 4), SERVICES.slice(4, 5), SERVICES.slice(5)].map(
                (row, rowIndex) => (
                  <View key={`row-${rowIndex}`} style={styles.chipRow}>
                    {row.map((service) => {
                      const Icon = service.icon;
                      const selected = selectedServices.includes(service.key);
                      return (
                        <Pressable
                          key={service.key}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          accessibilityLabel={service.label}
                          onPress={() => toggleService(service.key)}
                          style={({ pressed }) => [
                            styles.chip,
                            selected && styles.chipSelected,
                            pressed && styles.pressed,
                          ]}
                        >
                          <Icon
                            size={16}
                            color={selected ? GREEN : MUTED_GRAY}
                            strokeWidth={2}
                          />
                          <Text
                            style={[styles.chipText, selected && styles.chipTextSelected]}
                          >
                            {service.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ),
              )}
            </View>
            {errors.services ? (
              <Text style={styles.errorText}>{errors.services}</Text>
            ) : null}
          </>
        )}
      </ScrollView>

      {/* ==================================================================
          6. SAVE CHANGES
         ================================================================== */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save changes"
          accessibilityState={{
            disabled: submitting || loading || Boolean(uploadingTarget),
            busy: submitting,
          }}
          disabled={submitting || loading || Boolean(uploadingTarget)}
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            (submitting || loading || Boolean(uploadingTarget)) && { opacity: 0.7 },
            pressed && !submitting && styles.pressed,
          ]}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.saveBtnText}>Save Changes</Text>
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
    paddingTop: 16,
    paddingBottom: 24,
    gap: 10,
  },

  /* avatar frame: 96 x 96, radius 48, border 1.5 */
  avatarWrap: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    marginBottom: 6,
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#D9D9D9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 46,
    height: 46,
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FAFAFA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },

  sectionLabel: {
    marginTop: 8,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },

  /* upload card: 342 x 116, radius 16, dashed 1.5, gap 8, padding 24 */
  certCard: {
    width: '100%',
    height: 116,
    gap: 8,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: BORDER_LIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  certPreviewImage: {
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
  },
  certCardPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  uploadIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  certFileText: {
    maxWidth: '100%',
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  certHint: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  photoTile: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  addPhotoTile: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#C9C9C9',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addPhotoText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 13,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },

  chipWrap: {
    gap: 12,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 12,
  },
  /* chip: 165 x 46, radius 30, border 1px #E5E5E5, padding 12/20, gap 6 */
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 46,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: 'rgba(0, 126, 62, 0.24)',
    backgroundColor: '#E8F5E9',
  },
  chipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  chipTextSelected: {
    color: GREEN,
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

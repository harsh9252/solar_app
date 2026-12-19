import React, { useState } from 'react';
import {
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
  Camera,
  FileText,
  ImageOff,
  Plus,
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
  uri: string;
  name: string;
  size: number | null;
};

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
  const [photos, setPhotos] = useState<string[]>([]);
  const [errors, setErrors] = useState<{
    logo?: string;
    certs?: string;
    photos?: string;
  }>({});

  const handleError = (error: unknown) => {
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
      return;
    }
    Alert.alert('Upload failed', 'Could not open your files. Please try again.');
  };

  const pickLogo = async () => {
    try {
      const [file] = await pick({ mode: 'import', type: [types.images] });
      if (!file) {
        return;
      }
      if (file.size != null && file.size > MAX_LOGO_BYTES) {
        Alert.alert(
          'Logo too large',
          `${file.name ?? 'This image'} is ${formatSize(file.size)}. Please choose a logo up to 1 MB.`,
        );
        return;
      }
      setLogo({
        uri: file.uri,
        name: file.name ?? 'logo',
        size: file.size,
      });
      setErrors(prev => ({ ...prev, logo: undefined }));
    } catch (error) {
      handleError(error);
    }
  };

  const pickCerts = async () => {
    try {
      const files = await pick({
        mode: 'import',
        allowMultiSelection: true,
        type: [types.pdf, types.images],
      });

      const accepted: PickedFile[] = [];
      for (const file of files) {
        if (file.size != null && file.size > MAX_FILE_BYTES) {
          Alert.alert(
            'File too large',
            `${file.name ?? 'This file'} is ${formatSize(file.size)}. Please choose files up to 10 MB.`,
          );
          continue;
        }
        accepted.push({
          uri: file.uri,
          name: file.name ?? 'Certificate',
          size: file.size,
        });
      }

      if (accepted.length > 0) {
        setCerts(prev => [...prev, ...accepted]);
        setErrors(prev => ({ ...prev, certs: undefined }));
      }
    } catch (error) {
      handleError(error);
    }
  };

  const pickPhotos = async () => {
    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      Alert.alert('Limit reached', `You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }

    try {
      const files = await pick({
        mode: 'import',
        allowMultiSelection: true,
        type: [types.images],
      });

      const accepted: string[] = [];
      for (const file of files) {
        if (file.size != null && file.size > MAX_FILE_BYTES) {
          Alert.alert(
            'Photo too large',
            `${file.name ?? 'This photo'} is ${formatSize(file.size)}. Please choose photos up to 10 MB.`,
          );
          continue;
        }
        accepted.push(file.uri);
      }

      if (accepted.length > 0) {
        setPhotos(prev => [...prev, ...accepted].slice(0, MAX_PHOTOS));
        setErrors(prev => ({ ...prev, photos: undefined }));
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleSubmit = () => {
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
    if (nextErrors.logo || nextErrors.certs || nextErrors.photos) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    if (onContinue) {
      onContinue();
      return;
    }
    Alert.alert('Submitted', 'Your company profile has been sent for verification.');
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

        {/* Brand logo */}
        <Pressable
          accessibilityLabel="Upload company brand logo"
          accessibilityRole="button"
          onPress={pickLogo}
          style={({ pressed }) => [styles.logoRow, pressed && styles.pressed]}
        >
          <View style={styles.logoBox}>
            {logo ? (
              <Image source={{ uri: logo.uri }} style={styles.logoImage} />
            ) : (
              <Camera size={22} color="#6B6B6B" strokeWidth={1.6} />
            )}
          </View>
          <View style={styles.logoCopy}>
            <Text style={styles.logoTitle}>Company Brand Logo</Text>
            <Text style={styles.logoHint}>JPG or PNG format, up to 1MB</Text>
            <Text style={styles.logoLink} numberOfLines={1}>
              {logo ? logo.name : 'Upload Logo'}
            </Text>
          </View>
        </Pressable>
        {!!errors.logo && <Text style={styles.errorText}>{errors.logo}</Text>}

        {/* Certifications */}
        <Text style={styles.sectionLabel}>Industry Certifications</Text>

        {certs.length > 0 && (
          <View style={styles.certList}>
            {certs.map((file, index) => (
              <View key={`${file.uri}-${index}`} style={styles.fileRow}>
                <View style={styles.fileIcon}>
                  <FileText size={16} color={GREEN} strokeWidth={2} />
                </View>
                <View style={styles.fileCopy}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <Text style={styles.fileMeta}>{certMeta(file)}</Text>
                </View>
                <Pressable
                  accessibilityLabel="Remove certification"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() =>
                    setCerts(prev => prev.filter((_, i) => i !== index))
                  }
                  style={({ pressed }) => (pressed ? styles.pressed : null)}
                >
                  <Trash2 size={18} color="#3E3E3E" strokeWidth={1.8} />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {certs.length === 0 && (
          <Pressable
            accessibilityLabel="Upload industry certification"
            accessibilityRole="button"
            onPress={pickCerts}
            style={({ pressed }) => [styles.uploadBox, pressed && styles.pressed]}
          >
            <View style={styles.uploadIconCircle}>
              <Upload size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <Text style={styles.uploadTitle}>Tap to upload</Text>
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
          {photos.map((uri, index) => (
            <View key={`${uri}-${index}`} style={styles.photoTile}>
              <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
              <Pressable
                accessibilityLabel="Remove photo"
                accessibilityRole="button"
                hitSlop={6}
                onPress={() => setPhotos(prev => prev.filter((_, i) => i !== index))}
                style={({ pressed }) => [
                  styles.photoRemove,
                  pressed && styles.pressed,
                ]}
              >
                <Trash2 size={12} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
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
              onPress={pickPhotos}
              style={({ pressed }) => [styles.photoTile, styles.addTile, pressed && styles.pressed]}
            >
              <Plus size={16} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.addTileText}>Add Photo</Text>
            </Pressable>
          )}
        </ScrollView>
        {!!errors.photos && <Text style={styles.errorText}>{errors.photos}</Text>}

        {certs.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={pickCerts}
            style={({ pressed }) => [styles.addMore, pressed && styles.pressed]}
          >
            <Plus size={14} color={GREEN} strokeWidth={2.2} />
            <Text style={styles.addMoreText}>Add another certificate</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <AppButton
          accessibilityLabel="Submit & Verify Profile"
          height={48}
          title="Submit & Verify Profile"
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

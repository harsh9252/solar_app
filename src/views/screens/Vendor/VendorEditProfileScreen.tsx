import React, { useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { errorCodes, isErrorWithCode, pick, types } from '@react-native-documents/picker';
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

type PickedFile = { name: string; uri?: string | null };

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

  const [certificate, setCertificate] = useState<PickedFile | null>(null);
  const [photos, setPhotos] = useState<PickedFile[]>([]);
  const [selectedServices, setSelectedServices] = useState<ServiceKey[]>([
    'battery_storage',
  ]);
  const [errors, setErrors] = useState<{
    certificate?: string;
    photos?: string;
    services?: string;
  }>({});

  const pickFiles = async (
    fileTypes: string[],
    allowMultiSelection: boolean,
    onPicked: (files: PickedFile[]) => void,
  ) => {
    try {
      const results = await pick({
        allowMultiSelection,
        type: fileTypes,
      });
      const picked = results
        .filter(Boolean)
        .map((file) => ({
          name: file?.name ?? 'File',
          uri: file?.uri,
        }));
      if (picked.length > 0) {
        onPicked(picked);
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
    }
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

  const handleSave = () => {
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
    onSave?.();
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
        {/* ==================================================================
            2. PROFILE PHOTO
           ================================================================== */}
        <View style={styles.avatarWrap}>
          <View style={styles.avatarCircle}>
            <Image
              source={require('../../assets/brand-leaf-logo.png')}
              style={styles.avatarImage}
              resizeMode="contain"
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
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
          onPress={() =>
            pickFiles([types.pdf, types.images], false, (picked) => {
              setCertificate(picked[0]);
              setErrors((prev) => ({ ...prev, certificate: undefined }));
            })
          }
          style={({ pressed }) => [
            styles.certCard,
            errors.certificate && styles.frameError,
            pressed && styles.certCardPressed,
          ]}
        >
          {certificate?.uri ? (
            <Image
              source={{ uri: certificate.uri }}
              style={styles.certPreviewImage}
              resizeMode="cover"
            />
          ) : null}

          <View style={styles.uploadIconCircle}>
            <Upload size={16} color={GREEN} strokeWidth={2.2} />
          </View>

          {certificate ? (
            <Text style={styles.certFileText} numberOfLines={1}>
              {certificate.name}
            </Text>
          ) : null}

          <Text style={styles.certHint}>Supports PDF, JPG, PNG up to 10MB</Text>
        </Pressable>
        {errors.certificate ? (
          <Text style={styles.errorText}>{errors.certificate}</Text>
        ) : null}

        {/* ==================================================================
            4. PREVIOUS INSTALLATIONS & WORK (PHOTOS)
           ================================================================== */}
        <Text style={styles.sectionLabel}>Previous Installations &amp; Work</Text>

        <View style={styles.photoRow}>
          {photos.map((photo, index) => (
            <View key={`${photo.name}-${index}`} style={styles.photoTile}>
              {photo.uri ? (
                <Image source={{ uri: photo.uri }} style={styles.photoImage} />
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
            onPress={() =>
              pickFiles([types.images], true, (picked) => {
                setPhotos((prev) => [...prev, ...picked]);
                setErrors((prev) => ({ ...prev, photos: undefined }));
              })
            }
            style={({ pressed }) => [
              styles.addPhotoTile,
              errors.photos && styles.frameError,
              pressed && styles.pressed,
            ]}
          >
            <Plus size={16} color={GREEN} strokeWidth={2.4} />
            <Text style={styles.addPhotoText}>Add Photo</Text>
          </Pressable>
        </View>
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
      </ScrollView>

      {/* ==================================================================
          6. SAVE CHANGES
         ================================================================== */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save changes"
          onPress={handleSave}
          style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
        >
          <Text style={styles.saveBtnText}>Save Changes</Text>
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

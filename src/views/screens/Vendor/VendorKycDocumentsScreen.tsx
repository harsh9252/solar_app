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
  FileText,
  Trash2,
  Upload,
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

type PickedDoc = { name: string; size?: number | null; uri?: string };

function formatSize(bytes?: number | null): string {
  if (!bytes) return '';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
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

  const [gstFile, setGstFile] = useState<PickedDoc | null>({
    name: 'GST_Certificate_2026.pdf',
    size: 1.4 * 1024 * 1024,
  });
  const [panFile, setPanFile] = useState<PickedDoc | null>(null);
  const [errors, setErrors] = useState<{ gst?: string; pan?: string }>({});

  const pickDocument = async (onPicked: (doc: PickedDoc) => void) => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.pdf, types.images],
      });
      if (file) {
        onPicked({
          name: file.name ?? 'Document',
          size: file.size,
          uri: file.uri,
        });
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
    }
  };

  const handleSave = () => {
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
    onSave?.();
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
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            2. GST REGISTRATION CERTIFICATE CARD (342 x 123)
           ================================================================== */}
        <View style={styles.docCard}>
          <View style={styles.docCardHeader}>
            <Text style={styles.docCardTitle}>GST Registration Certificate</Text>

            {gstFile ? (
              <View style={styles.readyBadge}>
                <Text style={styles.readyBadgeText}>READY</Text>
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
                  {formatSize(gstFile.size)} • Uploaded successfully
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Remove GST certificate"
                hitSlop={8}
                onPress={() => setGstFile(null)}
                style={({ pressed }) => [styles.trashBtn, pressed && styles.pressed]}
              >
                <Trash2 size={16} color="#3E3E3E" strokeWidth={2} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Upload GST certificate"
              onPress={() =>
                pickDocument((doc) => {
                  setGstFile(doc);
                  setErrors((prev) => ({ ...prev, gst: undefined }));
                })
              }
              style={({ pressed }) => [
                styles.emptyDocRow,
                errors.gst && styles.frameError,
                pressed && styles.pressed,
              ]}
            >
              <Upload size={16} color={GREEN} strokeWidth={2} />
              <Text style={styles.emptyDocText}>Tap to upload GST certificate</Text>
            </Pressable>
          )}
        </View>
        {errors.gst ? <Text style={styles.errorText}>{errors.gst}</Text> : null}

        {/* ==================================================================
            3. COMPANY PAN CARD UPLOAD CARD (342 x 146)
           ================================================================== */}
        <Text style={styles.fieldLabel}>Company Pan Card</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Upload company PAN card"
          onPress={() =>
            pickDocument((doc) => {
              setPanFile(doc);
              setErrors((prev) => ({ ...prev, pan: undefined }));
            })
          }
          style={({ pressed }) => [
            styles.uploadCard,
            errors.pan && styles.frameError,
            pressed && styles.uploadCardPressed,
          ]}
        >
          {panFile?.uri ? (
            <Image
              source={{ uri: panFile.uri }}
              style={styles.uploadPreviewImage}
              resizeMode="cover"
            />
          ) : null}

          <View style={styles.uploadIconCircle}>
            <Upload size={18} color={GREEN} strokeWidth={2.2} />
          </View>

          {panFile ? (
            <Text style={styles.uploadFileText} numberOfLines={1}>
              {panFile.name}
            </Text>
          ) : null}

          <Text style={styles.uploadHint}>Supports PDF, JPG, PNG up to 10MB</Text>
        </Pressable>
        {errors.pan ? <Text style={styles.errorText}>{errors.pan}</Text> : null}
      </ScrollView>

      {/* ==================================================================
          4. SAVE CHANGES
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
  readyBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 9,
    lineHeight: 11,
    letterSpacing: 0.4,
    color: GREEN,
    includeFontPadding: false,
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

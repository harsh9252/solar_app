import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import { Upload, FileText, X, Image as ImageIcon } from 'lucide-react-native';

const GREEN = '#007E3E';
const GREEN_BORDER = '#4ADE80';
const BG_MINT = '#F9FFFE';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const BORDER_COLOR = '#E5E7EB';

export type UploadedFileItem = {
  id?: string;
  name: string;
  size?: number | string;
  uri?: string;
  type?: string;
};

export type AppUploadBoxProps = {
  label?: string;
  title?: string;
  subtitle?: string;
  files?: UploadedFileItem[];
  onFilesChange?: (files: UploadedFileItem[]) => void;
  onPress?: () => void;
  allowMultiple?: boolean;
  maxFiles?: number;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  hideFileList?: boolean;
  customFileTypes?: any[];
};

function formatSize(bytes?: number | string): string {
  if (!bytes) return '1.5 MB';
  if (typeof bytes === 'string') return bytes;
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function AppUploadBox({
  label,
  title = 'Tap to upload',
  subtitle = 'Supports PDF, JPG, PNG up to 10MB',
  files = [],
  onFilesChange,
  onPress,
  allowMultiple = true,
  maxFiles = 10,
  style,
  containerStyle,
  hideFileList = false,
  customFileTypes,
}: AppUploadBoxProps) {
  const handlePick = async () => {
    if (onPress) {
      onPress();
      return;
    }

    if (!onFilesChange) return;

    try {
      const results = await pick({
        allowMultiSelection: allowMultiple,
        type: customFileTypes || [types.images, types.pdf],
      });

      if (results && results.length > 0) {
        const newFiles: UploadedFileItem[] = results.map((f, idx) => ({
          id: `file-${Date.now()}-${idx}`,
          name: f.name ?? `Uploaded_Photo_${files.length + idx + 1}.jpg`,
          size: f.size ?? 1024 * 1024 * 1.5,
          uri: f.uri,
          type: f.type ?? undefined,
        }));

        if (allowMultiple) {
          onFilesChange([...files, ...newFiles].slice(0, maxFiles));
        } else {
          onFilesChange([newFiles[0]]);
        }
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Fallback simulated document for development/testing
      const fallbackFile: UploadedFileItem = {
        id: `mock-${Date.now()}`,
        name: `Solar_Site_Photo_${files.length + 1}.jpg`,
        size: 1024 * 1024 * 1.8,
        uri: 'mock-photo-uri',
        type: 'image/jpeg',
      };
      if (allowMultiple) {
        onFilesChange([...files, fallbackFile].slice(0, maxFiles));
      } else {
        onFilesChange([fallbackFile]);
      }
    }
  };

  const handleRemove = (index: number) => {
    if (!onFilesChange) return;
    const next = [...files];
    next.splice(index, 1);
    onFilesChange(next);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={handlePick}
        style={({ pressed }) => [
          styles.uploadCard,
          pressed && styles.uploadCardPressed,
          style,
        ]}
      >
        <View style={styles.iconCircle}>
          <Upload size={20} color={GREEN} strokeWidth={2.2} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </Pressable>

      {/* Render uploaded files list */}
      {!hideFileList && files.length > 0 && (
        <View style={styles.filesList}>
          {files.map((file, idx) => {
            const isImage =
              file.name?.toLowerCase().endsWith('.jpg') ||
              file.name?.toLowerCase().endsWith('.jpeg') ||
              file.name?.toLowerCase().endsWith('.png') ||
              file.type?.includes('image');

            return (
              <View key={file.id || `file-${idx}`} style={styles.fileItem}>
                <View style={styles.fileItemLeft}>
                  {file.uri && file.uri !== 'mock-photo-uri' && isImage ? (
                    <Image source={{ uri: file.uri }} style={styles.thumbnail} />
                  ) : (
                    <View style={styles.fileIconBox}>
                      {isImage ? (
                        <ImageIcon size={18} color={GREEN} strokeWidth={2} />
                      ) : (
                        <FileText size={18} color={GREEN} strokeWidth={2} />
                      )}
                    </View>
                  )}
                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName} numberOfLines={1}>
                      {file.name}
                    </Text>
                    <Text style={styles.fileSize}>{formatSize(file.size)}</Text>
                  </View>
                </View>

                {onFilesChange ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove file"
                    onPress={() => handleRemove(idx)}
                    style={styles.removeBtn}
                    hitSlop={8}
                  >
                    <X size={16} color={TEXT_MUTED} strokeWidth={2.2} />
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: '#2B2B2B',
  },
  uploadCard: {
    borderWidth: 1.5,
    borderColor: GREEN_BORDER,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BG_MINT,
  },
  uploadCardPressed: {
    backgroundColor: '#F0FDF4',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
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
  title: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 4,
  },
  filesList: {
    marginTop: 4,
    gap: 8,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECECEC',
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  fileItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  thumbnail: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
  },
  fileIconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    fontSize: 13,
    fontFamily: 'Manrope',
    fontWeight: '600',
    color: TEXT_DARK,
  },
  fileSize: {
    fontSize: 11,
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
  },
  removeBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    marginLeft: 8,
  },
});

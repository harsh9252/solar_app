/**
 * File picking, validation, and multipart FormData helpers.
 */

import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';

export interface PickedFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export interface FileValidationOptions {
  maxSizeBytes?: number;
  allowedTypes?: string[];
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const DEFAULT_MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const EXTENSION_MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export function inferMimeType(name?: string | null, fallback?: string | null): string {
  if (fallback && fallback !== 'application/octet-stream') {
    return fallback;
  }
  if (name) {
    const ext = name.split('.').pop()?.toLowerCase();
    if (ext && EXTENSION_MIME_MAP[ext]) {
      return EXTENSION_MIME_MAP[ext];
    }
  }
  return fallback || 'application/octet-stream';
}

export function validateFile(
  file: PickedFile,
  options: FileValidationOptions = {},
): FileValidationResult {
  const maxSizeBytes = options.maxSizeBytes ?? DEFAULT_MAX_SIZE_BYTES;
  if (!file || !file.uri) {
    return { valid: false, error: 'Invalid file selected.' };
  }

  if (typeof file.size === 'number' && file.size > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '');
    return {
      valid: false,
      error: `${file.name || 'File'} exceeds the ${maxMb} MB limit.`,
    };
  }

  if (options.allowedTypes && options.allowedTypes.length > 0) {
    const mime = inferMimeType(file.name, file.type).toLowerCase();
    const matches = options.allowedTypes.some(allowed => {
      const normalized = allowed.toLowerCase();
      if (normalized.endsWith('/*')) {
        return mime.startsWith(normalized.slice(0, -1));
      }
      return mime === normalized;
    });
    if (!matches) {
      return {
        valid: false,
        error: `Unsupported file type (${mime}).`,
      };
    }
  }

  return { valid: true };
}

export interface PickDocumentOptions {
  allowMultiple?: boolean;
  type?: string[];
}

export async function pickDocument(
  options: PickDocumentOptions = {},
): Promise<PickedFile[]> {
  try {
    const results = await pick({
      allowMultiSelection: options.allowMultiple ?? false,
      type: options.type ?? [types.images, types.pdf],
    });

    return (results ?? []).map((item, idx) => {
      const name = item.name || `document_${Date.now()}_${idx}`;
      return {
        uri: item.uri,
        name,
        type: inferMimeType(name, item.type),
        size: typeof item.size === 'number' ? item.size : undefined,
      };
    });
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
      return [];
    }
    throw err;
  }
}

export interface PickImageOptions {
  allowMultiple?: boolean;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  allowsEditing?: boolean;
  aspect?: [number, number];
}

async function launchImagePicker(
  source: 'library' | 'camera',
  options: PickImageOptions = {},
): Promise<PickedFile[]> {
  const quality = options.quality ?? 0.7;
  const maxWidth = options.maxWidth ?? 1600;
  const maxHeight = options.maxHeight ?? 1600;

  // Try expo-image-picker if available
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ExpoImagePicker = require('expo-image-picker');
    if (ExpoImagePicker) {
      const fn =
        source === 'camera'
          ? ExpoImagePicker.launchCameraAsync
          : ExpoImagePicker.launchImageLibraryAsync;
      if (typeof fn === 'function') {
        const res = await fn({
          mediaTypes: ExpoImagePicker.MediaTypeOptions?.Images ?? 'images',
          allowsEditing: Boolean(options.allowsEditing),
          ...(options.aspect ? { aspect: options.aspect } : {}),
          allowsMultipleSelection:
            source === 'library' ? Boolean(options.allowMultiple) : false,
          quality,
        });
        if (res?.canceled || !Array.isArray(res?.assets)) {
          return [];
        }
        return res.assets.map((asset: Record<string, unknown>, idx: number) => {
          const uri = String(asset.uri || '');
          const name =
            (typeof asset.fileName === 'string' && asset.fileName) ||
            `photo_${Date.now()}_${idx}.jpg`;
          return {
            uri,
            name,
            type: inferMimeType(
              name,
              typeof asset.mimeType === 'string' ? asset.mimeType : 'image/jpeg',
            ),
            size: typeof asset.fileSize === 'number' ? asset.fileSize : undefined,
          };
        });
      }
    }
  } catch {
    // Not installed
  }

  // Try react-native-image-picker if available
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const RNImagePicker = require('react-native-image-picker');
    if (RNImagePicker) {
      const fn =
        source === 'camera'
          ? RNImagePicker.launchCamera
          : RNImagePicker.launchImageLibrary;
      if (typeof fn === 'function') {
        const res = await fn({
          mediaType: 'photo',
          quality,
          maxWidth,
          maxHeight,
          selectionLimit:
            source === 'library' && options.allowMultiple ? 0 : 1,
        });
        if (res?.didCancel || !Array.isArray(res?.assets)) {
          return [];
        }
        return res.assets.map((asset: Record<string, unknown>, idx: number) => {
          const uri = String(asset.uri || '');
          const name =
            (typeof asset.fileName === 'string' && asset.fileName) ||
            `photo_${Date.now()}_${idx}.jpg`;
          return {
            uri,
            name,
            type: inferMimeType(
              name,
              typeof asset.type === 'string' ? asset.type : 'image/jpeg',
            ),
            size: typeof asset.fileSize === 'number' ? asset.fileSize : undefined,
          };
        });
      }
    }
  } catch {
    // Not installed
  }

  throw new Error(
    'Image picker is not available. Install react-native-image-picker (or expo-image-picker) to use camera/gallery.',
  );
}

export function pickImage(options?: PickImageOptions): Promise<PickedFile[]> {
  return launchImagePicker('library', options);
}

export function pickCamera(options?: PickImageOptions): Promise<PickedFile[]> {
  return launchImagePicker('camera', options);
}

export type FormFieldValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number | boolean>;

export type FormFileMap = Record<
  string,
  PickedFile | PickedFile[] | null | undefined
>;

export type ArrayFieldEncoding = 'repeat' | 'bracket' | 'json';

/**
 * Single shared helper for encoding array fields into FormData.
 * Repeats the key by default (`key` or `key[]` if already bracketed).
 */
export function appendFormArray(
  formData: FormData,
  key: string,
  values: Array<string | number | boolean>,
  encoding: ArrayFieldEncoding = 'repeat',
): void {
  const filtered = values.filter(v => v !== undefined && v !== null);
  if (encoding === 'json') {
    formData.append(key, JSON.stringify(filtered));
    return;
  }
  const fieldKey =
    encoding === 'bracket' && !key.endsWith('[]') ? `${key}[]` : key;
  for (const item of filtered) {
    formData.append(fieldKey, String(item));
  }
}

/**
 * Builds multipart FormData.
 * - Appends file parts as { uri, name, type }
 * - Encodes array values via appendFormArray
 */
export function buildFormData(
  fields: Record<string, FormFieldValue> = {},
  files: FormFileMap = {},
  arrayEncoding: ArrayFieldEncoding = 'repeat',
): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      appendFormArray(formData, key, value, arrayEncoding);
    } else {
      formData.append(key, String(value));
    }
  }

  for (const [key, fileOrList] of Object.entries(files)) {
    if (!fileOrList) continue;
    const list = Array.isArray(fileOrList) ? fileOrList : [fileOrList];
    for (const file of list) {
      if (!file?.uri) continue;
      const part = {
        uri: file.uri,
        name: file.name || `upload_${Date.now()}`,
        type: inferMimeType(file.name, file.type),
      };
      formData.append(key, part as unknown as Blob);
    }
  }

  return formData;
}

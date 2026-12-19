/**
 * Protected file URL builder, auth headers, and download/share helpers.
 * Never embeds tokens in URLs.
 */

import { getApiUrl } from './env';
import { TOKEN_KEYS, tokenStore } from './tokenStore';

export type ProtectedFileFolder =
  | 'kyc'
  | 'dlp'
  | 'amc'
  | 'avatars'
  | 'requirements'
  | 'bids'
  | 'agreements'
  | 'projects'
  | 'chat'
  | 'payments'
  | 'invoices'
  | 'reviews'
  | 'issues'
  | 'support'
  | 'b2b';

export function fileUrl(
  folder: ProtectedFileFolder | string,
  filename: string,
): string {
  const cleanFolder = encodeURIComponent(folder.replace(/^\/+|\/+$/g, ''));
  const cleanFile = encodeURIComponent(filename.replace(/^\/+/, ''));
  return `${getApiUrl()}/files/${cleanFolder}/${cleanFile}`;
}

export async function authHeaders(): Promise<Record<string, string>> {
  const token = await tokenStore.getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function authHeadersSync(): Record<string, string> {
  const token = tokenStore.getCached(TOKEN_KEYS.ACCESS);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface DownloadFileOptions {
  filename?: string;
  share?: boolean;
}

export interface DownloadResult {
  uri: string;
  status: number;
}

export async function shareLocalFile(localUri: string): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Sharing = require('expo-sharing');
    if (Sharing && typeof Sharing.shareAsync === 'function') {
      await Sharing.shareAsync(localUri);
      return;
    }
  } catch {
    // Not installed
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Share = require('react-native-share');
    const openFn = Share?.default?.open ?? Share?.open;
    if (typeof openFn === 'function') {
      await openFn({ url: localUri });
      return;
    }
  } catch {
    // Not installed
  }

  throw new Error(
    'File sharing is not available. Install react-native-share (or expo-sharing) to share downloaded files.',
  );
}

/**
 * Downloads a protected file using Authorization headers (never token in URL)
 * and optionally opens the native share sheet.
 */
export async function downloadFile(
  folderOrUrl: ProtectedFileFolder | string,
  filename?: string,
  options: DownloadFileOptions = {},
): Promise<DownloadResult> {
  const targetUrl =
    folderOrUrl.startsWith('http://') || folderOrUrl.startsWith('https://')
      ? folderOrUrl
      : fileUrl(folderOrUrl, filename ?? 'download');

  const safeName = (
    options.filename ||
    filename ||
    targetUrl.split('/').pop() ||
    `file_${Date.now()}`
  ).replace(/[^a-zA-Z0-9._-]/g, '_');

  const headers = await authHeaders();

  // Try expo-file-system if installed
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const FileSystem = require('expo-file-system');
    if (FileSystem && typeof FileSystem.downloadAsync === 'function') {
      const dest = `${FileSystem.cacheDirectory ?? ''}${safeName}`;
      const res = await FileSystem.downloadAsync(targetUrl, dest, { headers });
      if (res.status >= 400) {
        throw new Error(`Download failed with status ${res.status}`);
      }
      if (options.share) {
        await shareLocalFile(res.uri);
      }
      return { uri: res.uri, status: res.status };
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Download failed')) {
      throw err;
    }
  }

  // Try react-native-fs if installed
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const RNFS = require('react-native-fs');
    const fs = RNFS?.default ?? RNFS;
    if (fs && typeof fs.downloadFile === 'function') {
      const dest = `${fs.CachesDirectoryPath}/${safeName}`;
      const job = fs.downloadFile({
        fromUrl: targetUrl,
        toFile: dest,
        headers,
      });
      const res = await job.promise;
      if (res.statusCode >= 400) {
        throw new Error(`Download failed with status ${res.statusCode}`);
      }
      const localUri = dest.startsWith('file://') ? dest : `file://${dest}`;
      if (options.share) {
        await shareLocalFile(localUri);
      }
      return { uri: localUri, status: res.statusCode };
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Download failed')) {
      throw err;
    }
  }

  throw new Error(
    'File download is not available. Install react-native-fs (or expo-file-system) to download protected files.',
  );
}

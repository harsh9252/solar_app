/**
 * Secure token store for ZBE auth tokens with an in-memory cache.
 *
 * Keys:
 * - zbe_access
 * - zbe_refresh
 * - zbe_login_token
 *
 * Never stores tokens in AsyncStorage and never logs token values.
 */

export const TOKEN_KEYS = {
  ACCESS: 'zbe_access',
  REFRESH: 'zbe_refresh',
  LOGIN_TOKEN: 'zbe_login_token',
} as const;

export type TokenKey = (typeof TOKEN_KEYS)[keyof typeof TOKEN_KEYS];

export interface SecureStorageBackend {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const memoryCache = new Map<TokenKey, string | null>();
const fallbackStore = new Map<string, string>();
let warnedNoNativeStore = false;
let customBackend: SecureStorageBackend | null = null;

function resolveBackend(): SecureStorageBackend {
  if (customBackend) {
    return customBackend;
  }

  // Try expo-secure-store if present in the runtime
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const expoSecureStore = require('expo-secure-store');
    if (
      expoSecureStore &&
      typeof expoSecureStore.getItemAsync === 'function' &&
      typeof expoSecureStore.setItemAsync === 'function' &&
      typeof expoSecureStore.deleteItemAsync === 'function'
    ) {
      return {
        getItem: (key: string) => expoSecureStore.getItemAsync(key),
        setItem: (key: string, value: string) =>
          expoSecureStore.setItemAsync(key, value),
        removeItem: (key: string) => expoSecureStore.deleteItemAsync(key),
      };
    }
  } catch {
    // Not installed
  }

  // Try react-native-keychain if present in the runtime
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Keychain = require('react-native-keychain');
    if (
      Keychain &&
      typeof Keychain.getGenericPassword === 'function' &&
      typeof Keychain.setGenericPassword === 'function' &&
      typeof Keychain.resetGenericPassword === 'function'
    ) {
      return {
        getItem: async (key: string) => {
          const res = await Keychain.getGenericPassword({ service: key });
          return res && typeof res === 'object' ? res.password : null;
        },
        setItem: async (key: string, value: string) => {
          await Keychain.setGenericPassword(key, value, { service: key });
        },
        removeItem: async (key: string) => {
          await Keychain.resetGenericPassword({ service: key });
        },
      };
    }
  } catch {
    // Not installed
  }

  if (typeof __DEV__ !== 'undefined' && __DEV__ && !warnedNoNativeStore) {
    warnedNoNativeStore = true;
    console.warn(
      '[tokenStore] No native secure storage package (expo-secure-store or react-native-keychain) is linked. Using in-memory token store for this session.',
    );
  }

  return {
    getItem: async (key: string) => fallbackStore.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      fallbackStore.set(key, value);
    },
    removeItem: async (key: string) => {
      fallbackStore.delete(key);
    },
  };
}

/**
 * Allows injecting a custom SecureStorageBackend (e.g., for testing or native bridges).
 */
export function setSecureStorageBackend(
  backend: SecureStorageBackend | null,
): void {
  customBackend = backend;
}

export async function getToken(key: TokenKey): Promise<string | null> {
  if (memoryCache.has(key)) {
    return memoryCache.get(key) ?? null;
  }
  const value = await resolveBackend().getItem(key);
  memoryCache.set(key, value ?? null);
  return value ?? null;
}

export function getCachedToken(key: TokenKey): string | null {
  return memoryCache.get(key) ?? null;
}

export async function setToken(key: TokenKey, value: string): Promise<void> {
  memoryCache.set(key, value);
  await resolveBackend().setItem(key, value);
}

export async function removeToken(key: TokenKey): Promise<void> {
  memoryCache.set(key, null);
  await resolveBackend().removeItem(key);
}

export async function hydrateTokens(): Promise<void> {
  await Promise.all([
    getToken(TOKEN_KEYS.ACCESS),
    getToken(TOKEN_KEYS.REFRESH),
    getToken(TOKEN_KEYS.LOGIN_TOKEN),
  ]);
}

export async function clearTokens(): Promise<void> {
  memoryCache.set(TOKEN_KEYS.ACCESS, null);
  memoryCache.set(TOKEN_KEYS.REFRESH, null);
  memoryCache.set(TOKEN_KEYS.LOGIN_TOKEN, null);
  const backend = resolveBackend();
  await Promise.all([
    backend.removeItem(TOKEN_KEYS.ACCESS),
    backend.removeItem(TOKEN_KEYS.REFRESH),
    backend.removeItem(TOKEN_KEYS.LOGIN_TOKEN),
  ]);
}

export function resetTokenCacheForTesting(): void {
  memoryCache.clear();
  fallbackStore.clear();
}

export const tokenStore = {
  KEYS: TOKEN_KEYS,
  get: getToken,
  getCached: getCachedToken,
  set: setToken,
  remove: removeToken,
  hydrate: hydrateTokens,
  clear: clearTokens,
  getAccessToken: () => getToken(TOKEN_KEYS.ACCESS),
  getRefreshToken: () => getToken(TOKEN_KEYS.REFRESH),
  getLoginToken: () => getToken(TOKEN_KEYS.LOGIN_TOKEN),
  setAccessToken: (token: string) => setToken(TOKEN_KEYS.ACCESS, token),
  setRefreshToken: (token: string) => setToken(TOKEN_KEYS.REFRESH, token),
  setLoginToken: (token: string) => setToken(TOKEN_KEYS.LOGIN_TOKEN, token),
  setAuthTokens: async (tokens: {
    accessToken: string;
    refreshToken?: string | null;
  }) => {
    await setToken(TOKEN_KEYS.ACCESS, tokens.accessToken);
    if (tokens.refreshToken) {
      await setToken(TOKEN_KEYS.REFRESH, tokens.refreshToken);
    }
  },
};

export default tokenStore;

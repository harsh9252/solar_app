/**
 * Lightweight AsyncStorage wrapper with an in-memory fallback.
 *
 * Uses @react-native-async-storage/async-storage if linked in the runtime;
 * otherwise falls back to an in-memory Map so tests and unlinked builds work
 * without adding new npm dependencies.
 *
 * NOTE: Never store auth tokens here — use tokenStore.ts instead.
 */

export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const memoryFallback = new Map<string, string>();
let customStorage: KeyValueStorage | null = null;

function resolveStorage(): KeyValueStorage {
  if (customStorage) {
    return customStorage;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@react-native-async-storage/async-storage');
    const asyncStorage = mod?.default ?? mod;
    if (
      asyncStorage &&
      typeof asyncStorage.getItem === 'function' &&
      typeof asyncStorage.setItem === 'function' &&
      typeof asyncStorage.removeItem === 'function'
    ) {
      return asyncStorage as KeyValueStorage;
    }
  } catch {
    // Not installed; use in-memory fallback
  }

  return {
    getItem: async (key: string) => memoryFallback.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      memoryFallback.set(key, value);
    },
    removeItem: async (key: string) => {
      memoryFallback.delete(key);
    },
  };
}

export function setStorageBackendForTesting(
  backend: KeyValueStorage | null,
): void {
  customStorage = backend;
}

export function resetMemoryStorageForTesting(): void {
  memoryFallback.clear();
}

export async function getStorageItem(key: string): Promise<string | null> {
  try {
    return await resolveStorage().getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

export async function setStorageItem(key: string, value: string): Promise<void> {
  memoryFallback.set(key, value);
  try {
    await resolveStorage().setItem(key, value);
  } catch {
    // Ignore storage write failure; in-memory copy is still updated
  }
}

export async function removeStorageItem(key: string): Promise<void> {
  memoryFallback.delete(key);
  try {
    await resolveStorage().removeItem(key);
  } catch {
    // Ignore storage remove failure
  }
}

export async function getStorageJson<T>(key: string): Promise<T | null> {
  const raw = await getStorageItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setStorageJson(
  key: string,
  value: unknown,
): Promise<void> {
  await setStorageItem(key, JSON.stringify(value));
}

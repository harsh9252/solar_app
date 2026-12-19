/**
 * Environment configuration for ZBE Mobile App.
 *
 * Reads EXPO_PUBLIC_API_URL without hardcoding any fallback URL.
 */

const ENV_KEY = 'EXPO_PUBLIC_API_URL';

declare const process: { env: Record<string, string | undefined> };

function readEnvApiUrl(): string | undefined {
  let directEnv: string | undefined;
  try {
    directEnv = process.env.EXPO_PUBLIC_API_URL;
  } catch {
    directEnv = undefined;
  }

  const g =
    typeof globalThis !== 'undefined'
      ? (globalThis as Record<string, unknown>)
      : undefined;

  const proc = g?.process as
    | { env?: Record<string, string | undefined> }
    | undefined;
  const fromProcess = directEnv ?? proc?.env?.[ENV_KEY];
  const fromGlobal = g?.[ENV_KEY];

  const raw =
    typeof fromProcess === 'string'
      ? fromProcess
      : typeof fromGlobal === 'string'
        ? fromGlobal
        : undefined;

  return raw?.trim().replace(/\/+$/, '') || undefined;
}

/**
 * Returns the configured API base URL (e.g. https://zbe-api.onrender.com/api/v1).
 * Logs a clear dev error and throws if EXPO_PUBLIC_API_URL is missing.
 */
export function getApiUrl(): string {
  const url = readEnvApiUrl();
  if (!url) {
    const message =
      `[ZBE Env] Missing ${ENV_KEY}. Set ${ENV_KEY}=https://zbe-api.onrender.com/api/v1 in your .env file (see .env.example).`;
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.error(message);
    }
    throw new Error(message);
  }
  return url;
}

export const ENV = {
  get API_URL(): string {
    return getApiUrl();
  },
};

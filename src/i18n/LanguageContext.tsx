import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { NativeModules } from 'react-native';
import { TRANSLATIONS, TranslationKey, TranslationRecord } from './translations';

export interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: TranslationKey) => string;
  translations: TranslationRecord;
}

const defaultLanguage = 'English';
const LANGUAGE_STORAGE_KEY = 'zbe_language';

async function readPersistedLanguage(): Promise<string | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorage = require('@react-native-async-storage/async-storage');
    const fn = AsyncStorage?.default?.getItem ?? AsyncStorage?.getItem;
    if (typeof fn === 'function') {
      const saved = await fn(LANGUAGE_STORAGE_KEY);
      if (typeof saved === 'string' && saved.trim()) return saved;
    }
  } catch {
    // Not installed
  }

  try {
    if (NativeModules?.RNFSManager) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const RNFS = require('react-native-fs');
      const fs = RNFS?.default ?? RNFS;
      if (fs?.DocumentDirectoryPath && typeof fs.readFile === 'function') {
        const path = `${fs.DocumentDirectoryPath}/${LANGUAGE_STORAGE_KEY}.txt`;
        const exists = await fs.exists(path);
        if (exists) {
          const saved = await fs.readFile(path, 'utf8');
          if (typeof saved === 'string' && saved.trim()) return saved.trim();
        }
      }
    }
  } catch {
    // Not available in test/non-native runtime
  }

  return null;
}

async function writePersistedLanguage(lang: string): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorage = require('@react-native-async-storage/async-storage');
    const fn = AsyncStorage?.default?.setItem ?? AsyncStorage?.setItem;
    if (typeof fn === 'function') {
      await fn(LANGUAGE_STORAGE_KEY, lang);
      return;
    }
  } catch {
    // Not installed
  }

  try {
    if (NativeModules?.RNFSManager) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const RNFS = require('react-native-fs');
      const fs = RNFS?.default ?? RNFS;
      if (fs?.DocumentDirectoryPath && typeof fs.writeFile === 'function') {
        const path = `${fs.DocumentDirectoryPath}/${LANGUAGE_STORAGE_KEY}.txt`;
        await fs.writeFile(path, lang, 'utf8');
      }
    }
  } catch {
    // Ignore in test/non-native runtime
  }
}

const LanguageContext = createContext<LanguageContextType>({
  language: defaultLanguage,
  setLanguage: () => {},
  t: (key: TranslationKey) => TRANSLATIONS[defaultLanguage]?.[key] ?? key,
  translations: TRANSLATIONS[defaultLanguage],
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<string>(defaultLanguage);

  useEffect(() => {
    let active = true;
    readPersistedLanguage().then(saved => {
      if (active && saved && TRANSLATIONS[saved]) {
        setLanguageState(saved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang: string) => {
    setLanguageState(lang);
    writePersistedLanguage(lang).catch(() => {});
  }, []);

  const value = useMemo<LanguageContextType>(() => {
    const currentTranslations = TRANSLATIONS[language] ?? TRANSLATIONS[defaultLanguage];
    const fallbackTranslations = TRANSLATIONS[defaultLanguage];

    return {
      language,
      setLanguage,
      t: (key: TranslationKey) =>
        currentTranslations[key] ?? fallbackTranslations[key] ?? key,
      translations: currentTranslations,
    };
  }, [language, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

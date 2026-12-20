import React, { useState } from 'react';
import OnboardingScreen from '../Common/OnboardingScreen';
import {
  getVendorErrorMessage,
  updateVendorLanguage,
} from '../../../api/vendor';
import { useLanguage } from '../../../i18n/LanguageContext';

/**
 * Language selection reached from Vendor Account > Language.
 * Reuses the onboarding language screen and persists via PUT /vendor/language.
 */
export type VendorLanguageScreenProps = {
  onBack?: () => void;
  onContinue?: (languageName: string) => void;
};

export default function VendorLanguageScreen({
  onBack,
  onContinue,
}: VendorLanguageScreenProps) {
  const { setLanguage } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <OnboardingScreen
      onBack={onBack}
      loading={saving}
      error={error}
      onContinue={async (language) => {
        if (saving) return;
        setSaving(true);
        setError(null);
        setLanguage(language);
        try {
          await updateVendorLanguage(language);
          onContinue?.(language);
          onBack?.();
        } catch (err) {
          setError(getVendorErrorMessage(err));
        } finally {
          setSaving(false);
        }
      }}
    />
  );
}

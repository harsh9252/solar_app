import React, { useState } from 'react';
import OnboardingScreen from '../Common/OnboardingScreen';
import { updateLanguage } from '../../../api/customer';
import { isApiError } from '../../../api/errors';
import { useLanguage } from '../../../i18n/LanguageContext';

/**
 * Language selection reached from Profile > Profile Information ke niche
 * "Language" row. Reuses the onboarding language screen so both look and
 * behave identically (tap a row -> language changes immediately).
 */
export type LanguageScreenProps = {
  onBack?: () => void;
  onContinue?: (language: string) => void;
};

export default function LanguageScreen({
  onBack,
  onContinue,
}: LanguageScreenProps) {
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
          await updateLanguage(language);
          onContinue?.(language);
          onBack?.();
        } catch (err) {
          if (isApiError(err)) {
            setError(
              err.status === 429
                ? 'Too many attempts, try later'
                : err.message,
            );
          } else {
            setError('Could not save language preference. Please try again.');
          }
        } finally {
          setSaving(false);
        }
      }}
    />
  );
}

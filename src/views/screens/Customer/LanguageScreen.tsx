import React from 'react';
import OnboardingScreen from '../Common/OnboardingScreen';
import { updateLanguage } from '../../../api/customer';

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
  return (
    <OnboardingScreen
      onBack={onBack}
      onContinue={(language) => {
        updateLanguage(language).catch(() => {
          // Persisted locally via LanguageContext; ignore transient network/rate-limit errors
        });
        onContinue?.(language);
        onBack?.();
      }}
    />
  );
}

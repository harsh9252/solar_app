import React from 'react';
import OnboardingScreen from '../Common/OnboardingScreen';

/**
 * Language selection reached from the account/nav language entry.
 * Reuses the onboarding language screen so both look and behave
 * identically (tap a row -> language changes immediately).
 */
export type VendorLanguageScreenProps = {
  onBack?: () => void;
  onContinue?: (languageName: string) => void;
};

export default function VendorLanguageScreen({
  onBack,
  onContinue,
}: VendorLanguageScreenProps) {
  return (
    <OnboardingScreen
      onBack={onBack}
      onContinue={(language) => {
        onContinue?.(language);
        onBack?.();
      }}
    />
  );
}

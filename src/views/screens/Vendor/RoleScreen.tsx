import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Box,
  Factory,
  Truck,
  ShoppingCart,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import StatusBanner from '../../components/common/StatusBanner';
import { useLanguage } from '../../../i18n/LanguageContext';
import {
  getCachedVendorStatus,
  getVendorErrorMessage,
  setBusinessType,
} from '../../../api/vendor';

const GREEN = '#007E3E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type VendorProfile =
  | 'manufacturer'
  | 'distributor'
  | 'dealer'
  | 'epc';

type RoleScreenProps = {
  onContinue?: (profile: VendorProfile) => void;
  onBack?: () => void;
};

type RoleOption = {
  key: VendorProfile;
  titleKey: string;
  descKey: string;
  Icon: React.ComponentType<{ size: number; color: string; strokeWidth: number }>;
};

const ROLES: RoleOption[] = [
  {
    key: 'manufacturer',
    titleKey: 'vendorManufacturer',
    descKey: 'vendorManufacturerDesc',
    Icon: Factory,
  },
  {
    key: 'distributor',
    titleKey: 'vendorDistributor',
    descKey: 'vendorDistributorDesc',
    Icon: Truck,
  },
  {
    key: 'dealer',
    titleKey: 'vendorDealer',
    descKey: 'vendorDealerDesc',
    Icon: ShoppingCart,
  },
  {
    key: 'epc',
    titleKey: 'vendorEpc',
    descKey: 'vendorEpcDesc',
    Icon: Box,
  },
];

export default function RoleScreen({
  onContinue,
  onBack,
}: RoleScreenProps) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<VendorProfile>(() => {
    const bt = getCachedVendorStatus()?.businessType;
    if (bt === 'installer') return 'manufacturer';
    if (bt === 'distributor' || bt === 'dealer' || bt === 'epc') return bt;
    return 'manufacturer';
  });
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    const bt = getCachedVendorStatus()?.businessType;
    if (bt === 'installer') setSelected('manufacturer');
    else if (bt === 'distributor' || bt === 'dealer' || bt === 'epc') {
      setSelected(bt);
    }
  }, []);

  const handleContinue = async () => {
    if (submitting) return;
    setSubmitting(true);
    setApiError(null);
    try {
      await setBusinessType(selected);
      onContinue?.(selected);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button */}
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        {/* Heading */}
        <View style={styles.headingBlock}>
          <Text style={styles.heading}>{t('selectYourProfile')}</Text>
          <Text style={styles.subtitle}>{t('selectYourProfileSubtitle')}</Text>
        </View>

        {/* Role cards */}
        <View style={styles.cards}>
          {ROLES.map(({ key, titleKey, descKey, Icon }) => {
            const isSelected = selected === key;
            return (
              <Pressable
                key={key}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  setSelected(key);
                  setApiError(null);
                }}
                style={({ pressed }) => [
                  styles.card,
                  isSelected && styles.cardSelected,
                  pressed && styles.cardPressed,
                ]}
              >
                {/* Thick green edge on the selected card */}
                {isSelected && <View style={styles.cardAccent} />}

                {/* Icon box */}
                <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                  <Icon
                    size={20}
                    color={isSelected ? '#FFFFFF' : '#6B7280'}
                    strokeWidth={1.8}
                  />
                </View>

                {/* Text */}
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>{t(titleKey as any)}</Text>
                  <Text style={styles.cardDesc}>{t(descKey as any)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onDismiss={() => setApiError(null)}
            style={{ marginTop: 14 }}
          />
        ) : null}
      </ScrollView>

      {/* Footer button */}
      <View style={styles.footer}>
        <AppButton
          accessibilityLabel={t('continue')}
          height={48}
          title={t('continue')}
          loading={submitting}
          disabled={submitting}
          onPress={handleContinue}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },

  /* back button */
  backButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
  },
  backButtonPressed: { opacity: 0.75 },

  /* heading */
  headingBlock: {
    width: '100%',
    gap: 8,
    marginBottom: 20,
  },
  heading: {
    color: '#232323',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontStyle: 'normal',
    lineHeight: 26,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subtitle: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: 0,
  },

  /* cards */
  cards: {
    width: '100%',
    gap: 12,
  },
  card: {
    width: '100%',
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 22,
    paddingRight: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  cardSelected: {
    borderColor: GREEN,
    elevation: 2,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 7,
    backgroundColor: GREEN,
  },
  cardPressed: { opacity: 0.85 },

  /* icon box */
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: GREEN,
  },

  /* copy */
  cardCopy: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    color: '#303030',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  cardDesc: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 13,
    letterSpacing: 0,
  },

  /* radio */
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#D7DFDA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: GREEN,
    backgroundColor: GREEN,
  },
  radioDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FFFFFF',
  },

  /* footer */
  footer: {
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FAFAFA',
  },
});

import React, { useEffect, useState } from 'react';
import {
  Platform,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  BatteryCharging,
  Cog,
  Droplets,
  Flame,
  SolarPanel,
  Wind,
} from 'lucide-react-native';
import AppButton from '../../components/common/AppButton';
import StatusBanner from '../../components/common/StatusBanner';
import {
  getCachedVendorProfile,
  getVendorErrorMessage,
  getVendorProfile,
  updateVendorProfile,
} from '../../../api/vendor';

type IconComponent = React.ComponentType<React.ComponentProps<typeof SolarPanel>>;

type SystemOption = {
  id: string;
  label: string;
  Icon: IconComponent;
};

const SYSTEMS: SystemOption[] = [
  { id: 'rooftop-solar', label: 'Rooftop solar', Icon: SolarPanel },
  { id: 'solar-heater', label: 'Solar heater', Icon: Flame },
  { id: 'wind-turbine', label: 'Wind Turbine', Icon: Wind },
  { id: 'solar-pump', label: 'Solar pump', Icon: Droplets },
  { id: 'battery', label: 'Battery energy storage', Icon: BatteryCharging },
  { id: 'bos', label: 'BOS(balance of system)', Icon: Cog },
];

const COLORS = {
  background: '#F9F9F9',
  primary: '#007E3E',
  primaryLight: '#E8F5E9',
  chipBorder: '#E4E4E4',
  chipBg: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#4A4A4A',
};

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type Props = {
  onBack?: () => void;
  onContinue?: (selectedIds: string[]) => void;
  initialSelected?: string[];
};

const SelectSystemsScreen: React.FC<Props> = ({
  onBack,
  onContinue,
  initialSelected = ['battery'],
}) => {
  const [selected, setSelected] = useState<string[]>(() => {
    const cached = getCachedVendorProfile();
    if (cached?.systems && cached.systems.length > 0) return cached.systems;
    return initialSelected;
  });
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const cached = getCachedVendorProfile();
    if (!cached?.systems) {
      getVendorProfile()
        .then(profile => {
          if (active && profile?.systems && profile.systems.length > 0) {
            setSelected(profile.systems);
          }
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, []);

  const toggle = (id: string) => {
    setApiError(null);
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleContinue = async () => {
    if (selected.length === 0 || submitting) return;
    setSubmitting(true);
    setApiError(null);
    try {
      await updateVendorProfile({ systems: selected });
      onContinue?.(selected);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.container}>
        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </TouchableOpacity>

        {/* Title */}
        <Text style={styles.title}>Select Systems</Text>

        {/* Chips */}
        <ScrollView
          contentContainerStyle={styles.chipsWrap}
          showsVerticalScrollIndicator={false}
        >
          {SYSTEMS.map(({ id, label, Icon }) => {
            const isSelected = selected.includes(id);
            return (
              <TouchableOpacity
                key={id}
                activeOpacity={0.8}
                onPress={() => toggle(id)}
                style={[styles.chip, isSelected && styles.chipSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
              >
                <Icon
                  size={16}
                  color={isSelected ? COLORS.primary : COLORS.textMuted}
                  strokeWidth={2}
                  style={styles.chipIcon}
                />
                <Text
                  style={[styles.chipText, isSelected && styles.chipTextSelected]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onDismiss={() => setApiError(null)}
            style={{ marginBottom: 8 }}
          />
        ) : null}

        {/* Continue button */}
        <View
          style={[
            styles.footer,
            selected.length === 0 && styles.continueDisabled,
          ]}
          pointerEvents={selected.length === 0 ? 'none' : 'auto'}
        >
          <AppButton
            accessibilityLabel="Continue"
            height={48}
            title="Continue"
            loading={submitting}
            disabled={submitting || selected.length === 0}
            onPress={handleContinue}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: COLORS.text,
    marginTop: 24,
    marginBottom: 20,
    lineHeight: 26,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.chipBorder,
    backgroundColor: COLORS.chipBg,
  },
  chipSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: 'rgba(0, 126, 62, 0.24)',
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: 0,
  },
  chipTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  footer: {
    marginHorizontal: -16,
    paddingTop: 8,
  },
  continueDisabled: {
    opacity: 0.5,
  },
});

export default SelectSystemsScreen;

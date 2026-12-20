import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ArrowRight,
  BatteryCharging,
  Boxes,
  Building2,
  Droplets,
  Factory,
  Flame,
  Home,
  SolarPanel,
  Sun,
  Wind,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StatusBanner from '../../../components/common/StatusBanner';
import {
  POST_REQUIREMENT_HEADER_BOTTOM,
  POST_REQUIREMENT_HEADER_TITLE,
  POST_REQUIREMENT_HEADER_TOP,
  POST_REQUIREMENT_HEADING,
  POST_REQUIREMENT_PROGRESS_TRACK,
  PostRequirementBackButton,
} from './postRequirementShared';

const GREEN = '#007E3E';
const GREEN_SOFT = '#E8F5E9';
const CHIP_ACTIVE_TEXT = '#1B7A3D';
const INK = '#141414';
const MUTED = '#9A9A9A';
const CHIP_BORDER = '#E8E8E8';
const PAGE = 20;

type PropertyType = 'residential' | 'commercial' | 'industrial';

type SystemType =
  | 'rooftop'
  | 'heater'
  | 'battery'
  | 'pump'
  | 'solarBattery'
  | 'wind'
  | 'bos';

const PROPERTY_TYPES: {
  key: PropertyType;
  label: string;
  icon: typeof Home;
}[] = [
  { key: 'residential', label: 'Residential', icon: Home },
  { key: 'commercial', label: 'Commercial', icon: Building2 },
  { key: 'industrial', label: 'Industrial', icon: Factory },
];

const SYSTEM_TYPES: {
  key: SystemType;
  label: string;
  icon: typeof Home;
}[] = [
  { key: 'rooftop', label: 'Rooftop solar', icon: SolarPanel },
  { key: 'heater', label: 'Solar heater', icon: Flame },
  { key: 'battery', label: 'Battery energy storage', icon: BatteryCharging },
  { key: 'pump', label: 'Solar pump', icon: Droplets },
  { key: 'solarBattery', label: 'Solar + battery energy storage', icon: Sun },
  { key: 'wind', label: 'Wind Turbine', icon: Wind },
  { key: 'bos', label: 'BOS(balance of system)', icon: Boxes },
];

export type RequirementSelection = {
  title: string;
  propertyType: PropertyType | null;
  systemTypes: SystemType[];
};

type LocationScreenProps = {
  headerTitle?: string;
  initialSelection?: RequirementSelection;
  externalErrors?: {
    title?: string;
    propertyType?: string;
    systemTypes?: string;
  };
  bannerMessage?: string | null;
  onDismissBanner?: () => void;
  onDraftChange?: (selection: RequirementSelection) => void;
  onBack?: () => void;
  onContinue?: (selection: RequirementSelection) => void;
};

function Chip({
  label,
  icon: Icon,
  selected,
  onPress,
}: {
  label: string;
  icon: typeof Home;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        (selected || pressed) && styles.chipSelected,
        pressed && styles.pressed,
      ]}
    >
      {({ pressed }) => {
        const active = selected || pressed;
        return (
          <>
            <Icon
              size={14}
              color={active ? CHIP_ACTIVE_TEXT : '#5E5E5E'}
              strokeWidth={1.8}
            />
            <Text style={[styles.chipText, active && styles.chipTextSelected]}>
              {label}
            </Text>
          </>
        );
      }}
    </Pressable>
  );
}

export default function LocationScreen({
  headerTitle = 'Post Requirement',
  initialSelection,
  externalErrors,
  bannerMessage,
  onDismissBanner,
  onDraftChange,
  onBack,
  onContinue,
}: LocationScreenProps) {
  const insets = useSafeAreaInsets();
  const titleInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [title, setTitle] = useState(initialSelection?.title ?? '');
  const [titleFocused, setTitleFocused] = useState(false);
  const [propertyType, setPropertyType] = useState<PropertyType | null>(
    initialSelection?.propertyType !== undefined
      ? initialSelection.propertyType
      : 'residential',
  );
  const [systemTypes, setSystemTypes] = useState<SystemType[]>(
    initialSelection?.systemTypes ?? ['solarBattery'],
  );
  const [errors, setErrors] = useState<{
    title?: string;
    propertyType?: string;
    systemTypes?: string;
  }>({});

  useEffect(() => {
    if (!initialSelection) return;
    setTitle(initialSelection.title ?? '');
    setPropertyType(
      initialSelection.propertyType !== undefined
        ? initialSelection.propertyType
        : 'residential',
    );
    setSystemTypes(
      initialSelection.systemTypes?.length
        ? initialSelection.systemTypes
        : ['solarBattery'],
    );
  }, [initialSelection]);

  useEffect(() => {
    if (externalErrors) {
      setErrors(externalErrors);
    }
  }, [externalErrors]);

  const toggleSystemType = (key: SystemType) => {
    setSystemTypes(current => {
      const next = current.includes(key)
        ? current.filter(item => item !== key)
        : [...current, key];
      onDraftChange?.({ title, propertyType, systemTypes: next });
      return next;
    });
    setErrors(current => ({ ...current, systemTypes: undefined }));
  };

  const handleContinue = () => {
    const nextErrors: { title?: string; propertyType?: string; systemTypes?: string } = {};
    if (!title.trim()) nextErrors.title = 'Please enter a project title';
    if (!propertyType) nextErrors.propertyType = 'Please select a property type';
    if (systemTypes.length === 0) nextErrors.systemTypes = 'Please select at least one system type';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onContinue?.({ title: title.trim(), propertyType, systemTypes });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + POST_REQUIREMENT_HEADER_TOP },
        ]}
      >
        <PostRequirementBackButton onPress={onBack} style={styles.backButton} />
        <Text style={styles.headerTitle}>{headerTitle}</Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepText}>Step 1 of 4</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {bannerMessage ? (
          <StatusBanner
            message={bannerMessage}
            variant="error"
            onDismiss={onDismissBanner}
            style={{ marginBottom: 12 }}
          />
        ) : null}

        <Text style={styles.heading}>
          What solar solutions are you looking for?
        </Text>

        <View style={styles.field}>
          <Text style={styles.label}>PROJECT TITLE</Text>
          <Pressable
            onPress={() => titleInputRef.current?.focus()}
            style={[
              styles.inputCard,
              titleFocused && styles.inputCardFocused,
              !!errors.title && styles.inputCardError,
            ]}
          >
            <TextInput
              ref={titleInputRef}
              accessibilityLabel="Project title"
              autoComplete="off"
              importantForAutofill="no"
              onBlur={() => setTitleFocused(false)}
              onChangeText={(value) => {
                setTitle(value);
                setErrors(current => ({ ...current, title: undefined }));
                onDraftChange?.({ title: value, propertyType, systemTypes });
              }}
              onFocus={() => setTitleFocused(true)}
              placeholder="e.g., Rooftop Solar for 3-Bedroom Home"
              placeholderTextColor={MUTED}
              style={styles.input}
              underlineColorAndroid="transparent"
              value={title}
            />
          </Pressable>
          {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>PROPERTY TYPE</Text>
          <View style={styles.chipWrap}>
            {PROPERTY_TYPES.map(item => (
              <Chip
                key={item.key}
                icon={item.icon}
                label={item.label}
                onPress={() => {
                  setPropertyType(item.key);
                  setErrors(current => ({ ...current, propertyType: undefined }));
                  onDraftChange?.({ title, propertyType: item.key, systemTypes });
                }}
                selected={propertyType === item.key}
              />
            ))}
          </View>
          {errors.propertyType ? (
            <Text style={styles.errorText}>{errors.propertyType}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>SYSTEM TYPE</Text>
          <View style={styles.chipWrap}>
            {SYSTEM_TYPES.map(item => (
              <Chip
                key={item.key}
                icon={item.icon}
                label={item.label}
                onPress={() => toggleSystemType(item.key)}
                selected={systemTypes.includes(item.key)}
              />
            ))}
          </View>
          {errors.systemTypes ? (
            <Text style={styles.errorText}>{errors.systemTypes}</Text>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityLabel="Continue"
          accessibilityRole="button"
          onPress={handleContinue}
          style={({ pressed }) => [styles.continueButton, pressed && styles.pressed]}
        >
          <Text style={styles.continueText}>Continue</Text>
          <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  pressed: { opacity: 0.85 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PAGE,
    paddingBottom: POST_REQUIREMENT_HEADER_BOTTOM,
  },
  backButton: {
    position: 'absolute',
    left: PAGE,
    bottom: POST_REQUIREMENT_HEADER_BOTTOM - 1,
  },
  headerTitle: POST_REQUIREMENT_HEADER_TITLE,

  progressSection: {
    paddingHorizontal: PAGE,
    gap: 6,
    paddingBottom: 4,
  },
  progressTrack: POST_REQUIREMENT_PROGRESS_TRACK,
  progressFill: {
    width: '25%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#007E3E',
  },
  stepText: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    textAlign: 'right',
  },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: PAGE, paddingTop: 16, paddingBottom: 20 },

  heading: POST_REQUIREMENT_HEADING,

  field: { marginTop: 22 },
  label: {
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  inputCard: {
    height: 54,
    marginTop: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  inputCardError: {
    borderColor: '#D92D20',
  },
  errorText: {
    marginTop: 6,
    color: '#D92D20',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  inputCardFocused: {
    borderColor: '#007E3E',
    borderWidth: 1.5,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 4,
  },
  input: {
    width: '100%',
    height: '100%',
    padding: 0,
    backgroundColor: '#FFFFFF',
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0,
  },

  section: { marginTop: 22 },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: CHIP_BORDER,
    backgroundColor: '#FFFFFF',
  },
  chipSelected: { backgroundColor: GREEN_SOFT, borderColor: '#007E3E3D' },
  chipText: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chipTextSelected: { color: CHIP_ACTIVE_TEXT, fontWeight: '600' },

  footer: {
    paddingHorizontal: PAGE,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  continueButton: {
    width: '100%',
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  continueText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

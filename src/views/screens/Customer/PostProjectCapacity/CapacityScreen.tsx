import React, { useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';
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
import { useSettings } from '../../../../controllers/SettingsContext';
import { formatINR } from '../../../../utils/format';

const MUTED = '#9A9A9A';
const PAGE = 20;

const ITEM_HEIGHT = 56;
const VISIBLE_ITEMS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const CAPACITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

type CapacityOption = 'unknown' | 'known';

export type CapacitySelection = {
  option: CapacityOption;
  capacity: number;
};

type CapacityScreenProps = {
  headerTitle?: string;
  sectionTitle?: string;
  unit?: string;
  stepText?: string;
  initialOption?: CapacityOption;
  initialCapacity?: number;
  externalError?: string | null;
  onDismissError?: () => void;
  onDraftChange?: (selection: CapacitySelection) => void;
  onBack?: () => void;
  onContinue?: (selection: CapacitySelection) => void;
  onNext?: (capacity: number) => void;
};

function Radio({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radio, selected && styles.radioSelected]} />
  );
}

function OptionCard({
  title,
  subtitle,
  selected,
  badge,
  onPress,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  badge?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={title}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionCard,
        selected && styles.optionCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <Radio selected={selected} />
      <View style={styles.optionCopy}>
        <View style={styles.optionTitleRow}>
          <Text style={styles.optionTitle}>{title}</Text>
          {badge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.optionSubtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

export default function CapacityScreen({
  headerTitle = 'Post Requirement',
  sectionTitle = 'For Solar',
  unit,
  stepText = 'Step 2 of 4',
  initialOption = 'known',
  initialCapacity = 3,
  externalError,
  onDismissError,
  onDraftChange,
  onBack,
  onContinue,
  onNext,
}: CapacityScreenProps) {
  const resolvedUnit =
    unit ?? (sectionTitle.toLowerCase().includes('battery') ? 'kWh' : 'kWp');
  const insets = useSafeAreaInsets();
  const { capacity_estimation_fee } = useSettings();
  const wheelRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [option, setOption] = useState<CapacityOption>(initialOption);
  const [capacity, setCapacity] = useState(initialCapacity);

  useEffect(() => {
    setOption(initialOption);
  }, [initialOption]);

  useEffect(() => {
    setCapacity(initialCapacity);
  }, [initialCapacity]);

  const selectOption = (nextOpt: CapacityOption) => {
    setOption(nextOpt);
    onDraftChange?.({ option: nextOpt, capacity });
  };

  const selectCapacity = (value: number) => {
    setCapacity(value);
    onDraftChange?.({ option, capacity: value });
    wheelRef.current?.scrollTo({
      y: CAPACITIES.indexOf(value) * ITEM_HEIGHT,
      animated: true,
    });
  };

  const handleWheelEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const next = CAPACITIES[Math.min(Math.max(index, 0), CAPACITIES.length - 1)];
    if (next !== capacity) {
      setCapacity(next);
      onDraftChange?.({ option, capacity: next });
    }
  };

  const handleProceed = () => {
    onNext?.(capacity);
    onContinue?.({ option, capacity });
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
        <Text style={styles.stepText}>{stepText}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {externalError ? (
          <StatusBanner
            message={externalError}
            variant="error"
            onDismiss={onDismissError}
            style={{ marginBottom: 12 }}
          />
        ) : null}

        <Text style={styles.heading}>Do you know the capacity you need?</Text>

        <View style={styles.optionGroup}>
          <OptionCard
            title="I don't know"
            subtitle="Upload 3-6 months bills."
            badge={
              capacity_estimation_fee !== null
                ? `FEE ${formatINR(capacity_estimation_fee)}`
                : 'FEE APPLIES'
            }
            selected={option === 'unknown'}
            onPress={() => selectOption('unknown')}
          />
          <OptionCard
            title="I know it"
            subtitle={`Enter ${resolvedUnit} & location`}
            selected={option === 'known'}
            onPress={() => selectOption('known')}
          />
        </View>

        {option === 'unknown' && capacity_estimation_fee !== null ? (
          <StatusBanner
            message={`${formatINR(capacity_estimation_fee)} will be charged for capacity estimation (fee status: pending).`}
            variant="info"
            style={{ marginBottom: 16 }}
          />
        ) : null}

        {option === 'known' && (
          <>
            <Text style={styles.sectionLabel}>{sectionTitle}</Text>

            <View style={styles.wheelWrap}>
              <ScrollView
                ref={wheelRef}
                accessibilityLabel={`Capacity in ${resolvedUnit}`}
                contentContainerStyle={styles.wheelContent}
                decelerationRate="fast"
                nestedScrollEnabled
                onMomentumScrollEnd={handleWheelEnd}
                onScrollEndDrag={handleWheelEnd}
                showsVerticalScrollIndicator={false}
                snapToInterval={ITEM_HEIGHT}
                snapToAlignment="start"
              >
                {CAPACITIES.map(value => {
                  const selected = value === capacity;
                  return (
                    <Pressable
                      key={value}
                      accessibilityLabel={`${value} ${unit}`}
                      accessibilityRole="button"
                      onPress={() => selectCapacity(value)}
                      style={styles.wheelItem}
                    >
                      <View
                        style={[
                          styles.wheelItemInner,
                          selected && styles.wheelItemSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.wheelValue,
                            selected
                              ? styles.wheelValueSelected
                              : Math.abs(value - capacity) === 1
                              ? styles.wheelValueNear
                              : styles.wheelValueFar,
                          ]}
                        >
                          {value}
                        </Text>
                        {selected ? (
                          <Text style={styles.wheelUnit}>{resolvedUnit}</Text>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityLabel="Next"
          accessibilityRole="button"
          onPress={handleProceed}
          style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}
        >
          <Text style={styles.nextText}>Next</Text>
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
    width: '50%',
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

  heading: {
    ...POST_REQUIREMENT_HEADING,
    marginBottom: 20,
  },

  optionGroup: {
    marginBottom: 20,
    gap: 12,
    alignItems: 'center',
  },
  optionCard: {
    width: 342,
    maxWidth: '100%',
    height: 77,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  optionCardSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#007E3E3D',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  radioSelected: {
    borderColor: '#007E3E',
    backgroundColor: '#007E3E',
    borderWidth: 0,
  },
  optionCopy: { flex: 1, gap: 4 },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  optionTitle: {
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
    includeFontPadding: false,
  },
  optionSubtitle: {
    color: '#71717A',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 16,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
    backgroundColor: '#F7B53A',
  },
  badgeText: {
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    includeFontPadding: false,
  },

  sectionLabel: {
    marginTop: 16,
    marginBottom: 10,
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  wheelWrap: { height: WHEEL_HEIGHT },
  wheelContent: {
    paddingVertical: (WHEEL_HEIGHT - ITEM_HEIGHT) / 2,
  },
  wheelItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
  },
  wheelItemInner: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  wheelItemSelected: { backgroundColor: '#F3F4F6' },
  wheelValue: {
    fontFamily: 'Manrope',
    includeFontPadding: false,
  },
  wheelValueSelected: {
    fontSize: 32,
    fontWeight: '800',
    color: '#141414',
    lineHeight: 36,
  },
  wheelValueNear: {
    fontSize: 20,
    fontWeight: '500',
    color: '#D1D5DB',
    lineHeight: 24,
  },
  wheelValueFar: {
    fontSize: 18,
    fontWeight: '400',
    color: '#E5E7EB',
    lineHeight: 22,
  },
  wheelUnit: {
    marginTop: 2,
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '600',
    includeFontPadding: false,
  },

  footer: {
    paddingHorizontal: PAGE,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  nextButton: {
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
  nextText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});
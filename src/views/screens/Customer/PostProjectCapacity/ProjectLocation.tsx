import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
  ChevronDown,
  ChevronRight,
  LocateFixed,
} from 'lucide-react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LocationPickerModal from '../../../components/common/LocationPickerModal';
import StatusBanner from '../../../components/common/StatusBanner';
import {
  BRICOLAGE_BOLD_FONT,
  BRICOLAGE_BOLD_WEIGHT,
  POST_REQUIREMENT_HEADER_BOTTOM,
  POST_REQUIREMENT_HEADER_TITLE,
  POST_REQUIREMENT_HEADER_TOP,
  POST_REQUIREMENT_HEADING,
  POST_REQUIREMENT_INPUT_FOCUSED,
  POST_REQUIREMENT_PROGRESS_TRACK,
  PostRequirementBackButton,
  useKeyboardBottomScroll,
} from './postRequirementShared';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#9A9A9A';
const PAGE = 20;

function MapPreview() {
  return (
    <View style={styles.map}>
      <Svg height="100%" viewBox="0 0 350 168" width="100%">
        <Rect fill="#EFECE2" height="168" width="350" x="0" y="0" />
        <Rect fill="#DEE7D2" height="46" rx="6" width="82" x="8" y="14" />
        <Rect fill="#E4EBD8" height="52" rx="6" width="70" x="246" y="104" />
        <Rect fill="#E9E5D9" height="30" rx="4" width="54" x="126" y="118" />
        <Rect fill="#E9E5D9" height="26" rx="4" width="46" x="276" y="20" />
        <Path
          d="M0 96 C70 90 140 92 210 82 C270 74 312 68 350 64"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={11}
        />
        <Path
          d="M0 96 C70 90 140 92 210 82 C270 74 312 68 350 64"
          fill="none"
          stroke="#F4D6A2"
          strokeWidth={5}
        />
        <Path
          d="M96 0 L74 168"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={8}
        />
        <Path
          d="M232 0 L212 168"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={7}
        />
        <Path
          d="M0 34 C60 46 120 30 180 40 C240 50 300 44 350 30"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={6}
        />
        <Path
          d="M0 138 C80 128 150 150 230 142 C290 136 320 148 350 142"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={6}
        />
        <Rect fill="#CFE0BE" height="16" rx="4" width="26" x="196" y="34" />
        <Rect fill="#E1DED2" height="12" rx="3" width="34" x="20" y="112" />
      </Svg>
      <View style={styles.mapPinHalo} />
      <View style={styles.mapPin} />
    </View>
  );
}

export type ProjectLocationSelection = {
  mode: 'current' | 'manual';
  query: string;
  state: string;
  city: string;
  area: string;
  pincode: string;
};

type ProjectLocationProps = {
  headerTitle?: string;
  initialLocation?: Partial<ProjectLocationSelection>;
  externalErrors?: {
    state?: string;
    city?: string;
    area?: string;
    pincode?: string;
  };
  bannerMessage?: string | null;
  onDismissBanner?: () => void;
  onDraftChange?: (selection: ProjectLocationSelection) => void;
  onBack?: () => void;
  onContinue?: (selection: ProjectLocationSelection) => void;
};

export default function ProjectLocation({
  headerTitle = 'Post Requirement',
  initialLocation,
  externalErrors,
  bannerMessage,
  onDismissBanner,
  onDraftChange,
  onBack,
  onContinue,
}: ProjectLocationProps) {
  const insets = useSafeAreaInsets();
  const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const pincodeInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [useCurrent, setUseCurrent] = useState(
    initialLocation?.mode === 'current',
  );
  const [stateName, setStateName] = useState(initialLocation?.state ?? '');
  const [cityName, setCityName] = useState(initialLocation?.city ?? '');
  const [query, setQuery] = useState(
    initialLocation?.area ?? initialLocation?.query ?? '',
  );
  const [pincode, setPincode] = useState(initialLocation?.pincode ?? '');
  const [pickerMode, setPickerMode] = useState<'state' | 'city' | null>(null);
  const [errors, setErrors] = useState<{
    state?: string;
    city?: string;
    area?: string;
    pincode?: string;
  }>({});
  const [searchFocused, setSearchFocused] = useState(false);
  const {
    scrollRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  } = useKeyboardBottomScroll();

  useEffect(() => {
    if (!initialLocation) return;
    setUseCurrent(initialLocation.mode === 'current');
    setStateName(initialLocation.state ?? '');
    setCityName(initialLocation.city ?? '');
    setQuery(initialLocation.area ?? initialLocation.query ?? '');
    setPincode(initialLocation.pincode ?? '');
  }, [initialLocation]);

  useEffect(() => {
    if (externalErrors) {
      setErrors(externalErrors);
    }
  }, [externalErrors]);

  const emitDraft = (overrides?: Partial<ProjectLocationSelection>) => {
    onDraftChange?.({
      mode: overrides?.mode ?? (useCurrent ? 'current' : 'manual'),
      state: overrides?.state ?? stateName,
      city: overrides?.city ?? cityName,
      area: overrides?.area ?? query,
      query: overrides?.query ?? query,
      pincode: overrides?.pincode ?? pincode,
    });
  };

  const handleCurrentLocation = () => {
    setUseCurrent(true);
    emitDraft({ mode: 'current' });
  };

  const handleContinue = () => {
    const nextErrors: {
      state?: string;
      city?: string;
      area?: string;
      pincode?: string;
    } = {};
    if (!stateName.trim()) {
      nextErrors.state = 'Please select a state';
    }
    if (!cityName.trim()) {
      nextErrors.city = 'Please select a city';
    }
    if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
      nextErrors.pincode = 'Enter a valid 6-digit pincode';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onContinue?.({
      mode: useCurrent ? 'current' : 'manual',
      query: query.trim(),
      state: stateName.trim(),
      city: cityName.trim(),
      area: query.trim(),
      pincode: pincode.trim(),
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={handleRootLayout}
      style={[
        styles.root,
        Platform.OS === 'android' &&
        androidKeyboardInset > 0 && { paddingBottom: androidKeyboardInset },
      ]}
    >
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
        <Text style={styles.stepText}>Step 3 of 4</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          searchFocused && styles.scrollContentFocused,
        ]}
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

        <Text style={styles.heading}>Where is your project located?</Text>

        <MapPreview />

        <Pressable
          accessibilityLabel="Use current location"
          accessibilityRole="button"
          onPress={handleCurrentLocation}
          style={({ pressed }) => [
            styles.currentCard,
            useCurrent && styles.currentCardActive,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.currentIcon}>
            <LocateFixed size={18} color={GREEN} strokeWidth={2.1} />
          </View>
          <Text style={styles.currentText}>Use current location</Text>
          <ChevronRight size={17} color={GREEN} strokeWidth={2.4} />
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or search manually</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={styles.pickerRow}>
          <View style={styles.pickerCol}>
            <Text style={styles.fieldLabel}>STATE</Text>
            <Pressable
              accessibilityLabel="Select state"
              accessibilityRole="button"
              onPress={() => setPickerMode('state')}
              style={[
                styles.pickerButton,
                !!errors.state && styles.inputErrorBorder,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.pickerText,
                  !stateName && styles.pickerPlaceholder,
                ]}
              >
                {stateName || 'Select State'}
              </Text>
              <ChevronDown size={16} color={MUTED} strokeWidth={2} />
            </Pressable>
            {errors.state ? (
              <Text style={styles.errorText}>{errors.state}</Text>
            ) : null}
          </View>

          <View style={styles.pickerCol}>
            <Text style={styles.fieldLabel}>CITY</Text>
            <Pressable
              accessibilityLabel="Select city"
              accessibilityRole="button"
              onPress={() => setPickerMode('city')}
              style={[
                styles.pickerButton,
                !!errors.city && styles.inputErrorBorder,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.pickerText,
                  !cityName && styles.pickerPlaceholder,
                ]}
              >
                {cityName || 'Select City'}
              </Text>
              <ChevronDown size={16} color={MUTED} strokeWidth={2} />
            </Pressable>
            {errors.city ? (
              <Text style={styles.errorText}>{errors.city}</Text>
            ) : null}
          </View>
        </View>

        <Pressable
          accessibilityLabel="Search for your area, street or city"
          onPress={() => searchInputRef.current?.focus()}
          style={[
            styles.searchField,
            searchFocused && styles.searchFieldFocused,
            !!errors.area && styles.inputErrorBorder,
          ]}
        >
          <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
            <Path
              d="M10 1.8C6.1 1.8 3 4.9 3 8.8C3 13.4 8.5 17.5 9.6 18.3C9.85 18.48 10.15 18.48 10.4 18.3C11.5 17.5 17 13.4 17 8.8C17 4.9 13.9 1.8 10 1.8Z"
              stroke={GREEN}
              strokeWidth={1.9}
              strokeLinejoin="round"
            />
            <Circle
              cx={10}
              cy={8.6}
              r={2.6}
              stroke={GREEN}
              strokeWidth={1.9}
              fill="none"
            />
          </Svg>
          <TextInput
            ref={searchInputRef}
            accessibilityLabel="Area or address"
            autoComplete="off"
            importantForAutofill="no"
            onBlur={() => setSearchFocused(false)}
            onChangeText={text => {
              setQuery(text);
              if (text) {
                setUseCurrent(false);
              }
              setErrors(prev => ({ ...prev, area: undefined }));
              emitDraft({ area: text, query: text, mode: text ? 'manual' : undefined });
            }}
            onFocus={() => {
              setSearchFocused(true);
              scheduleScrollToBottom();
            }}
            placeholder="Area, street or landmark (optional)"
            placeholderTextColor="#787A76"
            style={styles.searchInput}
            underlineColorAndroid="transparent"
            value={query}
          />
        </Pressable>
        {errors.area ? <Text style={styles.errorTextCenter}>{errors.area}</Text> : null}

        <Pressable
          accessibilityLabel="Pincode"
          onPress={() => pincodeInputRef.current?.focus()}
          style={[
            styles.pincodeField,
            !!errors.pincode && styles.inputErrorBorder,
          ]}
        >
          <TextInput
            ref={pincodeInputRef}
            accessibilityLabel="Pincode"
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={text => {
              const digits = text.replace(/\D/g, '').slice(0, 6);
              setPincode(digits);
              setErrors(prev => ({ ...prev, pincode: undefined }));
              emitDraft({ pincode: digits });
            }}
            onFocus={() => scheduleScrollToBottom()}
            placeholder="Pincode (optional, 6 digits)"
            placeholderTextColor="#787A76"
            style={styles.searchInput}
            underlineColorAndroid="transparent"
            value={pincode}
          />
        </Pressable>
        {errors.pincode ? (
          <Text style={styles.errorTextCenter}>{errors.pincode}</Text>
        ) : null}
      </ScrollView>

      <LocationPickerModal
        visible={pickerMode !== null}
        mode={pickerMode ?? 'state'}
        selectedState={stateName}
        selectedValue={pickerMode === 'state' ? stateName : cityName}
        onClose={() => setPickerMode(null)}
        onSelect={value => {
          if (pickerMode === 'state') {
            const changed = value !== stateName;
            setStateName(value);
            const nextCity = changed ? '' : cityName;
            if (changed) setCityName('');
            setErrors(prev => ({ ...prev, state: undefined }));
            emitDraft({ state: value, city: nextCity });
          } else if (pickerMode === 'city') {
            setCityName(value);
            setErrors(prev => ({ ...prev, city: undefined }));
            emitDraft({ city: value });
          }
        }}
      />

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + 12 },
          androidKeyboardInset > 0 && styles.footerKeyboardOpen,
        ]}
      >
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
    </KeyboardAvoidingView>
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
    width: '75%',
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
  scrollContentFocused: { paddingBottom: 28 },

  heading: POST_REQUIREMENT_HEADING,

  map: {
    width: '100%',
    maxWidth: 342,
    height: 180,
    marginTop: 18,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#EFECE2',
    borderWidth: 1,
    borderColor: '#E4E0D3',
    alignSelf: 'center',
    opacity: 0.85,
  },
  mapPinHalo: {
    position: 'absolute',
    alignSelf: 'center',
    top: '38%',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(226,60,60,0.18)',
  },
  mapPin: {
    position: 'absolute',
    alignSelf: 'center',
    top: '44%',
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#E63946',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    shadowColor: '#A8232F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },

  currentCard: {
    width: '100%',
    maxWidth: 342,
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 20,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#007E3E3D',
    backgroundColor: '#007E3E1A',
    alignSelf: 'center',
  },
  currentCardActive: { borderColor: '#007E3E3D', backgroundColor: '#007E3E1A' },
  currentIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  currentText: {
    flex: 1,
    color: GREEN,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    includeFontPadding: false,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E5E5' },
  dividerText: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  searchField: {
    width: '100%',
    maxWidth: 342,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    alignSelf: 'center',
  },
  searchFieldFocused: POST_REQUIREMENT_INPUT_FOCUSED,
  pickerRow: {
    width: '100%',
    maxWidth: 342,
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    alignSelf: 'center',
  },
  pickerCol: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  pickerButton: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  pickerText: {
    flex: 1,
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
  },
  pickerPlaceholder: {
    color: '#787A76',
  },
  pincodeField: {
    width: '100%',
    maxWidth: 342,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    alignSelf: 'center',
  },
  inputErrorBorder: {
    borderColor: '#D92D20',
  },
  errorText: {
    color: '#D92D20',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
  },
  errorTextCenter: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    marginTop: 6,
    color: '#D92D20',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
  },
  searchInput: {
    flex: 1,
    height: '100%',
    padding: 0,
    backgroundColor: '#FFFFFF',
    color: INK,
    fontFamily: Platform.select({
      android: 'Manrope-Medium',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0,
  },

  footer: {
    paddingHorizontal: PAGE,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  footerKeyboardOpen: {
    paddingBottom: 12,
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

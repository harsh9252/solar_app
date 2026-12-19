import React, {
  ComponentRef,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Image,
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
import { useKeyboardBottomScroll } from '../../../Customer/PostProjectCapacity/postRequirementShared';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  LocateFixed,
  MapPin,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

/* ---------- Isolated search input (own focus state) ---------- */
interface LocationInputProps {
  value: string;
  hasError: boolean;
  onChangeText: (text: string) => void;
}

const LocationInput = memo(function LocationInput({
  value,
  hasError,
  onChangeText,
}: LocationInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchFrame,
        focused && styles.frameFocused,
        hasError && styles.frameError,
      ]}
    >
      <MapPin size={18} color={GREEN} strokeWidth={2} />
      <TextInput
        onBlur={() => {
          console.log('BLUR');
          setFocused(false);
        }}
        onFocus={() => setFocused(true)}
        onChangeText={onChangeText}
        placeholder="Search for your area, street or city..."
        placeholderTextColor="#9A9A9A"
        style={styles.searchInput}
        value={value}
        returnKeyType="search"
        autoCorrect={false}
      />
    </View>
  );
});

export interface PostRequirementStep2ScreenProps {
  onBack?: () => void;
  onContinue?: (location: string) => void;
}

export default function PostRequirementStep2Screen({
  onBack,
  onContinue,
}: PostRequirementStep2ScreenProps) {
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState('');
  const [locationError, setLocationError] = useState<string | undefined>(undefined);
  const {
    scrollRef: scrollViewRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  } = useKeyboardBottomScroll();

  const handleChangeText = useCallback((text: string) => {
    setLocation(text);
    setLocationError(undefined);
  }, []);

  const handleUseCurrentLocation = useCallback(() => {
    setLocation('Sector 17, Chandigarh');
    setLocationError(undefined);
  }, []);

  const handleContinue = useCallback(() => {
    setLocationError(undefined);
    onContinue?.(location.trim());
  }, [location, onContinue]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={handleRootLayout}
      style={[
        styles.root,
        { paddingTop: insets.top },
        Platform.OS === 'android' &&
          androidKeyboardInset > 0 && { paddingBottom: androidKeyboardInset },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={14} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
        <Text style={styles.headerTitle}>Post Requirement</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepText}>Step 2 of 3</Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.flex1}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.mainHeading}>
          Where should it be{'\n'}delivered?
        </Text>

        {/* Map Preview */}
        <View style={styles.mapCard}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80',
            }}
            style={styles.mapImage}
            resizeMode="cover"
          />
          <View style={styles.pinOuter}>
            <View style={styles.pinInner} />
          </View>
        </View>

        {/* Use current location */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Use current location"
          onPress={handleUseCurrentLocation}
          style={({ pressed }) => [
            styles.currentLocBtn,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.currentLocIconCircle}>
            <LocateFixed size={16} color={GREEN} strokeWidth={2.2} />
          </View>
          <Text style={styles.currentLocText}>Use current location</Text>
          <ChevronRight size={18} color={GREEN} strokeWidth={2.2} />
        </Pressable>

        {/* Divider */}
        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or search manually</Text>
          <View style={styles.orLine} />
        </View>

        {/* Manual Search Input */}
        <LocationInput
          value={location}
          hasError={Boolean(locationError)}
          onChangeText={handleChangeText}
        />
        {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}
      </ScrollView>

      {/* Bottom Continue Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: androidKeyboardInset > 0 ? 12 : Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          onPress={handleContinue}
          style={({ pressed }) => [styles.continueBtn, pressed && styles.pressed]}
        >
          <Text style={styles.continueText}>Continue</Text>
          <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  flex1: {
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#141414',
  },
  headerSpacer: {
    width: 28,
  },
  progressWrap: {
    paddingHorizontal: 20,
    gap: 6,
    paddingBottom: 12,
  },
  progressTrack: {
    width: 342,
    maxWidth: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5F1EB',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  progressFill: {
    width: '66%',
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 3,
  },
  stepText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#787A76',
    textAlign: 'right',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 16,
  },
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: '#111B15',
  },
  mapCard: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  pinOuter: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  currentLocBtn: {
    height: 54,
    borderRadius: 14,
    backgroundColor: '#007E3E1A',
    borderWidth: 1,
    borderColor: '#007E3E3D',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currentLocIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentLocText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 2,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5E5',
  },
  orText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  searchFrame: {
    width: '100%',
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
    paddingVertical: 0,
  },
  frameFocused: {
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  frameError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#EF4444',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  continueBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

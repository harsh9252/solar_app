import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';
import { useLanguage } from '../../../i18n/LanguageContext';

const GREEN = '#007E3E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export const LANGUAGES = [
  { name: 'English', nativeName: 'English' },
  { name: 'Hindi', nativeName: 'हिन्दी' },
  { name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { name: 'Tamil', nativeName: 'தமிழ்' },
  { name: 'Malayalam', nativeName: 'മലയാളം' },
  { name: 'Telugu', nativeName: 'తెలుగు' },
  { name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { name: 'Bengali', nativeName: 'বাংলা' },
  { name: 'Marathi', nativeName: 'मराठी' },
  { name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { name: 'Urdu', nativeName: 'اردو' },
  { name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { name: 'Assamese', nativeName: 'অসমীয়া' },
  { name: 'Kashmiri', nativeName: 'कश्मीरी' },
  { name: 'Sanskrit', nativeName: 'संस्कृतम्' },
];

type OnboardingScreenProps = {
  onContinue: (language: string) => void;
  onBack?: () => void;
  loading?: boolean;
  error?: string | null;
};

export default function OnboardingScreen({
  onContinue,
  onBack,
  loading = false,
  error = null,
}: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const { language: selectedLanguage, setLanguage, t } = useLanguage();

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Header Block: width 390, height 120, opacity 1, angle 0 deg, background: black */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top,
            height: Math.max(120, 61 + insets.top),
          },
        ]}
      >
        <View style={styles.headerActionRow}>
          {onBack && (
            <Pressable
              accessibilityLabel="Back"
              accessibilityRole="button"
              onPress={onBack}
              style={styles.backButtonBox}
              hitSlop={10}
            >
              <ArrowLeft size={20} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          )}
          <Text style={styles.headerTitle}>
            {t('selectLanguage') || 'Select Language'}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.languageList,
            { paddingBottom: Math.max(insets.bottom + 16, 50) + 76 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {LANGUAGES.map((language) => {
            const isSelected = selectedLanguage === language.name;

            return (
              <Pressable
                accessibilityLabel={`${language.name}, ${language.nativeName}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                key={language.name}
                onPress={() => setLanguage(language.name)}
                style={styles.languageRow}
              >
                <View style={styles.languageNames}>
                  <Text style={styles.languageName}>{language.name}</Text>
                  <Text
                    style={[
                      styles.nativeLanguageName,
                      language.name === 'English' && styles.englishNativeName,
                    ]}
                  >
                    {language.nativeName}
                  </Text>
                </View>
                {/* Radio Indicator (exact SVG vector from Figma: width/height 16.67 at top/left 1.67 in 20x20 frame) */}
                <View accessibilityElementsHidden style={styles.radioBox}>
                  {isSelected ? (
                    <Svg width={20} height={20} viewBox="0 0 20 20">
                      <Circle
                        cx={10}
                        cy={10}
                        r={7.5}
                        stroke={GREEN}
                        strokeWidth={1.67}
                        fill="none"
                      />
                      <Circle
                        cx={10}
                        cy={10}
                        r={4.2}
                        fill={GREEN}
                      />
                    </Svg>
                  ) : (
                    <Svg width={20} height={20} viewBox="0 0 20 20">
                      <Circle
                        cx={10}
                        cy={10}
                        r={7.5}
                        stroke="#9E9E9E"
                        strokeWidth={1.67}
                        fill="none"
                      />
                    </Svg>
                  )}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Floating Continue button on top of scrollable content (no card background) */}
        <View
          pointerEvents="box-none"
          style={[
            styles.floatingFooter,
            { bottom: Math.max(insets.bottom + 16, 50) },
          ]}
        >
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}
          <Pressable
            accessibilityLabel={`${t('continue') || 'Continue'} (${selectedLanguage})`}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading, busy: loading }}
            disabled={loading}
            onPress={() => {
              if (!loading) {
                onContinue(selectedLanguage);
              }
            }}
            style={({ pressed }) => [
              styles.continueButton,
              loading && { opacity: 0.7 },
              pressed && !loading && styles.btnPressed,
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.continueButtonText}>{t('continue') || 'Continue'}</Text>
                <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
              </>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  /* Header Block: width 390, height 120, opacity 1, angle 0 deg, background: black */
  headerBlock: {
    width: '100%',
    maxWidth: 390,
    height: 120,
    alignSelf: 'center',
    backgroundColor: '#111111',
    justifyContent: 'flex-end',
    opacity: 1,
  },
  /* haeder action row layout: width 390, height 61, paddingTop 12, paddingRight 24, paddingBottom 20, paddingLeft 24, background black */
  headerActionRow: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    height: 61,
    paddingTop: 12,
    paddingRight: 24,
    paddingBottom: 20,
    paddingLeft: 24,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  backButtonBox: {
    position: 'absolute',
    left: 24,
    top: 12,
    bottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  /* Select Language: width 192, height 29, Bricolage Grotesque 800 ExtraBold, size 24px, line-height 100%, letter-spacing 0% */
  headerTitle: {
    width: 192,
    height: 29,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
    opacity: 1,
  },
  body: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  scrollView: {
    flex: 1,
  },
  languageList: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  languageRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingVertical: 10,
  },
  languageNames: {
    flex: 1,
    justifyContent: 'center',
  },
  languageName: {
    color: '#3E3E3E',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '600',
    fontFamily: 'Manrope',
    letterSpacing: 0,
    includeFontPadding: false,
    opacity: 1,
  },
  nativeLanguageName: {
    marginTop: 2,
    color: '#8A8A8A',
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Manrope',
  },
  englishNativeName: {
    color: '#3E3E3E',
  },
  /* Radio Indicator: 20x20 frame containing exact SVG vector (width/height 16.67 at top/left 1.67) */
  radioBox: {
    width: 20,
    height: 20,
    marginLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /* Floating Continue Button: width 342, height 56, radius 200, padding 8px 12px, gap 8px, box-shadow: 0px 8px 20px 0px #007E3E29 */
  floatingFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  continueButton: {
    width: 342,
    maxWidth: '100%',
    height: 48,
    borderRadius: 200,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 12,
    paddingRight: 12,
    gap: 8,
    opacity: 1,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: '#FFFFFF',
  },
  errorText: {
    marginBottom: 8,
    paddingHorizontal: 16,
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: '#D32F2F',
    textAlign: 'center',
  },
});

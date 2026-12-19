import React from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import { useLanguage } from '../../../i18n/LanguageContext';

const LIGHT_GREEN = '#DDF0C6';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

/* Screen background: soft light-green wash (top) fading to a light warm grey (bottom) */
function SplashBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="splashBg" x1="0" y1="0" x2="0.1" y2="1">
            <Stop offset="0%" stopColor="#EEF6E2" />
            <Stop offset="36%" stopColor="#E6F2D4" />
            <Stop offset="72%" stopColor="#F0F5E9" />
            <Stop offset="100%" stopColor="#F7F9F4" />
          </LinearGradient>
          <RadialGradient id="splashRightGlow" cx="82%" cy="22%" rx="68%" ry="42%">
            <Stop offset="0%" stopColor="#DAF0BE" stopOpacity="0.85" />
            <Stop offset="60%" stopColor="#E3F2CE" stopOpacity="0.35" />
            <Stop offset="100%" stopColor="#EEF6E2" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#splashBg)" />
        <Rect width="100%" height="100%" fill="url(#splashRightGlow)" />
      </Svg>
    </View>
  );
}

function LeafSymbol({ width, height }: { width: number; height: number }) {
  return (
    <Image
      source={require('../../assets/leaf-plug-symbol.png')}
      style={{ width, height }}
      resizeMode="contain"
    />
  );
}

function BrandEmblem() {
  return (
    <Image
      source={require('../../assets/brand-leaf-logo.png')}
      style={styles.brandEmblem}
      resizeMode="contain"
    />
  );
}

function BrandHeader() {
  const { t } = useLanguage();
  return (
    <View style={styles.brandHeader}>
      <BrandEmblem />
      <View style={styles.brandText}>
        <View style={styles.brandTitleRow}>
          <Text style={styles.brandName}>ZERO</Text>
          <Text style={[styles.brandName, styles.brandNameGreen]}>BILLS</Text>
        </View>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>
    </View>
  );
}

function EnergyIllustration() {
  return (
    <View style={styles.illustration}>
      <Image
        source={require('../../assets/splash-logo-illustration.png')}
        style={styles.illustrationImage}
        resizeMode="contain"
      />
    </View>
  );
}

type SplashScreenProps = {
  onGetStarted: () => void;
};

export default function SplashScreen({ onGetStarted }: SplashScreenProps) {
  const { t } = useLanguage();

  // "World's 1st AI-Powered Live" -> only the last word ("Live") stays green,
  // matching the design where the highlighted words are green.
  const aiPoweredText = t('aiPowered');
  const liveWordStart = aiPoweredText.lastIndexOf(' ') + 1;
  const aiPoweredLead = aiPoweredText.slice(0, liveWordStart);
  const aiPoweredLive = aiPoweredText.slice(liveWordStart);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />
      <SplashBackground />
      <BrandHeader />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <EnergyIllustration />

        <View style={styles.badge}>
          <View style={styles.badgeDot} />
          <Text style={styles.badgeText}>{t('worldsFirst')}</Text>
        </View>

        <Text style={styles.title}>
          {t('welcomeToThe')}{'\n'}
          {aiPoweredLead}
          <Text style={styles.titleGreen}>{aiPoweredLive}</Text>
          {'\n'}
          <Text style={styles.titleGreen}>{t('bidding')}</Text> Renewable{'\n'}
          Energy + <Text style={styles.titleGreen}>B2B</Text>{'\n'}
          Marketplace
        </Text>

        <View style={styles.descriptionContainer}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            numberOfLines={4}
            style={styles.description}
          >
            {t('splashDescription')}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.taglineWithLinesContainer}>
          <View style={styles.taglineSideLine} />
          <Text style={styles.footerTagline}>
            {t('tagline')}
          </Text>
          <View style={styles.taglineSideLine} />
        </View>

        <AppButton
          accessibilityLabel={t('getStarted')}
          height={48}
          title={t('getStarted')}
          onPress={onGetStarted}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#EEF6E2',
  },
  brandHeader: {
    height: 52,
    marginHorizontal: 20,
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMarkWithLines: {
    height: 40,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandEmblem: {
    width: 46,
    height: 46,
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandEmblemLeaf: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    justifyContent: 'center',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  brandName: {
    color: '#3E3E3E',
    fontFamily: 'Atyp Display TRIAL',
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 22,
    letterSpacing: 0.4,
  },
  brandNameGreen: {
    color: '#009D3B',
  },
  tagline: {
    marginTop: 2,
    color: '#009D3B',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 11,
    letterSpacing: 0.1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 0,
  },
  illustration: {
    width: 254,
    height: 254,
    marginBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationImage: {
    width: 254,
    height: 254,
  },
  badge: {
    width: 91,
    height: 22,
    borderRadius: 30,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    gap: 4,
    marginBottom: 11,
    backgroundColor: '#3E3E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8BC943',
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: 'Atyp Display TRIAL',
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 13.5,
    letterSpacing: -0.8,
  },
  titleGreen: {
    color: '#009D3B',
  },
  title: {
    width: '100%',
    color: '#080808',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 37.8,
    letterSpacing: -0.8,
    textAlign: 'center',
    includeFontPadding: false,
  },
  descriptionContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 62,
    paddingTop: 6,
    paddingBottom: 2,
  },
  description: {
    width: 285,
    maxWidth: '100%',
    minHeight: 66,
    marginTop: 0,
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 22.4,
    letterSpacing: 0,
    textAlign: 'center',
    opacity: 1,
  },
  taglineWithLinesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  taglineSideLine: {
    width: 28,
    height: 1.5,
    backgroundColor: '#24BA4F',
    borderRadius: 1,
  },
  footerTagline: {
    color: '#24BA4F',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: 0.14,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  footer: {
    paddingTop: 4,
    paddingBottom: 8,
    backgroundColor: 'transparent',
  },
});

import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { ArrowLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import { useLanguage } from '../../../i18n/LanguageContext';

const GREEN = '#007E3E';

type JoinRole = 'customer' | 'vendor';

type JoinAsScreenProps = {
  onContinue?: (role: JoinRole) => void;
  onBack?: () => void;
  onEditPhone?: () => void;
  loading?: boolean;
  error?: string | null;
  initialRole?: JoinRole;
};

function CustomerHomeIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.5L4 10.5V18.5C4 19.9 5.1 21 6.5 21H17.5C18.9 21 20 19.9 20 18.5V10.5L12 3.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.5 21V14.5C9.5 13.1 10.6 12 12 12C13.4 12 14.5 13.1 14.5 14.5V21"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function VendorBriefcaseIcon({ color = '#787A76' }: { color?: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6.5V4.5C9 3.4 9.9 2.5 11 2.5H13C14.1 2.5 15 3.4 15 4.5V6.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect
        x={3.5}
        y={6.5}
        width={17}
        height={13.5}
        rx={3.5}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 6.5V20M15 6.5V20"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function JoinAsScreen({
  onContinue,
  onBack,
  onEditPhone,
  loading = false,
  error = null,
  initialRole = 'customer',
}: JoinAsScreenProps) {
  const { t } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<JoinRole>(initialRole);
  const [pressedRole, setPressedRole] = useState<JoinRole | null>(null);
  const handleBack = onBack ?? onEditPhone;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button — 36×36 */}
        <Pressable
          accessibilityLabel={t('backToLogin')}
          accessibilityRole="button"
          hitSlop={8}
          onPress={handleBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        <View style={styles.form}>
          {/* Heading row */}
          <View style={styles.headingBlock}>
            <Text style={styles.heading}>{t('joinAs')}</Text>
            <Text style={styles.subtitle}>
              {t('joinAsSubtitle')}
            </Text>
          </View>

          {/* Customer card */}
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedRole === 'customer' }}
            onPress={() => setSelectedRole('customer')}
            onPressIn={() => setPressedRole('customer')}
            onPressOut={() => setPressedRole(null)}
            style={({ pressed }) => [
              styles.optionCard,
              selectedRole === 'customer' && styles.optionCardSelected,
              pressed && styles.optionCardPressed,
            ]}
          >
            <View style={[
              styles.iconBox,
              selectedRole === 'customer' && styles.iconBoxSelected,
            ]}>
              <CustomerHomeIcon
                color={selectedRole === 'customer' ? '#FFFFFF' : '#787A76'}
              />
            </View>
            <View style={styles.optionCopy}>
              <Text style={styles.optionTitle}>{t('customerRole')}</Text>
              <Text style={styles.optionDescription}>
                {t('customerRoleDesc')}
              </Text>
            </View>
            <View
              style={[
                styles.radio,
                (selectedRole === 'customer' || pressedRole === 'customer') &&
                  styles.radioSelected,
              ]}
            >
              {selectedRole === 'customer' && (
                <View style={styles.radioDotInner} />
              )}
            </View>
          </Pressable>

          {/* Vendor card */}
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedRole === 'vendor' }}
            onPress={() => setSelectedRole('vendor')}
            onPressIn={() => setPressedRole('vendor')}
            onPressOut={() => setPressedRole(null)}
            style={({ pressed }) => [
              styles.optionCard,
              selectedRole === 'vendor' && styles.optionCardSelected,
              pressed && styles.optionCardPressed,
            ]}
          >
            <View style={[
              styles.iconBox,
              selectedRole === 'vendor' && styles.iconBoxSelected,
            ]}>
              <VendorBriefcaseIcon
                color={selectedRole === 'vendor' ? '#FFFFFF' : '#787A76'}
              />
            </View>
            <View style={styles.optionCopy}>
              <Text style={styles.optionTitle}>{t('vendorRole')}</Text>
              <Text style={styles.optionDescription}>
                {t('vendorRoleDesc')}
              </Text>
            </View>
            <View
              style={[
                styles.radio,
                (selectedRole === 'vendor' || pressedRole === 'vendor') &&
                  styles.radioSelected,
              ]}
            >
              {selectedRole === 'vendor' && (
                <View style={styles.radioDotInner} />
              )}
            </View>
          </Pressable>

        </View>
        {Boolean(error) && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          accessibilityLabel={t('continue')}
          height={48}
          loading={loading}
          title={t('continue')}
          onPress={() => {
            if (!loading) {
              onContinue?.(selectedRole);
            }
          }}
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

  /* â”€â”€ Back button â”€â”€ */
  backButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 8,
    opacity: 1,
    marginBottom: 12,
  },
  backButtonPressed: {
    opacity: 0.75,
  },
  backIcon: {
    width: 20,
    height: 20,
    position: 'relative',
  },
  backIconShaft: {
    position: 'absolute',
    left: 4,
    top: 9,
    width: 12,
    height: 2.5,
    backgroundColor: '#000000',
  },
  backIconHeadTop: {
    position: 'absolute',
    left: 2.5,
    top: 5.5,
    width: 8,
    height: 2.5,
    backgroundColor: '#000000',
    transform: [{ rotate: '-45deg' }],
  },
  backIconHeadBottom: {
    position: 'absolute',
    left: 2.5,
    top: 11.5,
    width: 8,
    height: 2.5,
    backgroundColor: '#000000',
    transform: [{ rotate: '45deg' }],
  },

  /* â”€â”€ Form â”€â”€ */
  form: {
    width: '100%',
    maxWidth: 342,
    gap: 16,
  },

  /* â”€â”€ Heading block â”€â”€ */
  headingBlock: {
    width: '100%',
    gap: 8,
    marginBottom: 4,
  },
  heading: {
    width: 203,
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 26,
    lineHeight: 26,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subtitle: {
    width: '100%',
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-Regular',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* ── Role card ── */
  optionCard: {
    width: 342,
    maxWidth: '100%',
    height: 118,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    opacity: 1,
  },
  optionCardSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#007E3E3D',
    borderWidth: 1,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 3,
  },
  optionCardPressed: {
    opacity: 0.85,
  },

  /* icon box */
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F4F7F5',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  iconBoxSelected: {
    backgroundColor: '#007E3E',
  },
  optionIcon: {
    width: 20,
    height: 20,
  },
  optionIconSelected: {
    tintColor: '#FFFFFF',
  },

  /* copy */
  optionCopy: {
    flex: 1,
    gap: 3,
  },
  optionTitle: {
    color: '#303030',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    letterSpacing: 0,
  },
  optionDescription: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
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
  radioDotInner: {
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
  errorText: {
    marginTop: 12,
    color: '#C62828',
    fontFamily: 'Manrope',
    fontSize: 13,
    textAlign: 'center',
  },
});



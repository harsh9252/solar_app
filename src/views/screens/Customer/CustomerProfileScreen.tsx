import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  ChevronRight,
  Globe,
  HelpCircle,
  Home,
  Plus,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import PersonalInformationScreen from './PersonalInformationScreen';
import LanguageScreen from './LanguageScreen';
import DisputesScreen from './DisputesScreen';
import DefectLiabilityPeriodScreen from './DefectLiabilityPeriodScreen';
import HelpSupportChatScreen from './HelpSupportChatScreen';
import ContactUsScreen from './ContactUsScreen';
import TermsAndConditionsScreen from './TermsAndConditionsScreen';
import MaintenanceActive from './Annual Maintenance/MaintenanceActive';
import AuthImage from '../../components/common/AuthImage';
import ChatTabIcon from '../../components/common/ChatTabIcon';
import { getProfile } from '../../../api/customer';
import { useLanguage } from '../../../i18n/LanguageContext';
import { TRANSLATIONS } from '../../../i18n/translations';

const GREEN_GRAD_START = '#16B464';
const GREEN_GRAD_END = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_ITEM = '#F0F0F0';
const RED_LOGOUT = '#EF4444';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

// Component for rendering linear gradient backgrounds with react-native-svg
function GreenLinearGradient({
  id = 'greenGrad',
  style,
  borderRadius = 0,
}: {
  id?: string;
  style?: any;
  borderRadius?: number;
}) {
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { borderRadius, overflow: 'hidden' },
        style,
      ]}
      pointerEvents="none"
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={GREEN_GRAD_START} />
            <Stop offset="100%" stopColor={GREEN_GRAD_END} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export type CustomerProfileScreenProps = {
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  userAvatarUrl?: string;
  onNavigateHome?: () => void;
  onNavigateProjects?: () => void;
  onPostRequirement?: () => void;
  onOpenChats?: () => void;
  onSwitchToVendor?: () => void;
  canSwitchToVendor?: boolean;
  switchingRole?: boolean;
  onLogout?: () => void;
  loggingOut?: boolean;
  onSelectOption?: (optionKey: string) => void;
  onOpenPersonalInformation?: () => void;
  onUpdateProfile?: (data: {
    name: string;
    email: string;
    phone: string;
    avatarUrl: string;
  }) => void;
};

export default function CustomerProfileScreen({
  userName = '',
  userEmail = '',
  userPhone = '',
  userAvatarUrl = '',
  onNavigateHome,
  onNavigateProjects,
  onPostRequirement,
  onOpenChats,
  onSwitchToVendor,
  canSwitchToVendor = true,
  switchingRole = false,
  onLogout,
  loggingOut = false,
  onSelectOption,
  onOpenPersonalInformation,
  onUpdateProfile,
}: CustomerProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const { setLanguage } = useLanguage();
  const [viewingPersonalInfo, setViewingPersonalInfo] = useState(false);
  const [viewingLanguage, setViewingLanguage] = useState(false);
  const [viewingDisputes, setViewingDisputes] = useState(false);
  const [viewingMaintenance, setViewingMaintenance] = useState(false);
  const [viewingDlp, setViewingDlp] = useState(false);
  const [viewingHelpSupport, setViewingHelpSupport] = useState(false);
  const [viewingContactUs, setViewingContactUs] = useState(false);
  const [viewingLegalPage, setViewingLegalPage] = useState<{
    slug: string;
    title: string;
  } | null>(null);
  const [currentName, setCurrentName] = useState(userName);
  const [currentEmail, setCurrentEmail] = useState(userEmail);
  const [currentPhone, setCurrentPhone] = useState(userPhone);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState(userAvatarUrl);

  useEffect(() => {
    setCurrentName(userName);
    setCurrentEmail(userEmail);
    setCurrentPhone(userPhone);
    setCurrentAvatarUrl(userAvatarUrl);
  }, [userName, userEmail, userPhone, userAvatarUrl]);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((profile) => {
        if (!active || !profile) return;
        const resolvedName =
          profile.fullName ?? profile.companyName ?? profile.name ?? '';
        const resolvedEmail =
          profile.email ?? profile.businessEmail ?? '';
        const resolvedPhone = profile.phone ?? '';
        const resolvedAvatar = profile.avatarUrl ?? '';
        if (resolvedName) setCurrentName(resolvedName);
        if (resolvedEmail) setCurrentEmail(resolvedEmail);
        if (resolvedPhone) setCurrentPhone(resolvedPhone);
        if (resolvedAvatar) setCurrentAvatarUrl(resolvedAvatar);
        if (profile.language && TRANSLATIONS[profile.language]) {
          setLanguage(profile.language);
        }
        onUpdateProfile?.({
          name: resolvedName || userName,
          email: resolvedEmail || userEmail,
          phone: resolvedPhone || userPhone,
          avatarUrl: resolvedAvatar || userAvatarUrl,
        });
      })
      .catch(() => {
        // Keep existing props on transient/rate-limit error
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (viewingPersonalInfo) {
          setViewingPersonalInfo(false);
          return true;
        }
        if (viewingLanguage) {
          setViewingLanguage(false);
          return true;
        }
        if (viewingDisputes) {
          setViewingDisputes(false);
          return true;
        }
        if (viewingMaintenance) {
          setViewingMaintenance(false);
          return true;
        }
        if (viewingDlp) {
          setViewingDlp(false);
          return true;
        }
        if (viewingHelpSupport) {
          setViewingHelpSupport(false);
          return true;
        }
        if (viewingContactUs) {
          setViewingContactUs(false);
          return true;
        }
        if (viewingLegalPage) {
          setViewingLegalPage(null);
          return true;
        }
        return false;
      },
    );

    return () => subscription.remove();
  }, [
    viewingPersonalInfo,
    viewingLanguage,
    viewingDisputes,
    viewingMaintenance,
    viewingDlp,
    viewingHelpSupport,
    viewingContactUs,
    viewingLegalPage,
  ]);

  if (viewingPersonalInfo) {
    return (
      <PersonalInformationScreen
        initialName={currentName}
        initialEmail={currentEmail}
        initialPhone={currentPhone}
        initialAvatarUrl={currentAvatarUrl}
        onBack={() => setViewingPersonalInfo(false)}
        onAvatarChange={(nextAvatarUrl) => {
          setCurrentAvatarUrl(nextAvatarUrl);
          onUpdateProfile?.({
            name: currentName,
            email: currentEmail,
            phone: currentPhone,
            avatarUrl: nextAvatarUrl,
          });
        }}
        onSave={(data) => {
          setCurrentName(data.name);
          setCurrentEmail(data.email);
          setCurrentPhone(data.phone);
          if (data.avatarUrl) setCurrentAvatarUrl(data.avatarUrl);
          onUpdateProfile?.(data);
          setViewingPersonalInfo(false);
        }}
      />
    );
  }

  if (viewingLanguage) {
    return (
      <LanguageScreen
        onBack={() => setViewingLanguage(false)}
        onContinue={() => {
          setViewingLanguage(false);
        }}
      />
    );
  }

  if (viewingDisputes) {
    return (
      <DisputesScreen
        onBack={() => setViewingDisputes(false)}
      />
    );
  }

  if (viewingMaintenance) {
    return (
      <MaintenanceActive
        onBack={() => setViewingMaintenance(false)}
      />
    );
  }

  if (viewingDlp) {
    return (
      <DefectLiabilityPeriodScreen
        onBack={() => setViewingDlp(false)}
      />
    );
  }

  if (viewingHelpSupport) {
    return (
      <HelpSupportChatScreen
        userName={currentName}
        onBack={() => setViewingHelpSupport(false)}
      />
    );
  }

  if (viewingContactUs) {
    return (
      <ContactUsScreen
        onBack={() => setViewingContactUs(false)}
      />
    );
  }

  if (viewingLegalPage) {
    return (
      <TermsAndConditionsScreen
        slug={viewingLegalPage.slug}
        title={viewingLegalPage.title}
        onBack={() => setViewingLegalPage(null)}
      />
    );
  }

  const accountPreferencesItems = [
    { key: 'profile_info', title: 'Profile Information', icon: User },
    { key: 'language', title: 'Language', icon: Globe },
    { key: 'disputes', title: 'Disputes', icon: HelpCircle },
    {
      key: 'amc',
      title: 'Annual Maintenance Contract',
      icon: HelpCircle,
    },
    { key: 'dlp', title: 'Defect Liability Period', icon: HelpCircle },
    { key: 'help_support', title: 'Help & Support', icon: HelpCircle },
  ];

  const legalItems = [
    { key: 'contact_us', title: 'Contact Us', icon: HelpCircle },
    { key: 'terms_conditions', title: 'Terms & Conditions', icon: HelpCircle },
    { key: 'about_us', title: 'About Us', icon: HelpCircle },
    { key: 'privacy_policy', title: 'Privacy Policy', icon: HelpCircle },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER SECTION (width: 390, height: 161, linear-gradient 90deg #16B464 to #007E3E)
         ================================================================== */}
      <View
        style={[
          styles.headerSection,
          {
            paddingTop: insets.top + 16,
          },
        ]}
      >
        <GreenLinearGradient id="headerGrad" />

        <View style={styles.headerContentRow}>
          {/* Profile Avatar Image (width: 64, height: 64, border-radius: 60px, border: 1px solid #FFFFFF) */}
          <View style={styles.profileAvatarBox}>
            <AuthImage
              source={currentAvatarUrl ? { uri: currentAvatarUrl } : undefined}
              style={styles.profileAvatarImage}
            />
          </View>

          {/* User Details */}
          <View style={styles.userDetailsCol}>
            <Text style={styles.userNameText}>{currentName || 'Customer'}</Text>
            {currentPhone ? (
              <Text style={styles.userPhoneText}>{currentPhone}</Text>
            ) : null}
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            2. ACCOUNT & PREFERENCES SECTION
           ================================================================== */}
        <View style={styles.sectionWrap}>
          {/* Heading: Bricolage Grotesque, 700 Bold, 18px, #3E3E3E */}
          <Text style={styles.sectionHeading}>Account & Preferences</Text>

          {/* Preferences Card: width: 342, border-radius: 16px, border: 1px solid #E5E5E5 */}
          <View style={styles.menuCard}>
            {accountPreferencesItems.map((item, index) => {
              const Icon = item.icon;
              const isLast = index === accountPreferencesItems.length - 1;
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => {
                    if (item.key === 'profile_info') {
                      setViewingPersonalInfo(true);
                      onOpenPersonalInformation?.();
                    } else if (item.key === 'language') {
                      setViewingLanguage(true);
                    } else if (item.key === 'disputes') {
                      setViewingDisputes(true);
                    } else if (item.key === 'amc') {
                      setViewingMaintenance(true);
                    } else if (item.key === 'dlp') {
                      setViewingDlp(true);
                    } else if (item.key === 'help_support') {
                      setViewingHelpSupport(true);
                    } else {
                      onSelectOption?.(item.key);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.menuRow,
                    !isLast && styles.menuRowBorder,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <View style={styles.menuRowLeft}>
                    <Icon size={20} color={MUTED_GRAY} strokeWidth={1.8} />
                    <Text style={styles.menuRowTitle}>{item.title}</Text>
                  </View>
                  <ChevronRight size={18} color="#9CA3AF" strokeWidth={2} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ==================================================================
            3. SWITCH TO VENDOR SECTION (width: 342, height: 144, border-radius: 16px, padding: 20px)
           ================================================================== */}
        {canSwitchToVendor && (
          <View style={styles.sectionWrap}>
            <View style={styles.vendorCard}>
              <GreenLinearGradient id="vendorGrad" borderRadius={16} />

              {/* Subtle decorative orb in background */}
              <View style={styles.vendorDecoOrb} />

              <View style={styles.vendorTopRow}>
                {/* Icon wrapper */}
                <View style={styles.vendorIconCircle}>
                  <ArrowLeftRight size={20} color="#FFFFFF" strokeWidth={2.2} />
                </View>

                {/* Switch Pill Button */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Switch to vendor"
                  disabled={switchingRole || loggingOut}
                  onPress={onSwitchToVendor}
                  style={({ pressed }) => [
                    styles.switchBtn,
                    pressed && !switchingRole && styles.pressed,
                  ]}
                >
                  {switchingRole ? (
                    <ActivityIndicator size="small" color="#116F34" />
                  ) : (
                    <>
                      <Text style={styles.switchBtnText}>Switch</Text>
                      <ArrowRight size={14} color="#116F34" strokeWidth={2.6} />
                    </>
                  )}
                </Pressable>
              </View>

              {/* Copy below */}
              <View style={styles.vendorCopyWrap}>
                <Text style={styles.vendorTitle}>Switch to Vendor</Text>
                <Text style={styles.vendorSubtitle}>
                  Manage your services and orders as a vendor
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ==================================================================
            4. LEGAL SECTION (width: 342, height: 208, border-radius: 16px, border: 1px solid #E5E5E5)
           ================================================================== */}
        <View style={styles.sectionWrap}>
          {/* Heading: Bricolage Grotesque, 700 Bold, 18px, #3E3E3E */}
          <Text style={styles.sectionHeading}>Legal</Text>

          {/* Legal Card */}
          <View style={styles.menuCard}>
            {legalItems.map((item, index) => {
              const Icon = item.icon;
              const isLast = index === legalItems.length - 1;
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => {
                    if (item.key === 'contact_us') {
                      setViewingContactUs(true);
                    } else if (item.key === 'terms_conditions') {
                      setViewingLegalPage({
                        slug: 'terms',
                        title: 'Terms & Conditions',
                      });
                    } else if (item.key === 'privacy_policy') {
                      setViewingLegalPage({
                        slug: 'privacy',
                        title: 'Privacy Policy',
                      });
                    } else if (item.key === 'about_us') {
                      setViewingLegalPage({
                        slug: 'about-us',
                        title: 'About Us',
                      });
                    } else {
                      onSelectOption?.(item.key);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.menuRow,
                    !isLast && styles.menuRowBorder,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <View style={styles.menuRowLeft}>
                    <Icon size={20} color={MUTED_GRAY} strokeWidth={1.8} />
                    <Text style={styles.menuRowTitle}>{item.title}</Text>
                  </View>
                  <ChevronRight size={18} color="#9CA3AF" strokeWidth={2} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ==================================================================
            5. LOG OUT SECTION (width: 390, height: 70, padding: 24px/16px)
           ================================================================== */}
        <View style={styles.logoutWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            disabled={loggingOut || switchingRole}
            onPress={onLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && !loggingOut && styles.pressed,
            ]}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color={RED_LOGOUT} />
            ) : (
              <Text style={styles.logoutText}>Log Out</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      {/* ==================================================================
          6. FLOATING BOTTOM NAVIGATION BAR (Profile is Active)
         ================================================================== */}
      <View style={[styles.tabBar, { bottom: 12 + insets.bottom }]}>
        {/* Home */}
        <Pressable
          accessibilityLabel="Home"
          accessibilityRole="button"
          onPress={onNavigateHome}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <Home size={20} color="#8F9188" strokeWidth={1.9} />
        </Pressable>

        {/* My Projects */}
        <Pressable
          accessibilityLabel="My Projects"
          accessibilityRole="button"
          onPress={onNavigateProjects}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <Briefcase size={20} color="#8F9188" strokeWidth={1.9} />
        </Pressable>

        {/* Center Plus FAB */}
        <Pressable
          accessibilityLabel="Post a requirement"
          accessibilityRole="button"
          onPress={onPostRequirement}
          style={({ pressed }) => [styles.tabFab, pressed && styles.pressed]}
        >
          <Plus size={22} color="#FFFFFF" strokeWidth={2.8} />
        </Pressable>

        {/* Chats */}
        <Pressable
          accessibilityLabel="Chats"
          accessibilityRole="button"
          onPress={onOpenChats}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <ChatTabIcon color="#8F9188" size={20} strokeWidth={1.9} />
        </Pressable>

        {/* Profile (ACTIVE TAB - 5th Item) */}
        <Pressable
          accessibilityLabel="Profile"
          accessibilityRole="button"
          accessibilityState={{ selected: true }}
          style={[styles.tabItem, styles.tabItemActive]}
        >
          <User size={20} color="#007E3E" strokeWidth={2.2} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
    gap: 20,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  rowPressed: {
    backgroundColor: '#F9FAFB',
  },

  /* ==================================================================
      1. HEADER SECTION
     ================================================================== */
  headerSection: {
    width: '100%',
    minHeight: 161,
    justifyContent: 'flex-end',
    paddingRight: 24,
    paddingBottom: 24,
    paddingLeft: 24,
    gap: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF1A',
    opacity: 1,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileAvatarBox: {
    width: 64,
    height: 64,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    opacity: 1,
    overflow: 'hidden',
    backgroundColor: '#E5E5E5',
  },
  profileAvatarImage: {
    width: '100%',
    height: '100%',
  },
  userDetailsCol: {
    flex: 1,
    gap: 4,
  },
  userNameText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  userPhoneText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
    color: 'rgba(255, 255, 255, 0.9)',
  },

  /* ==================================================================
      SECTION & CARD COMMON
     ================================================================== */
  sectionWrap: {
    paddingHorizontal: 24,
    gap: 12,
  },
  sectionHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  menuCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    opacity: 1,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
    minHeight: 52,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: BORDER_ITEM,
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuRowTitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },

  /* ==================================================================
      3. SWITCH TO VENDOR SECTION
     ================================================================== */
  vendorCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: GREEN_GRAD_END,
    borderRadius: 16,
    padding: 20,
    height: 144,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
    opacity: 1,
  },
  vendorDecoOrb: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  vendorTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vendorIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFFFFF33',
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 0,
  },
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  switchBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#116F34',
    includeFontPadding: false,
  },
  vendorCopyWrap: {
    gap: 4,
    marginTop: 14,
  },
  vendorTitle: {
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 22,
    color: '#FFFFFF',
  },
  vendorSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: 'rgba(255, 255, 255, 0.92)',
    includeFontPadding: false,
  },

  /* ==================================================================
      5. LOG OUT SECTION
     ================================================================== */
  logoutWrap: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    marginTop: 4,
  },
  logoutButton: {
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: RED_LOGOUT,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: RED_LOGOUT,
  },

  /* ==================================================================
      6. BOTTOM NAVIGATION BAR
     ================================================================== */
  tabBar: {
    position: 'absolute',
    alignSelf: 'center',
    width: 340,
    height: 64,
    backgroundColor: '#FFFFFFCC',
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    opacity: 1,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  tabItem: {
    width: 60,
    height: 38,
    borderRadius: 50,
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItemActive: {
    width: 60,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
    gap: 4,
  },
  tabFab: {
    width: 48,
    height: 48,
    borderRadius: 100,
    padding: 12,
    backgroundColor: GREEN_GRAD_END,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN_GRAD_END,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
});

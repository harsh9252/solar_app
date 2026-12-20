import React, { useState } from 'react';
import {
  ActivityIndicator,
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
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  ChevronRight,
  FileText,
  Globe,
  HelpCircle,
  Home,
  IndianRupee,
  Landmark,
  Search,
  ShieldCheck,
  Star,
  User,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import ChatTabIcon from '../../components/common/ChatTabIcon';
import TermsAndConditionsScreen from '../Customer/TermsAndConditionsScreen';

const GREEN = '#007E3E';
const GREEN_GRAD_START = '#16B464';
const GREEN_GRAD_END = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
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

function GreenLinearGradient({
  id = 'greenGrad',
  borderRadius = 0,
}: {
  id?: string;
  borderRadius?: number;
}) {
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { borderRadius, overflow: 'hidden' },
      ]}
      pointerEvents="none"
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={GREEN_GRAD_START} />
            <Stop offset="100%" stopColor={GREEN_GRAD_END} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

type MenuItem = {
  key: string;
  title: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
};

const ACCOUNT_ITEMS: MenuItem[] = [
  { key: 'edit_profile', title: 'Edit Profile', icon: User },
  { key: 'company_information', title: 'Company Information', icon: Building2 },
  { key: 'saved_bids', title: 'Saved Bids', icon: Bookmark },
  { key: 'disputes', title: 'Disputes', icon: HelpCircle },
  { key: 'manage_bank_accounts', title: 'Manage Bank Accounts', icon: Landmark },
  { key: 'kyc_documents', title: 'KYC Documents', icon: FileText },
  { key: 'my_revenue', title: 'My Revenue', icon: IndianRupee },
  { key: 'defect_liability_period', title: 'Defect Liability Period', icon: ShieldCheck },
  { key: 'my_reviews', title: 'My Reviews', icon: Star },
  { key: 'language', title: 'Language', icon: Globe },
  { key: 'help_support', title: 'Help & Support', icon: HelpCircle },
];

const LEGAL_ITEMS: MenuItem[] = [
  { key: 'contact_us', title: 'Contact Us', icon: HelpCircle },
  { key: 'terms_conditions', title: 'Terms & Conditions', icon: HelpCircle },
  { key: 'about_us', title: 'About Us', icon: HelpCircle },
  { key: 'privacy_policy', title: 'Privacy Policy', icon: HelpCircle },
];

export type VendorAccountScreenProps = {
  onSearch?: () => void;
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateChats?: () => void;
  onSwitchToCustomer?: () => void;
  canSwitchToCustomer?: boolean;
  switchingRole?: boolean;
  onLogout?: () => void;
  loggingOut?: boolean;
  onSelectOption?: (optionKey: string) => void;
};

export default function VendorAccountScreen({
  onSearch,
  onNavigateHome,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateChats,
  onSwitchToCustomer,
  canSwitchToCustomer = true,
  switchingRole = false,
  onLogout,
  loggingOut = false,
  onSelectOption,
}: VendorAccountScreenProps) {
  const insets = useSafeAreaInsets();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [viewingLegalPage, setViewingLegalPage] = useState<{
    slug: string;
    title: string;
  } | null>(null);

  if (viewingLegalPage) {
    return (
      <TermsAndConditionsScreen
        slug={viewingLegalPage.slug}
        title={viewingLegalPage.title}
        onBack={() => setViewingLegalPage(null)}
      />
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const visibleAccountItems = normalizedQuery
    ? ACCOUNT_ITEMS.filter((item) =>
        item.title.toLowerCase().includes(normalizedQuery),
      )
    : ACCOUNT_ITEMS;
  const visibleLegalItems = normalizedQuery
    ? LEGAL_ITEMS.filter((item) =>
        item.title.toLowerCase().includes(normalizedQuery),
      )
    : LEGAL_ITEMS;

  const renderMenuCard = (items: MenuItem[]) => (
    <View style={styles.menuCard}>
      {items.map((item, index) => {
        const Icon = item.icon;
        const isLast = index === items.length - 1;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            onPress={() => {
              if (item.key === 'terms_conditions') {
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
            {({ pressed }) => (
              <>
                <View style={styles.menuRowLeft}>
                  <View style={styles.iconCircle}>
                    <Icon
                      size={15}
                      color={pressed ? GREEN : MUTED_GRAY}
                      strokeWidth={2}
                    />
                  </View>
                  <Text
                    style={[
                      styles.menuRowTitle,
                      pressed && styles.menuRowTextPressed,
                    ]}
                  >
                    {item.title}
                  </Text>
                </View>
                <ChevronRight
                  size={18}
                  color={pressed ? GREEN : '#9CA3AF'}
                  strokeWidth={2}
                />
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, background: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: insets.top + 10, height: 100 + insets.top },
        ]}
      >
        <Text style={styles.headerTitle}>My Account</Text>

        {searchOpen ? (
          <View style={styles.searchInline}>
            <View style={styles.searchIconBadge}>
              <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
            </View>
            <TextInput
              accessibilityLabel="Search account"
              autoFocus
              onChangeText={setQuery}
              placeholder="Search account"
              placeholderTextColor="#9A9A9A"
              style={styles.searchInput}
              value={query}
            />
            <Pressable
              accessibilityLabel="Close search"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                setQuery('');
                setSearchOpen(false);
              }}
            >
              <X size={14} color="#8F9188" strokeWidth={2.2} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityLabel="Search account"
            accessibilityRole="button"
            onPress={() => {
              setSearchOpen(true);
              onSearch?.();
            }}
            style={({ pressed }) => [styles.searchBtnBox, pressed && styles.pressed]}
          >
            <Search size={16} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            2. ACCOUNT & PREFERENCES SECTION
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Text style={styles.sectionHeading}>Account &amp; Preferences</Text>
          {renderMenuCard(visibleAccountItems)}
        </View>

        {/* ==================================================================
            3. SWITCH TO CUSTOMER CARD
           ================================================================== */}
        {canSwitchToCustomer && (
          <View style={styles.sectionWrap}>
            <View style={styles.switchCard}>
              <GreenLinearGradient id="switchToCustomerGrad" borderRadius={16} />

              <View style={styles.switchTopRow}>
                <View style={styles.switchIconCircle}>
                  <ArrowLeftRight size={18} color="#FFFFFF" strokeWidth={2.2} />
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Switch to customer"
                  disabled={switchingRole || loggingOut}
                  onPress={onSwitchToCustomer}
                  style={({ pressed }) => [styles.switchBtn, pressed && !switchingRole && styles.pressed]}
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

              <View style={styles.switchCopyWrap}>
                <Text style={styles.switchTitle}>Switch to Customer</Text>
                <Text style={styles.switchSubtitle}>
                  Manage your products and bids as a customer
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ==================================================================
            4. LEGAL SECTION
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Text style={styles.sectionHeading}>Legal</Text>
          {renderMenuCard(visibleLegalItems)}
        </View>

        {/* ==================================================================
            5. LOG OUT
           ================================================================== */}
        <View style={styles.logoutWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            disabled={loggingOut || switchingRole}
            onPress={onLogout}
            style={({ pressed }) => [styles.logoutButton, pressed && !loggingOut && styles.pressed]}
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
          6. FLOATING BOTTOM NAVIGATION BAR (Profile active)
         ================================================================== */}
      <View style={[styles.bottomNav, { bottom: 12 + insets.bottom }]}>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Home"
          onPress={onNavigateHome}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <Home size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Jobs"
          onPress={onNavigateJobs}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <Briefcase size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Documents"
          onPress={onNavigateDocuments}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <FileText size={20} color={MUTED_GRAY} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Chats"
          onPress={onNavigateChats}
          style={({ pressed }) => [styles.navItem, pressed && styles.pressed]}
        >
          <ChatTabIcon color={MUTED_GRAY} size={20} strokeWidth={2} />
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Profile"
          accessibilityState={{ selected: true }}
          style={styles.navItem}
        >
          <View style={styles.activePill}>
            <User size={20} color={GREEN} strokeWidth={2.4} />
          </View>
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
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  rowPressed: {
    backgroundColor: '#F9FAFB',
  },
  menuRowTextPressed: {
    color: GREEN,
  },

  /* Header Block: background #111111 */
  headerBlock: {
    width: '100%',
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  searchBtnBox: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInline: {
    flex: 1,
    marginLeft: 14,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 8,
  },
  searchIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    color: '#141414',
    paddingVertical: 0,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 18,
    gap: 18,
  },

  sectionWrap: {
    paddingHorizontal: 24,
    gap: 10,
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

  /* width 342, radius 13, border 1px #E5E5E5, white */
  menuCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, // #18221E0D
    shadowRadius: 12,
    elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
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
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRowTitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },

  /* Switch to Customer card: width 342, radius 16, padding 20, height 144 */
  switchCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: GREEN_GRAD_END,
    borderRadius: 16,
    padding: 20,
    height: 144,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  switchTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 13,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#116F34',
    includeFontPadding: false,
  },
  switchCopyWrap: {
    gap: 4,
    marginTop: 14,
  },
  switchTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#FFFFFF',
  },
  switchSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: 'rgba(255, 255, 255, 0.85)',
  },

  /* Log Out: outlined red pill */
  logoutWrap: {
    paddingHorizontal: 24,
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
    lineHeight: 20,
    letterSpacing: 0,
    color: RED_LOGOUT,
  },

  /* Floating bottom navigation bar */
  bottomNav: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    height: 38,
  },
  activePill: {
    width: 62,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

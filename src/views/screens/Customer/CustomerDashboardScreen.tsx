import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowRight,
  BatteryCharging,
  Bell,
  Briefcase,
  ChevronRight,
  Home,
  IndianRupee,
  Leaf,
  MessageSquare,
  Plus,
  ShoppingBasket,
  Sun,
  Tag,
  User,
  Wallet,
  X,
} from 'lucide-react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getBanners, PublicBanner } from '../../../api/public';
import { getProfile } from '../../../api/customer';
import { useAuth } from '../../../controllers/AuthContext';
import { useSettings } from '../../../controllers/SettingsContext';
import AuthImage from '../../components/common/AuthImage';
import ChatTabIcon from '../../components/common/ChatTabIcon';
import { formatINR } from '../../../utils/format';
import { getStorageJson, setStorageJson } from '../../../utils/storage';

const DISMISSED_BANNERS_KEY = 'zbe_dismissed_banners';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#9A9A9A';
const PAGE = 16;

const STATS = [
  {
    image: require('../../assets/dashboard/circle-full-coin.png'),
    value: '₹12,480',
    label: 'Saved this year',
  },
  {
    image: require('../../assets/dashboard/circle-full-leaf.png'),
    value: '1.2 t',
    label: 'CO₂ Saved',
  },
  {
    image: require('../../assets/dashboard/circle-full-wallet.png'),
    value: '₹2.34 Cr',
    label: 'Saved in 25 yrs',
  },
];

const ACTIVE_PROJECTS = [
  {
    id: 'p1',
    icon: Sun,
    accent: '#007E3E',
    iconTint: '#EAF6EC',
    iconColor: '#007E3E',
    title: 'Solar Array - 10 kW',
    meta: '5 kW • Residential • Chandigarh',
    status: 'In Progress',
    statusTone: 'green' as const,
    progress: 60,
    bids: 0,
    amount: '',
  },
  {
    id: 'p2',
    icon: BatteryCharging,
    accent: '#133967',
    iconTint: '#EBF1F7',
    iconColor: '#1A3F6E',
    title: 'Solar Roof -5kW',
    meta: '5 kW • Residential • Chandigarh',
    status: 'Awaiting Bids',
    statusTone: 'blue' as const,
    progress: 0,
    bids: 4,
    amount: '₹12,48,000',
    bidAvatars: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    ],
  },
];

const MILESTONE = {
  percent: 65,
  status: 'ACTIVE',
  title: 'Solar Array',
  meta: '10 kW Generation',
  pending: 'Milestone 2',
  pendingMeta: 'On Material Delivery',
  due: '₹1,08,000',
};

const TABS = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'projects', label: 'Projects', icon: Briefcase },
  { key: 'chats', label: 'Chats', icon: MessageSquare },
  { key: 'profile', label: 'Profile', icon: User },
];

function SunOrb() {
  return (
    <View style={styles.orbWrap} pointerEvents="none">
      <Svg width={188} height={188} viewBox="0 0 188 188" fill="none">
        <Defs>
          <RadialGradient
            id="sunCoreGradient"
            cx="50%"
            cy="50%"
            r="50%"
            fx="50%"
            fy="50%"
          >
            <Stop offset="0%" stopColor="#F5BF5A" stopOpacity={1} />
            <Stop offset="50%" stopColor="#FDE500" stopOpacity={1} />
            <Stop offset="100%" stopColor="#18221E" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* 1. Outer Ring / Aura: 187.996 x 187.996 (r=94) */}
        <Circle cx="94" cy="94" r="94" fill="#F5BF5A" fillOpacity={0.06} />

        {/* 2. Mid Ring: 136.72 x 136.72 (top/left: 25.64, r=68.36), background: #F5BF5A1F */}
        <Circle cx="94" cy="94" r="68.36" fill="#F5BF5A" fillOpacity={0.12} />

        {/* 3. Inner Sun Disk: 85.45 x 85.45 (top/left: 51.27, r=42.73) with radial gradient */}
        <Circle cx="94" cy="94" r="42.73" fill="url(#sunCoreGradient)" />
      </Svg>
    </View>
  );
}

function GoldRadialFill() {
  return (
    <Svg style={styles.goldFill} width="100%" height="100%">
      <Defs>
        <RadialGradient
          id="goldRadial"
          cx="50%"
          cy="50%"
          r="50%"
          fx="50%"
          fy="50%"
        >
          <Stop offset="0%" stopColor="#FFE2AB" stopOpacity={1} />
          <Stop offset="100%" stopColor="#F7B53A" stopOpacity={1} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#goldRadial)" />
    </Svg>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const size = 84;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <View style={styles.ringAlignment}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#007E3E15"
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={GREEN}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(percent / 100) * circumference} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringValue}>{percent}%</Text>
        <Text style={styles.ringLabel}>ACTIVE</Text>
      </View>
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable
        accessibilityLabel={`View all ${title.toLowerCase()}`}
        accessibilityRole="button"
        hitSlop={8}
        style={styles.viewAll}
      >
        <Text style={styles.viewAllText}>View all</Text>
        <ChevronRight size={13} color={GREEN} strokeWidth={2.8} />
      </Pressable>
    </View>
  );
}

export default function DashboardScreen({
  userName,
  userAvatarUrl,
  onOpenNotifications,
  onPostRequirement,
  onNavigateProjects,
  onOpenChats,
  onOpenProfile,
}: {
  userName?: string;
  userAvatarUrl?: string;
  onOpenNotifications?: () => void;
  onPostRequirement?: () => void;
  onNavigateProjects?: () => void;
  onOpenChats?: () => void;
  onOpenProfile?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { refreshSettings } = useSettings();
  const [profileName, setProfileName] = useState(userName || user?.name || '');
  const [profileAvatarUrl, setProfileAvatarUrl] = useState(
    userAvatarUrl || user?.avatarUrl || '',
  );
  const [banners, setBanners] = useState<PublicBanner[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (userName) setProfileName(userName);
  }, [userName]);

  useEffect(() => {
    if (userAvatarUrl) setProfileAvatarUrl(userAvatarUrl);
  }, [userAvatarUrl]);

  const loadDashboardData = useCallback(async () => {
    const [storedDismissed, fetchedBanners, fetchedProfile] = await Promise.all([
      getStorageJson<string[]>(DISMISSED_BANNERS_KEY),
      getBanners('customer_dashboard').catch(() => [] as PublicBanner[]),
      getProfile().catch(() => null),
    ]);
    if (Array.isArray(storedDismissed)) {
      setDismissedIds(storedDismissed.map(String));
    }
    if (Array.isArray(fetchedBanners)) {
      setBanners(fetchedBanners);
    }
    if (fetchedProfile) {
      const resolvedName =
        fetchedProfile.fullName ??
        fetchedProfile.companyName ??
        fetchedProfile.name;
      if (resolvedName) setProfileName(resolvedName);
      if (fetchedProfile.avatarUrl) {
        setProfileAvatarUrl(fetchedProfile.avatarUrl);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [storedDismissed, fetchedBanners, fetchedProfile] = await Promise.all([
        getStorageJson<string[]>(DISMISSED_BANNERS_KEY),
        getBanners('customer_dashboard').catch(() => [] as PublicBanner[]),
        getProfile().catch(() => null),
      ]);
      if (!active) return;
      if (Array.isArray(storedDismissed)) {
        setDismissedIds(storedDismissed.map(String));
      }
      if (Array.isArray(fetchedBanners)) {
        setBanners(fetchedBanners);
      }
      if (fetchedProfile) {
        const resolvedName =
          fetchedProfile.fullName ??
          fetchedProfile.companyName ??
          fetchedProfile.name;
        if (resolvedName) setProfileName(resolvedName);
        if (fetchedProfile.avatarUrl) {
          setProfileAvatarUrl(fetchedProfile.avatarUrl);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshSettings(true),
        loadDashboardData(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [loadDashboardData, refreshSettings]);

  const activeBanner = banners.find(b => {
    const isActive = b.active !== false && b.is_active !== false;
    return isActive && !dismissedIds.includes(String(b.id));
  });

  const handleDismissBanner = useCallback(
    async (bannerId: string | number) => {
      const idStr = String(bannerId);
      setDismissedIds(prev => {
        const next = prev.includes(idStr) ? prev : [...prev, idStr];
        setStorageJson(DISMISSED_BANNERS_KEY, next).catch(() => {});
        return next;
      });
    },
    [],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          !activeBanner && { paddingBottom: 96 + insets.bottom },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={GREEN}
            colors={[GREEN]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <SunOrb />
          <SafeAreaView edges={['top']} style={styles.heroSafe}>
            <View style={styles.headerRow}>
              <AuthImage
                source={
                  profileAvatarUrl ? { uri: profileAvatarUrl } : undefined
                }
                style={styles.avatarImage}
              />
              <View style={styles.headerCopy}>
                <Text style={styles.welcome} numberOfLines={1}>
                  {profileName
                    ? `Welcome Back, ${profileName.split(/\s+/)[0]}`
                    : 'Welcome Back'}
                </Text>
                <Text style={styles.welcomeSub}>
                  Let's find the perfect solar solution.
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Notifications"
                accessibilityRole="button"
                hitSlop={8}
                onPress={onOpenNotifications}
                style={styles.bellButton}
              >
                <Bell size={15} color="#FFFFFF" fill="#FFFFFF" strokeWidth={1} />
              </Pressable>
            </View>
            <Text style={styles.heroTitle}>
              Zero Bills.{'\n'}Full Power.
            </Text>
          </SafeAreaView>
        </View>

        <View style={styles.statsCard}>
          {STATS.map((stat, index) => (
            <React.Fragment key={stat.label}>
              {index > 0 && <View style={styles.cardDivider} />}
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <Image
                    source={stat.image}
                    style={styles.statIconImage}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        <View style={styles.postButtonWrap}>
          <Pressable
            accessibilityLabel="Post a New Requirement"
            accessibilityRole="button"
            onPress={onPostRequirement}
            style={({ pressed }) => [styles.postButton, pressed && styles.pressed]}
          >
            <GoldRadialFill />
            <Plus size={16} color="#3E3E3E" strokeWidth={2.8} />
            <Text style={styles.postButtonText}>Post a New Requirement</Text>
          </Pressable>
        </View>

        <SectionHeader title="ACTIVE PROJECTS" />
        {ACTIVE_PROJECTS.map(project => {
          const Icon = project.icon;
          const isGreen = project.statusTone === 'green';
          return (
            <View key={project.id} style={styles.projectCard}>
              <View
                style={[styles.projectAccent, { backgroundColor: project.accent }]}
              />
              <View style={styles.projectTop}>
                <View
                  style={[styles.projectIcon, { backgroundColor: project.iconTint }]}
                >
                  <Icon size={26} color={project.iconColor} strokeWidth={2} />
                </View>
                <View style={styles.projectCopy}>
                  <View style={styles.projectHeaderRow}>
                    <Text style={styles.projectTitle} numberOfLines={1}>
                      {project.title}
                    </Text>
                    <View
                      style={[
                        styles.badge,
                        isGreen ? styles.badgeGreen : styles.badgeBlue,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isGreen ? styles.badgeTextGreen : styles.badgeTextBlue,
                        ]}
                      >
                        {project.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.projectMeta} numberOfLines={1}>
                    {project.meta}
                  </Text>
                </View>
              </View>

              <View style={styles.projectDivider} />

              {isGreen ? (
                <View style={styles.progressBlock}>
                  <View style={styles.progressHead}>
                    <Text style={styles.progressLabel}>Overall Progress</Text>
                    <Text style={styles.progressValue}>
                      {project.progress}% Completed
                    </Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[styles.progressFill, { width: `${project.progress}%` }]}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.bidsRow}>
                  <View style={styles.bidAvatars}>
                    {project.bidAvatars?.map((uri, index) => (
                      <Image
                        key={uri}
                        source={{ uri }}
                        style={[
                          styles.bidAvatarImage,
                          index > 0 && styles.bidAvatarStack,
                        ]}
                      />
                    ))}
                    <View style={styles.bidMore}>
                      <Text style={styles.bidMoreText}>+2</Text>
                    </View>
                  </View>
                  <Text style={styles.bidsText}>{project.bids} bids received</Text>
                  <Text style={styles.bidsAmount}>{project.amount}</Text>
                </View>
              )}
            </View>
          );
        })}

        <SectionHeader title="PENDING MILESTONE" />
        <View style={styles.milestoneRow}>
          <View style={styles.leftTallCard}>
            <View style={styles.ringCenterWrap}>
              <ProgressRing percent={MILESTONE.percent} />
            </View>
            <View style={styles.leftCardCopy}>
              <Text style={styles.milestoneLeftTitle}>
                {MILESTONE.title}
              </Text>
              <Text style={styles.milestoneLeftMeta}>
                {MILESTONE.meta}
              </Text>
            </View>
          </View>
          <View style={styles.rightColumn}>
            <View style={styles.pendingCard}>
              <View style={styles.goldBadge}>
                <Text style={styles.goldBadgeText}>Pending</Text>
              </View>
              <Text style={styles.milestonePendingTitle}>{MILESTONE.pending}</Text>
              <Text style={styles.milestoneMeta}>{MILESTONE.pendingMeta}</Text>
            </View>
            <View style={styles.dueCard}>
              <Text style={styles.dueLabel}>DUE AMOUNT</Text>
              <Text style={styles.dueValue}>{MILESTONE.due}</Text>
              <Pressable
                accessibilityLabel="Pay Now"
                accessibilityRole="button"
                style={({ pressed }) => [styles.payButton, pressed && styles.pressed]}
              >
                <GoldRadialFill />
                <Text style={styles.payText}>Pay Now</Text>
                <ArrowRight size={12} color="#3A2A00" strokeWidth={2.8} />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.dots}>
          {[0, 1, 2, 3].map(index => (
            <View key={index} style={[styles.dot, index === 0 && styles.dotActive]} />
          ))}
        </View>

        {activeBanner ? (
          <View style={[styles.banner, { paddingBottom: 96 + insets.bottom }]}>
            <View style={styles.bannerRing} />
            <View style={styles.bannerRingTwo} />
            <View style={styles.bannerTop}>
              <View style={styles.bannerTag}>
                <Tag size={9} color="#DFF6E5" strokeWidth={2.2} />
                <Text style={styles.bannerTagText}>
                  {activeBanner.tag || 'GOVT SCHEME'}
                </Text>
              </View>
              <View style={styles.bannerTopRight}>
                {activeBanner.brand ? (
                  <Text style={styles.bannerBrand}>{activeBanner.brand}</Text>
                ) : null}
                {activeBanner.dismissable !== false &&
                activeBanner.is_dismissable !== false ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss banner"
                    hitSlop={8}
                    onPress={() => handleDismissBanner(activeBanner.id)}
                    style={styles.bannerDismissBtn}
                  >
                    <X size={14} color="#FFFFFF" strokeWidth={2.4} />
                  </Pressable>
                ) : null}
              </View>
            </View>
            <Text style={styles.bannerTitle}>
              {activeBanner.title || ''}
            </Text>
            <View style={styles.bannerDivider} />
            <View style={styles.bannerBottom}>
              <View style={styles.bannerCopy}>
                {activeBanner.label ? (
                  <Text style={styles.bannerLabel}>{activeBanner.label}</Text>
                ) : null}
                {activeBanner.note || activeBanner.subtitle || activeBanner.description ? (
                  <Text style={styles.bannerNote}>
                    {activeBanner.note || activeBanner.subtitle || activeBanner.description}
                  </Text>
                ) : null}
              </View>
              {activeBanner.amount !== undefined && activeBanner.amount !== null ? (
                <View style={styles.bannerAmount}>
                  <Text style={styles.bannerAmountText}>
                    {typeof activeBanner.amount === 'number'
                      ? formatINR(activeBanner.amount, { prefix: '₹' })
                      : String(activeBanner.amountText ?? activeBanner.amount)}
                  </Text>
                </View>
              ) : activeBanner.amountText ? (
                <View style={styles.bannerAmount}>
                  <Text style={styles.bannerAmountText}>
                    {activeBanner.amountText}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.tabBar, { bottom: 12 + insets.bottom }]}>
        {TABS.slice(0, 2).map(tab => {
          const active = tab.key === 'home';
          return (
            <Pressable
              key={tab.key}
              accessibilityLabel={tab.label}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (tab.key === 'projects') {
                  onNavigateProjects?.();
                }
              }}
              style={({ pressed }) => [
                styles.tabItem,
                active && styles.tabItemActive,
                pressed && styles.pressed,
              ]}
            >
              <tab.icon
                size={20}
                color={active ? GREEN : '#8F9188'}
                strokeWidth={active ? 2.2 : 1.9}
              />
            </Pressable>
          );
        })}
        <Pressable
          accessibilityLabel="Post a requirement"
          accessibilityRole="button"
          onPress={onPostRequirement}
          style={({ pressed }) => [styles.tabFab, pressed && styles.pressed]}
        >
          <Plus size={22} color="#FFFFFF" strokeWidth={2.8} />
        </Pressable>
        {TABS.slice(2).map(tab => (
          <Pressable
            key={tab.key}
            accessibilityLabel={tab.label}
            accessibilityRole="button"
            onPress={() => {
              if (tab.key === 'chats') {
                onOpenChats?.();
              } else if (tab.key === 'profile') {
                onOpenProfile?.();
              }
            }}
            style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
          >
            {tab.key === 'chats' ? (
              <ChatTabIcon color="#8F9188" size={20} strokeWidth={1.9} />
            ) : (
              <tab.icon size={20} color="#8F9188" strokeWidth={1.9} />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  goldFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none' as const,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 16 },
  pressed: { opacity: 0.85 },

  hero: {
    width: '100%',
    height: 323,
    backgroundColor: '#101010',
    overflow: 'hidden',
    opacity: 1,
  },
  heroSafe: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 6,
  },
  orbWrap: {
    position: 'absolute',
    top: 84,
    right: -35,
    width: 188,
    height: 188,
    pointerEvents: 'none' as const,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 6 },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0DDD5',
    opacity: 1,
  },
  headerCopy: { flex: 1, gap: 4 },
  welcome: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-SemiBold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontWeight: Platform.select({
      ios: '600',
      default: undefined,
    }),
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  welcomeSub: {
    color: '#B9B9B9',
    fontFamily: Platform.select({
      android: 'Manrope-SemiBold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  bellButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C1C1E',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    opacity: 1,
  },
  heroTitle: {
    marginTop: 40,
    marginLeft: 0,
    maxWidth: 220,
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -0.8,
    includeFontPadding: false,
  },

  statsCard: {
    width: 328,
    maxWidth: '100%',
    height: 118,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -68,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F2F1EE',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
    opacity: 1,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  cardDivider: {
    width: 1,
    height: 90,
    backgroundColor: '#E5E5E5',
    opacity: 1,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    backgroundColor: '#F5F4F4',
    overflow: 'hidden',
    opacity: 1,
  },
  statIconImage: {
    width: 40,
    height: 40,
  },
  statValue: {
    color: INK,
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 18,
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    lineHeight: 20,
    includeFontPadding: false,
  },
  statLabel: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },

  postButtonWrap: {
    marginHorizontal: PAGE,
    marginTop: 18,
    borderRadius: 42,
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6.5,
    elevation: 6,
  },
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 42,
    backgroundColor: '#F7B53A',
    overflow: 'hidden',
  },
  postButtonText: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 10,
    paddingHorizontal: PAGE,
  },
  sectionTitle: {
    color: '#141414',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewAllText: {
    color: '#007E3E',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  projectCard: {
    marginHorizontal: PAGE,
    marginBottom: 14,
    paddingLeft: 22,
    paddingRight: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECECEC',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  projectAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  projectTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  projectIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectCopy: { flex: 1, gap: 4, justifyContent: 'center' },
  projectHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  projectTitle: {
    flex: 1,
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 16,
    fontWeight: Platform.select({
      ios: '700',
      default: undefined,
    }),
    lineHeight: 20,
    includeFontPadding: false,
  },
  projectMeta: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  badge: {
    minWidth: 81,
    height: 22,
    borderRadius: 100,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  badgeGreen: { backgroundColor: '#EAF6EC' },
  badgeBlue: { backgroundColor: '#EAF0F8' },
  badgeText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    textAlign: 'center',
    includeFontPadding: false,
  },
  badgeTextGreen: { color: '#007E3E' },
  badgeTextBlue: { color: '#204675' },

  projectDivider: {
    width: 302,
    maxWidth: '100%',
    alignSelf: 'center',
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 12,
    opacity: 1,
  },

  progressBlock: { gap: 6 },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabel: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
  },
  progressValue: {
    color: '#007E3E',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EDF3EE',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#007E3E',
  },

  bidsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bidAvatars: { flexDirection: 'row', alignItems: 'center' },
  bidAvatarImage: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  bidAvatarStack: { marginLeft: -8 },
  bidMore: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007E3E',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  bidMoreText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 9,
    fontWeight: '700',
  },
  bidsText: {
    flex: 1,
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
  },
  bidsAmount: {
    color: '#141414',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    fontSize: 20,
    lineHeight: 24,
    includeFontPadding: false,
  },

  milestoneRow: {
    flexDirection: 'row',
    paddingHorizontal: PAGE,
    gap: 12,
  },
  leftTallCard: {
    flex: 1.16,
    height: 218,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFEFEF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    opacity: 1,
  },
  ringCenterWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringAlignment: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringValue: {
    color: '#141414',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-SemiBold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 18,
    fontWeight: Platform.select({
      ios: '600',
      default: undefined,
    }),
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  ringLabel: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 8,
    fontWeight: '700',
    lineHeight: 8,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
    marginTop: 2,
  },
  leftCardCopy: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 3,
  },
  centerText: { textAlign: 'center' },
  milestoneLeftTitle: {
    color: '#141414',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 16,
    fontWeight: Platform.select({
      ios: '700',
      default: undefined,
    }),
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  milestoneLeftMeta: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },

  rightColumn: {
    flex: 1,
    height: 218,
    justifyContent: 'space-between',
    gap: 10,
  },
  pendingCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFEFEF',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    opacity: 1,
  },
  goldBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingTop: 2,
    paddingRight: 8,
    paddingBottom: 2,
    paddingLeft: 8,
    backgroundColor: '#F5BF5A1A',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  goldBadgeText: {
    color: '#D97706',
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
    includeFontPadding: false,
  },
  milestonePendingTitle: {
    color: '#3E3E3E',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 16,
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    lineHeight: 18,
    letterSpacing: 0,
    textDecorationLine: 'underline',
    textDecorationStyle: 'solid',
    includeFontPadding: false,
  },
  milestoneMeta: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  dueCard: {
    flex: 1.18,
    borderRadius: 16,
    padding: 12,
    gap: 6,
    backgroundColor: '#FFF9EF',
    borderWidth: 1,
    borderColor: '#F5BF5A',
    justifyContent: 'center',
    shadowColor: '#F5BF5A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
    opacity: 1,
  },
  dueLabel: {
    color: '#A98B4A',
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 13,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  dueValue: {
    color: '#141414',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 18,
    fontWeight: Platform.select({
      ios: '700',
      default: undefined,
    }),
    lineHeight: 20,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  payButton: {
    height: 32,
    borderRadius: 42,
    gap: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7B53A',
    overflow: 'hidden',
    opacity: 1,
  },
  payText: {
    color: '#3A2A00',
    fontFamily: Platform.select({
      android: 'Manrope-Bold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 12,
    fontWeight: '700',
    includeFontPadding: false,
  },

  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 14,
  },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#DCDCDC' },
  dotActive: { width: 14, backgroundColor: GREEN },

  banner: {
    marginTop: 22,
    paddingHorizontal: 22,
    paddingTop: 22,
    backgroundColor: '#0B7A3E',
    overflow: 'hidden',
    gap: 16,
  },
  bannerRing: {
    position: 'absolute',
    right: -66,
    top: -86,
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  bannerRingTwo: {
    position: 'absolute',
    right: -6,
    top: -18,
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerDismissBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  bannerTagText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  bannerBrand: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 21,
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    lineHeight: 26,
    letterSpacing: -0.5,
    includeFontPadding: false,
  },
  bannerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  bannerBottom: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bannerCopy: { flex: 1, gap: 3 },
  bannerLabel: {
    color: '#BDEBCB',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bannerNote: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '400',
  },
  bannerAmount: {
    minWidth: 118,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFC65D',
    shadowColor: '#F7B53A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  bannerAmountText: {
    color: '#3A2A00',
    fontFamily: 'Bricolage Grotesque',
    fontSize: 20,
    fontWeight: '800',
    includeFontPadding: false,
  },

  tabBar: {
    position: 'absolute',
    alignSelf: 'center',
    width: 340,
    maxWidth: 340,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    backgroundColor: '#FFFFFFCC',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabFab: {
    width: 48,
    height: 48,
    borderRadius: 100,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
});

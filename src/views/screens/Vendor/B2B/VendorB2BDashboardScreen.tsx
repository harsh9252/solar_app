import React, { useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Bell,
  Bookmark,
  Briefcase,
  ChevronRight,
  FileText,
  Home,
  MessageSquare,
  MoreHorizontal,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Star,
  Sun,
  Tag,
  User,
  X,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const GREEN = '#007E3E';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const BID_PROFILES = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
];

function DocumentBadgeIcon() {
  return (
    <Svg width={13} height={15} viewBox="0 0 14 16" fill="none">
      <Path
        d="M2 0C0.895431 0 0 0.895431 0 2V14C0 15.1046 0.895431 16 2 16H12C13.1046 16 14 15.1046 14 14V4.5L9.5 0H2Z"
        fill="#007E3E"
      />
      <Path d="M9.5 0V4.5H14L9.5 0Z" fill="#005C2D" />
      <Rect x="3" y="7.5" width="8" height="1.3" rx="0.65" fill="#FFFFFF" />
      <Rect x="3" y="10.2" width="6" height="1.3" rx="0.65" fill="#FFFFFF" />
    </Svg>
  );
}

export type VendorB2BDashboardScreenProps = {
  onSwitchToB2C?: () => void;
  onOpenNotifications?: () => void;
  onViewAllOpportunities?: (filter?: 'All' | 'New' | 'Pending' | 'Won' | 'Lost') => void;
  onViewAllMarketplace?: () => void;
  onPostRequirement?: () => void;
  onCreateAvailableWanted?: () => void;
  onViewDetails?: (item: any) => void;
  onSubmitBid?: (item: any) => void;
  onNavigateHome?: () => void;
  onNavigateMarketplace?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateChats?: () => void;
  onNavigateProfile?: () => void;
};

export default function VendorB2BDashboardScreen({
  onSwitchToB2C,
  onOpenNotifications,
  onViewAllOpportunities,
  onViewAllMarketplace,
  onPostRequirement,
  onCreateAvailableWanted,
  onViewDetails,
  onSubmitBid,
  onNavigateHome,
  onNavigateMarketplace,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateChats,
  onNavigateProfile,
}: VendorB2BDashboardScreenProps) {
  const insets = useSafeAreaInsets();
  const [savedBids, setSavedBids] = useState<Record<string, boolean>>({});
  const [sellSheetVisible, setSellSheetVisible] = useState(false);
  const [postActionSheetVisible, setPostActionSheetVisible] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([
    'Solar Panels',
    'Inverters',
    'Wind Turbines',
    'Wind O&M',
    'BESS Systems',
    'Batteries',
  ]);

  const toggleProduct = (item: string) => {
    setSelectedProducts((prev) =>
      prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item],
    );
  };

  const toggleSaveBid = (id: string) => {
    setSavedBids((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 100, 118) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Header Block */}
        <View style={[styles.headerBlock, { paddingTop: Math.max(insets.top + 10, 22) }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.brandRow}>
              <View style={styles.brandAvatar}>
                <Text style={styles.brandAvatarText}>ST</Text>
              </View>
              <View style={styles.brandTextCol}>
                <Text style={styles.brandName}>SolarTech Solutions</Text>
                <View style={styles.ratingRow}>
                  <Star size={12} color="#F7B53A" fill="#F7B53A" />
                  <Text style={styles.ratingText}>4.8 (126) • 8 yrs exp</Text>
                </View>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={onOpenNotifications}
              style={({ pressed }) => [styles.bellBtn, pressed && styles.pressed]}
            >
              <Bell size={18} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          </View>

          {/* B2C / B2B Switcher */}
          <View style={styles.segmentedTrack}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: false }}
              onPress={onSwitchToB2C}
              style={styles.segmentedTabInactive}
            >
              <Text style={styles.segmentedTabTextInactive}>B2C</Text>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: true }}
              style={styles.segmentedTabActive}
            >
              <Text style={styles.segmentedTabTextActive}>B2B</Text>
            </Pressable>
          </View>

          <View style={styles.b2bHeroWrap}>
            <Text style={styles.b2bHeroTitle}>
              Source Energy Smarter. Build With Confidence.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Post a New Requirement"
              onPress={() => setPostActionSheetVisible(true)}
              style={({ pressed }) => [styles.b2bPostBtn, pressed && styles.pressed]}
            >
              <Svg style={StyleSheet.absoluteFill} viewBox="0 0 342 53" preserveAspectRatio="none">
                <Defs>
                  <RadialGradient id="b2bPostGrad" cx="50%" cy="50%" r="50%">
                    <Stop offset="0%" stopColor="#FFE2AB" />
                    <Stop offset="100%" stopColor="#F7B53A" />
                  </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="342" height="53" rx="42" fill="url(#b2bPostGrad)" />
              </Svg>
              <Plus size={18} color="#141414" strokeWidth={2.4} />
              <Text style={styles.b2bPostBtnText}>Post a New Requirement</Text>
            </Pressable>
          </View>
        </View>

        {/* SECTION 1: NEW OPPORTUNITIES */}
        <View style={styles.sectionWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all new opportunities"
            onPress={() => onViewAllOpportunities?.('All')}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [styles.sectionHeaderRow, pressed && styles.pressed]}
          >
            <Text style={styles.sectionTitle}>NEW OPPORTUNITIES</Text>
            <View style={styles.viewAllRow}>
              <Text style={styles.viewAllText}>View all</Text>
              <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
            </View>
          </Pressable>

          {[
            { id: 'b2b-opp-1', title: 'Solar Array - 10 kW' },
            { id: 'b2b-opp-2', title: 'Solar Array - 10 kW' },
          ].map((item) => (
            <View key={item.id} style={styles.b2bMainBidCard}>
              <View style={styles.bidCardTopRow}>
                <View style={styles.projectIconBox}>
                  <Sun size={20} color={GREEN} strokeWidth={2} />
                </View>
                <View style={styles.bidCardTitleCol}>
                  <Text style={styles.bidProjectTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.bidProjectSubtitle}>5 Unit • Chandigarh</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Bookmark opportunity"
                  onPress={() => toggleSaveBid(item.id)}
                  style={({ pressed }) => [styles.bookmarkBtn, pressed && styles.pressed]}
                >
                  <Bookmark
                    size={16}
                    color="#F7B53A"
                    fill={savedBids[item.id] ? '#F7B53A' : 'transparent'}
                    strokeWidth={2}
                  />
                </Pressable>
              </View>

              <View style={styles.b2bMarketChipsRow}>
                <View style={styles.b2bSpecChip}>
                  <Zap size={12} color={GREEN} strokeWidth={2} />
                  <Text style={styles.b2bSpecChipText}>Inverter (10)</Text>
                </View>
                <View style={styles.b2bSpecChip}>
                  <Sun size={12} color={GREEN} strokeWidth={2} />
                  <Text style={styles.b2bSpecChipText}>Rooftop Solar (2kWh)</Text>
                </View>
                <View style={styles.b2bMoreChip}>
                  <Text style={styles.b2bMarketBadgeText}>+2 more</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.bidMiddleRow}>
                <View style={styles.avatarStack}>
                  <Image
                    source={{ uri: BID_PROFILES[0] }}
                    style={[styles.bidProfileAvatar, { zIndex: 3 }]}
                  />
                  <Image
                    source={{ uri: BID_PROFILES[1] }}
                    style={[styles.bidProfileAvatar, { zIndex: 2, marginLeft: -8 }]}
                  />
                  <View style={styles.bidsBadge}>
                    <Text style={styles.bidsBadgeText}>+4 bids</Text>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View Documents"
                  onPress={() => onViewDetails?.(item)}
                  style={({ pressed }) => [styles.viewDocsBadge, pressed && styles.pressed]}
                >
                  <DocumentBadgeIcon />
                  <Text style={styles.viewDocsText}>View Documents</Text>
                </Pressable>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.bidActionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View Details"
                  onPress={() => onViewDetails?.(item)}
                  style={({ pressed }) => [styles.viewDetailsBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.viewDetailsBtnText}>View Details</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Submit Bid"
                  onPress={() => onSubmitBid?.(item)}
                  style={({ pressed }) => [styles.submitBidBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.submitBidBtnText}>Submit Bid</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        {/* SECTION 2: EXPLORE THE MARKETPLACE */}
        <View style={styles.sectionWrap}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all marketplace"
            onPress={onViewAllMarketplace}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={({ pressed }) => [styles.sectionHeaderRow, pressed && styles.pressed]}
          >
            <Text style={styles.sectionTitle}>EXPLORE THE MARKETPLACE</Text>
            <View style={styles.viewAllRow}>
              <Text style={styles.viewAllText}>View all</Text>
              <ChevronRight size={14} color={GREEN} strokeWidth={2.5} />
            </View>
          </Pressable>

          {[
            {
              id: 'mkt-1',
              badge: 'Wanted' as const,
              title: 'Mono PERC Solar',
              meta: '2 Hours Ago • Ahmedabad',
              chips: [] as string[],
            },
            {
              id: 'mkt-2',
              badge: 'Available' as const,
              title: 'Mono PERC Solar',
              meta: '2 Hours Ago • Ahmedabad',
              chips: ['Solar Panels (500', '500W Mono PERC'],
            },
          ].map((post) => (
            <View key={post.id} style={styles.b2bMarketCard}>
              <View style={styles.b2bMarketTopRow}>
                <View
                  style={[
                    styles.b2bMarketBadge,
                    post.badge === 'Wanted' ? styles.b2bWantedBadge : styles.b2bAvailableBadge,
                  ]}
                >
                  {post.badge === 'Wanted' ? (
                    <ShoppingBag size={11} color="#FFFFFF" strokeWidth={2.2} />
                  ) : (
                    <Tag size={11} color="#FFFFFF" strokeWidth={2.2} />
                  )}
                  <Text style={styles.b2bMarketBadgeText}>{post.badge}</Text>
                </View>
                <Pressable hitSlop={8} style={styles.b2bMoreBtn}>
                  <MoreHorizontal size={16} color="#555555" />
                </Pressable>
              </View>

              <View style={styles.b2bMarketAuthorRow}>
                <View style={styles.b2bMarketAvatar} />
                <View style={styles.b2bMarketAuthorTextCol}>
                  <Text style={styles.b2bMarketTitle}>{post.title}</Text>
                  <Text style={styles.b2bMarketMeta}>{post.meta}</Text>
                </View>
              </View>

              {post.chips.length > 0 && (
                <View style={styles.b2bMarketChipsRow}>
                  {post.chips.map((chip) => (
                    <View key={chip} style={styles.b2bMarketChip}>
                      <Text style={styles.b2bMarketChipText}>{chip}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.b2bMarketDivider} />

              <Text style={styles.b2bMarketDesc}>
                Looking for Tier 1 solar panels with competitive pricing, standard warranty, and delivery within 2–3 weeks.
              </Text>

              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80' }}
                style={styles.b2bMarketImage}
                resizeMode="cover"
              />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Floating + FAB */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Post a New Requirement"
        onPress={() => setPostActionSheetVisible(true)}
        style={({ pressed }) => [
          styles.b2bFab,
          { bottom: Math.max(insets.bottom + 84, 96) },
          pressed && styles.pressed,
        ]}
      >
        <Plus size={24} color="#FFFFFF" strokeWidth={2.5} />
      </Pressable>

      {/* Floating Bottom Navigation */}
      <View style={[styles.bottomNav, { bottom: Math.max(insets.bottom + 12, 20) }]}>
        <Pressable accessibilityRole="tab" accessibilityState={{ selected: true }} onPress={onNavigateHome} style={styles.activePill}>
          <Home size={20} color={GREEN} strokeWidth={2.2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateMarketplace || onNavigateJobs} style={styles.navItem}>
          <Briefcase size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateDocuments} style={styles.navItem}>
          <FileText size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateChats} style={styles.navItem}>
          <MessageSquare size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
        <Pressable accessibilityRole="tab" onPress={onNavigateProfile} style={styles.navItem}>
          <User size={20} color="#787A76" strokeWidth={2} />
        </Pressable>
      </View>

      {/* Post Action Bottom Sheet (Post Your Requirement / Create Available/Wanted Post) */}
      <Modal
        visible={postActionSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPostActionSheetVisible(false)}
      >
        <Pressable
          style={styles.sellOverlay}
          onPress={() => setPostActionSheetVisible(false)}
        >
          <Pressable
            style={[
              styles.postActionSheet,
              { paddingBottom: Math.max(insets.bottom + 12, 24) },
            ]}
            onPress={() => {}}
          >
            <Pressable
              onPress={() => {
                setPostActionSheetVisible(false);
                onCreateAvailableWanted?.();
              }}
              style={styles.postActionRow}
            >
              <View style={styles.postActionIconBox}>
                <FileText size={16} color="#141414" strokeWidth={2} />
              </View>
              <Text style={styles.postActionText}>Post Your Requirement</Text>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>

            <View style={styles.postActionDivider} />

            <Pressable
              onPress={() => {
                setPostActionSheetVisible(false);
                onCreateAvailableWanted?.();
              }}
              style={styles.postActionRow}
            >
              <View style={styles.postActionIconBox}>
                <ShoppingCart size={16} color="#141414" strokeWidth={2} />
              </View>
              <Text style={styles.postActionText}>Create Available/Wanted Post</Text>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* What do you sell? Bottom Sheet */}
      <Modal
        visible={sellSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSellSheetVisible(false)}
      >
        <Pressable
          style={styles.sellOverlay}
          onPress={() => setSellSheetVisible(false)}
        >
          <Pressable
            style={[
              styles.sellSheet,
              { paddingBottom: Math.max(insets.bottom + 12, 24) },
            ]}
            onPress={() => {}}
          >
            <View style={styles.sellHeader}>
              <Text style={styles.sellTitle}>What do you sell?</Text>
              <Text style={styles.sellSubtitle}>
                Select the products or solutions you offer.
              </Text>
            </View>

            <View style={styles.sellCategories}>
              {[
                {
                  category: 'Solar',
                  items: ['Solar Panels', 'Inverters', 'Solar O&M', 'Solar EPC / Installation'],
                },
                {
                  category: 'Wind',
                  items: ['Wind Turbines', 'Wind O&M', 'Wind EPC / Installation'],
                },
                {
                  category: 'Battery Energy Storage',
                  items: ['BESS Systems', 'Batteries'],
                },
              ].map((group) => (
                <View key={group.category} style={styles.sellGroup}>
                  <Text style={styles.sellGroupTitle}>{group.category}</Text>
                  <View style={styles.sellChipsWrap}>
                    {group.items.map((item) => {
                      const selected = selectedProducts.includes(item);
                      return (
                        <Pressable
                          key={item}
                          onPress={() => toggleProduct(item)}
                          style={[
                            styles.sellChip,
                            selected ? styles.sellChipSelected : styles.sellChipUnselected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.sellChipText,
                              selected ? styles.sellChipTextSelected : styles.sellChipTextUnselected,
                            ]}
                          >
                            {item}
                          </Text>
                          {selected && <X size={13} color={GREEN} strokeWidth={2.4} />}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yes, Continue"
              onPress={() => {
                setSellSheetVisible(false);
                onViewAllOpportunities?.('New');
              }}
              style={({ pressed }) => [styles.sellContinueBtn, pressed && styles.pressed]}
            >
              <Text style={styles.sellContinueText}>Yes, Continue</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 20,
  },
  pressed: {
    opacity: 0.8,
  },
  headerBlock: {
    backgroundColor: '#141414',
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandAvatarText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
  brandTextCol: {
    gap: 2,
  },
  brandName: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#FFFFFF',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: '#B5B5B5',
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#262626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: '#262626',
    borderRadius: 24,
    padding: 4,
  },
  segmentedTabActive: {
    flex: 1,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#007E3E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTabInactive: {
    flex: 1,
    height: 36,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTabTextActive: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: '#FFFFFF',
  },
  segmentedTabTextInactive: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#B5B5B5',
  },
  b2bHeroWrap: {
    gap: 16,
  },
  b2bHeroTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 21,
    lineHeight: 28,
    color: '#FFFFFF',
  },
  b2bPostBtn: {
    width: 342,
    maxWidth: '100%',
    height: 53,
    gap: 8,
    borderRadius: 42,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F7B53A',
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6.5,
    elevation: 6,
  },
  b2bPostBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  sectionWrap: {
    paddingHorizontal: 24,
    gap: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    color: '#3E3E3E',
    letterSpacing: 0.4,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewAllText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
  },
  b2bMainBidCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 195,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    padding: 12,
    gap: 6,
    alignSelf: 'center',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  bidCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  projectIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidCardTitleCol: {
    flex: 1,
    gap: 2,
  },
  bidProjectTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#141414',
  },
  bidProjectSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  bookmarkBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF7E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  b2bMarketChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  b2bSpecChip: {
    height: 24,
    borderRadius: 26,
    backgroundColor: '#007E3E1A',
    paddingVertical: 4,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  b2bSpecChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: GREEN,
  },
  b2bMoreChip: {
    width: 61,
    height: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: GREEN,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  b2bMarketBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  bidMiddleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bidProfileAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  bidsBadge: {
    marginLeft: -6,
    paddingHorizontal: 8,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F7B53A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidsBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  viewDocsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  viewDocsText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: '#141414',
  },
  bidActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  viewDetailsBtn: {
    width: 104,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  viewDetailsBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: GREEN,
  },
  submitBidBtn: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  submitBidBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#FFFFFF',
  },
  b2bMarketCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 350,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 14,
    gap: 10,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  b2bMarketTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  b2bMarketBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  b2bWantedBadge: {
    backgroundColor: '#F7B53A',
  },
  b2bAvailableBadge: {
    backgroundColor: GREEN,
  },
  b2bMoreBtn: {
    width: 28,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  b2bMarketAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  b2bMarketAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5F1EB',
  },
  b2bMarketAuthorTextCol: {
    flex: 1,
    gap: 2,
  },
  b2bMarketTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#141414',
    textDecorationLine: 'underline',
  },
  b2bMarketMeta: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  b2bMarketChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  b2bMarketChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: '#3E3E3E',
  },
  b2bMarketDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  b2bMarketDesc: {
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#555555',
  },
  b2bMarketImage: {
    width: 310,
    maxWidth: '100%',
    height: 150,
    borderRadius: 12,
    alignSelf: 'center',
    backgroundColor: '#E5E7EB',
  },
  b2bFab: {
    position: 'absolute',
    right: 24,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 998,
  },
  bottomNav: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
    paddingHorizontal: 16,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sellSheet: {
    width: 390,
    maxWidth: '100%',
    maxHeight: '62%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 18,
    paddingHorizontal: 24,
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 16,
  },
  sellHeader: {
    gap: 6,
  },
  sellTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#3E3E3E',
  },
  sellSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#787A76',
  },
  sellCategories: {
    gap: 12,
  },
  sellGroup: {
    gap: 6,
  },
  sellGroupTitle: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
  },
  sellChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sellChip: {
    height: 32,
    borderRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sellChipSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#007E3E3D',
  },
  sellChipUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E5E5',
  },
  sellChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
  },
  sellChipTextSelected: {
    color: GREEN,
  },
  sellChipTextUnselected: {
    color: '#787A76',
  },
  sellContinueBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  sellContinueText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
  postActionSheet: {
    width: 390,
    maxWidth: '100%',
    minHeight: 168,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  postActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  postActionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postActionText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 15,
    color: '#141414',
  },
  postActionDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
});

import React, { useState } from 'react';
import {
  Image,
  Keyboard,
  Modal,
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
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  MoreHorizontal,
  Shield,
  ShoppingBag,
  SquarePen,
  Tag,
  Trash2,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const AMBER = '#F7B53A';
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

interface MarketplacePost {
  id: string;
  badge: 'Wanted' | 'Available';
  title: string;
  meta: string;
  description: string;
  image: string;
  likes: number;
  isMine: boolean;
}

const MARKETPLACE_POSTS: MarketplacePost[] = [
  {
    id: 'mkt-1',
    badge: 'Wanted',
    title: 'Mono PERC Solar',
    meta: '2 Hours Ago • Ahmedabad',
    description:
      'Looking for Tier 1 solar panels with competitive pricing, standard warranty, and delivery within 2–3 weeks.',
    image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
    likes: 300,
    isMine: true,
  },
  {
    id: 'mkt-2',
    badge: 'Available',
    title: 'Mono PERC Solar',
    meta: '2 Hours Ago • Ahmedabad',
    description:
      'Looking for Tier 1 solar panels with competitive pricing, standard warranty, and delivery within 2–3 weeks.',
    image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
    likes: 300,
    isMine: false,
  },
  {
    id: 'mkt-3',
    badge: 'Wanted',
    title: 'Mono PERC Solar',
    meta: '2 Hours Ago • Ahmedabad',
    description:
      'Looking for Tier 1 solar panels with competitive pricing, standard warranty, and delivery within 2–3 weeks.',
    image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
    likes: 300,
    isMine: false,
  },
];

interface ExploreMarketplaceScreenProps {
  onBack?: () => void;
}

const REASON_OPTIONS = [
  'Misleading / Fake Listing',
  'Incorrect Pricing or Specs',
  'Spam or Duplicate Post',
  'Inappropriate Content',
  'Other Reason',
];

export default function ExploreMarketplaceScreen({
  onBack,
}: ExploreMarketplaceScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'all' | 'mine'>('all');
  const [posts, setPosts] = useState<MarketplacePost[]>(MARKETPLACE_POSTS);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [menuPost, setMenuPost] = useState<MarketplacePost | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reasonDropdownOpen, setReasonDropdownOpen] = useState(false);
  const [reportDesc, setReportDesc] = useState('');
  const [focusedField, setFocusedField] = useState<'reason' | 'desc' | null>(null);

  const visiblePosts =
    activeTab === 'all' ? posts : posts.filter((p) => p.isMine);

  const toggleLike = (id: string) => {
    setLikedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (reportOpen) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.reportHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => {
              setReportOpen(false);
              setReasonDropdownOpen(false);
              setFocusedField(null);
            }}
            style={({ pressed }) => [styles.reportBackBtn, pressed && styles.pressed]}
          >
            <ArrowLeft size={16} color="#141414" strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.reportHeaderTitle}>Report Post</Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.reportBody}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.reportFieldGroup, reasonDropdownOpen && { zIndex: 50 }]}>
            <Text style={styles.reportLabel}>Report Reason</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Select Report Reason"
              onPress={() => {
                Keyboard.dismiss();
                setFocusedField('reason');
                setReasonDropdownOpen((prev) => !prev);
              }}
              style={[
                styles.reportSelectFrame,
                focusedField === 'reason' && styles.reportFrameFocused,
              ]}
            >
              <Text
                style={[
                  styles.reportSelectText,
                  !reportReason && styles.reportPlaceholder,
                ]}
                numberOfLines={1}
              >
                {reportReason || 'Select'}
              </Text>
              <ChevronDown size={18} color="#787A76" strokeWidth={2} />
            </Pressable>
            {reasonDropdownOpen && (
              <View style={styles.inlineDropdownList}>
                {REASON_OPTIONS.map((opt) => {
                  const selected = reportReason === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        setReportReason(opt);
                        setReasonDropdownOpen(false);
                      }}
                      style={[
                        styles.inlineDropdownOption,
                        selected && styles.inlineDropdownOptionSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.inlineDropdownText,
                          selected && styles.inlineDropdownTextSelected,
                        ]}
                      >
                        {opt}
                      </Text>
                      {selected && <Check size={15} color={GREEN} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.reportFieldGroup}>
            <Text style={styles.reportLabel}>Description</Text>
            <TextInput
              multiline
              numberOfLines={5}
              onBlur={() => setFocusedField(null)}
              onChangeText={setReportDesc}
              onFocus={() => {
                setReasonDropdownOpen(false);
                setFocusedField('desc');
              }}
              placeholder="Explain us here..."
              placeholderTextColor="#9A9A9A"
              style={[
                styles.reportTextArea,
                focusedField === 'desc' && styles.reportFrameFocused,
              ]}
              textAlignVertical="top"
              value={reportDesc}
            />
          </View>
        </ScrollView>

        <View
          style={[
            styles.reportFooter,
            { paddingBottom: Math.max(insets.bottom + 16, 24) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Submit"
            onPress={() => {
              setReportOpen(false);
              setReportReason('');
              setReportDesc('');
              setFocusedField(null);
            }}
            style={({ pressed }) => [
              styles.reportSubmitBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.reportSubmitText}>Submit</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={14} color="#141414" strokeWidth={2.2} />
        </Pressable>
        <Text style={styles.headerTitle}>Explore MarketPlace</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsRow}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'all' }}
          onPress={() => setActiveTab('all')}
          style={[
            styles.tabPill,
            activeTab === 'all' ? styles.tabPillActive : styles.tabPillInactive,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'all' ? styles.tabTextActive : styles.tabTextInactive,
            ]}
          >
            All(312)
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'mine' }}
          onPress={() => setActiveTab('mine')}
          style={[
            styles.tabPill,
            activeTab === 'mine' ? styles.tabPillActive : styles.tabPillInactive,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'mine' ? styles.tabTextActive : styles.tabTextInactive,
            ]}
          >
            My Posts (4)
          </Text>
        </Pressable>
      </View>

      {/* Posts List */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {visiblePosts.map((post) => {
          const liked = Boolean(likedMap[post.id]);
          const likeCount = post.likes + (liked ? 1 : 0);
          return (
            <View key={post.id} style={styles.card}>
              <View style={styles.cardTopRow}>
                <View
                  style={[
                    styles.badge,
                    post.badge === 'Wanted'
                      ? styles.wantedBadge
                      : styles.availableBadge,
                  ]}
                >
                  {post.badge === 'Wanted' ? (
                    <ShoppingBag size={11} color="#FFFFFF" strokeWidth={2.2} />
                  ) : (
                    <Tag size={11} color="#FFFFFF" strokeWidth={2.2} />
                  )}
                  <Text style={styles.badgeText}>{post.badge}</Text>
                </View>

                <Pressable
                  hitSlop={8}
                  onPress={() => setMenuPost(post)}
                  style={styles.moreBtn}
                >
                  <MoreHorizontal size={16} color="#555555" />
                </Pressable>
              </View>

              <View style={styles.authorRow}>
                <View style={styles.avatar} />
                <View style={styles.authorTextCol}>
                  <Text style={styles.postTitle}>{post.title}</Text>
                  <Text style={styles.postMeta}>{post.meta}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.description}>{post.description}</Text>

              <Image
                source={{ uri: post.image }}
                style={styles.postImage}
                resizeMode="cover"
              />

              <View style={styles.actionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Like post"
                  onPress={() => toggleLike(post.id)}
                  style={({ pressed }) => [
                    styles.likePill,
                    pressed && styles.pressed,
                  ]}
                >
                  <Heart
                    size={14}
                    color={liked ? '#EF4444' : '#3E3E3E'}
                    fill={liked ? '#EF4444' : 'transparent'}
                    strokeWidth={2}
                  />
                  <Text style={styles.likeText}>{likeCount}</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Share post"
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.shareBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M14 9V5L21 12L14 19V14.9C9 14.9 5.5 16.5 3 20C4 15 7 10 14 9Z"
                      fill="#141414"
                    />
                  </Svg>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Three-dot Bottom Sheet Modal */}
      <Modal
        visible={menuPost !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuPost(null)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setMenuPost(null)}
        >
          <View
            style={[
              styles.sheetCard,
              activeTab === 'mine' ? styles.sheetCardMine : styles.sheetCardAll,
            ]}
          >
            {activeTab === 'mine' ? (
              <>
                <Pressable
                  onPress={() => setMenuPost(null)}
                  style={styles.sheetRow}
                >
                  <View style={styles.sheetIconBox}>
                    <SquarePen size={16} color="#141414" strokeWidth={2} />
                  </View>
                  <Text style={styles.sheetRowText}>Edit Post</Text>
                  <ChevronRight size={18} color="#3E3E3E" />
                </Pressable>

                <View style={styles.sheetDivider} />

                <Pressable
                  onPress={() => {
                    if (menuPost) {
                      setPosts((prev) => prev.filter((p) => p.id !== menuPost.id));
                    }
                    setMenuPost(null);
                  }}
                  style={styles.sheetRow}
                >
                  <View style={styles.sheetIconBox}>
                    <Trash2 size={16} color="#141414" strokeWidth={2} />
                  </View>
                  <Text style={styles.sheetRowText}>Delete Post</Text>
                  <ChevronRight size={18} color="#3E3E3E" />
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={() => {
                  setMenuPost(null);
                  setReportOpen(true);
                }}
                style={styles.sheetRow}
              >
                <View style={styles.sheetIconBox}>
                  <Shield size={16} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.sheetRowText}>Report Post</Text>
                <ChevronRight size={18} color="#3E3E3E" />
              </Pressable>
            )}
          </View>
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
  pressed: {
    opacity: 0.78,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: {
    width: 24,
    height: 24,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 8,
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
    width: 36,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  tabPill: {
    height: 36,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: GREEN,
  },
  tabPillInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
  },
  tabText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabTextInactive: {
    color: '#787A76',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  card: {
    width: 342,
    maxWidth: '100%',
    minHeight: 350,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 14,
    gap: 10,
    opacity: 1,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  wantedBadge: {
    backgroundColor: AMBER,
  },
  availableBadge: {
    backgroundColor: GREEN,
  },
  badgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  moreBtn: {
    width: 28,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5F1EB',
  },
  authorTextCol: {
    flex: 1,
    gap: 2,
  },
  postTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#141414',
    textDecorationLine: 'underline',
  },
  postMeta: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  description: {
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#555555',
  },
  postImage: {
    width: 310,
    maxWidth: '100%',
    height: 150,
    borderRadius: 12,
    alignSelf: 'center',
    backgroundColor: '#E5E7EB',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  likeText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: '#3E3E3E',
  },
  shareBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: 390,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  sheetCardAll: {
    minHeight: 165,
    paddingTop: 14,
    paddingBottom: 24,
  },
  sheetCardMine: {
    minHeight: 210,
    paddingTop: 14,
    paddingBottom: 24,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  sheetIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRowText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 15,
    color: '#141414',
  },
  sheetDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  reportBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportHeaderTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: '600',
    fontSize: 18,
    color: '#3E3E3E',
  },
  reportBody: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 18,
  },
  reportFieldGroup: {
    gap: 8,
  },
  reportLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
  },
  reportSelectFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reportSelectText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#141414',
  },
  reportPlaceholder: {
    color: '#9A9A9A',
  },
  reportTextArea: {
    width: '100%',
    minHeight: 112,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    padding: 14,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#141414',
  },
  reportFrameFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  inlineDropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 50,
    elevation: 8,
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  inlineDropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  inlineDropdownOptionSelected: {
    backgroundColor: '#EAF5EE',
  },
  inlineDropdownText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: '#141414',
  },
  inlineDropdownTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  reportFooter: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  reportSubmitBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportSubmitText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

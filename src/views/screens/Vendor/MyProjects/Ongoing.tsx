import React, { useState, useEffect } from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Search,
  X,
  SunMedium,
  Home,
  Briefcase,
  FileText,
  MessageSquare,
  User,
} from 'lucide-react-native';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const TEXT_MUTED = '#787A76';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_MEDIUM_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_MEDIUM_WEIGHT = Platform.select<'500' | undefined>({
  ios: '500',
  default: undefined,
});

export type ProjectItem = {
  id: string;
  title: string;
  subtitle: string;
  category: 'new_jobs' | 'amc';
  status: 'ongoing' | 'completed';
  progress: number; // 0 - 100
  progressLabel: string;
};

const SAMPLE_PROJECTS: ProjectItem[] = [
  // New Jobs Ongoing
  {
    id: 'proj-1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    category: 'new_jobs',
    status: 'ongoing',
    progress: 60,
    progressLabel: '60% Completed',
  },
  // New Jobs Completed (2)
  {
    id: 'proj-5',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    category: 'new_jobs',
    status: 'completed',
    progress: 100,
    progressLabel: '100% Completed',
  },
  {
    id: 'proj-6',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    category: 'new_jobs',
    status: 'completed',
    progress: 100,
    progressLabel: '100% Completed',
  },
  // AMC Ongoing (Shown in AMC view: Solar Array - 10 kW • 60% Completed)
  {
    id: 'proj-amc-1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    category: 'amc',
    status: 'ongoing',
    progress: 60,
    progressLabel: '60% Completed',
  },
  // AMC Completed (2)
  {
    id: 'proj-amc-2',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    category: 'amc',
    status: 'completed',
    progress: 100,
    progressLabel: '100% Completed',
  },
  {
    id: 'proj-amc-3',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    category: 'amc',
    status: 'completed',
    progress: 100,
    progressLabel: '100% Completed',
  },
];

export type VendorMyProjectsScreenProps = {
  initialCategory?: 'new_jobs' | 'amc';
  initialStatus?: 'ongoing' | 'completed';
  onCategoryChange?: (category: 'new_jobs' | 'amc') => void;
  onStatusChange?: (status: 'ongoing' | 'completed') => void;
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateProjects?: () => void;
  onNavigateChats?: () => void;
  onNavigateProfile?: () => void;
  onSelectProject?: (project: ProjectItem) => void;
};

export default function VendorMyProjectsScreen({
  initialCategory = 'new_jobs',
  initialStatus = 'ongoing',
  onCategoryChange,
  onStatusChange,
  onNavigateHome,
  onNavigateJobs,
  onNavigateProjects,
  onNavigateChats,
  onNavigateProfile,
  onSelectProject,
}: VendorMyProjectsScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState<'new_jobs' | 'amc'>(initialCategory);
  const [activeStatus, setActiveStatus] = useState<'ongoing' | 'completed'>(initialStatus);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialStatus) {
      setActiveStatus(initialStatus);
    }
  }, [initialStatus]);

  // Counts for current category
  const ongoingCount = 4;
  const completedCount = 2;

  // Filtered projects
  const filteredProjects = SAMPLE_PROJECTS.filter((p) => {
    if (p.category !== activeCategory) return false;
    if (p.status !== activeStatus) return false;
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. DARK HEADER (width: 390, height: 170, bg: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerFrame,
          { paddingTop: insets.top + 8 },
        ]}
      >
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>My Projects</Text>

          {searchOpen ? (
            <View style={styles.searchInline}>
              <View style={styles.searchIconBadge}>
                <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <TextInput
                accessibilityLabel="Search projects"
                autoFocus
                onChangeText={setSearchQuery}
                placeholder="Search projects"
                placeholderTextColor="#9A9A9A"
                style={styles.searchInput}
                value={searchQuery}
              />
              <Pressable
                accessibilityLabel="Close search"
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
              >
                <X size={14} color="#8F9188" strokeWidth={2.2} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search projects"
              onPress={() => setSearchOpen(true)}
              style={styles.searchBtnBox}
              hitSlop={8}
            >
              <Search size={16} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          )}
        </View>

        {/* Segmented Switcher: New Jobs (167x31) & AMC (167x31) */}
        <View style={styles.segmentedTabsContainer}>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="New Jobs"
            onPress={() => {
              setActiveCategory('new_jobs');
              setActiveStatus('ongoing');
              setSearchQuery('');
              setSearchOpen(false);
              onCategoryChange?.('new_jobs');
            }}
            style={[
              styles.segmentTab,
              styles.newJobSegment,
              activeCategory === 'new_jobs' ? styles.segmentTabActive : styles.segmentTabInactive,
            ]}
          >
            <Text
              style={[
                styles.segmentTabText,
                activeCategory === 'new_jobs'
                  ? styles.segmentTabTextActive
                  : styles.segmentTabTextInactive,
              ]}
            >
              New Jobs
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="AMC"
            onPress={() => {
              setActiveCategory('amc');
              setActiveStatus('ongoing');
              setSearchQuery('');
              setSearchOpen(false);
              onCategoryChange?.('amc');
            }}
            style={[
              styles.segmentTab,
              styles.amcSegment,
              activeCategory === 'amc' ? styles.segmentTabActive : styles.segmentTabInactive,
            ]}
          >
            <Text
              style={[
                styles.segmentTabText,
                activeCategory === 'amc'
                  ? styles.segmentTabTextActive
                  : styles.segmentTabTextInactive,
              ]}
            >
              AMC
            </Text>
          </Pressable>
        </View>
      </View>

      {/* ==================================================================
          2. FILTER PILLS ROW (Ongoing (4), Completed (2))
         ================================================================== */}
      <View style={styles.filterPillsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ongoing projects"
          onPress={() => {
            setActiveStatus('ongoing');
            onStatusChange?.('ongoing');
          }}
          style={[
            styles.filterPill,
            activeStatus === 'ongoing' && styles.filterPillActive,
          ]}
        >
          <Text
            style={[
              styles.filterPillText,
              activeStatus === 'ongoing' && styles.filterPillTextActive,
            ]}
          >
            Ongoing ({ongoingCount})
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Completed projects"
          onPress={() => {
            setActiveStatus('completed');
            onStatusChange?.('completed');
          }}
          style={[
            styles.filterPill,
            activeStatus === 'completed' && styles.filterPillActive,
          ]}
        >
          <Text
            style={[
              styles.filterPillText,
              activeStatus === 'completed' && styles.filterPillTextActive,
            ]}
          >
            Completed ({completedCount})
          </Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. SCROLLABLE PROJECTS LIST
         ================================================================== */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 100, 120) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filteredProjects.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No {activeStatus} projects found</Text>
          </View>
        ) : (
          filteredProjects.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() =>
                onSelectProject?.({
                  ...item,
                  category: activeCategory,
                  status: activeStatus,
                })
              }
              style={({ pressed }) => [
                styles.projectCard,
                pressed && styles.cardPressed,
              ]}
            >
              {/* Card Top: Sun Icon + Title & Subtitle */}
              <View style={styles.cardHeaderRow}>
                <View style={styles.sunIconBox}>
                  <SunMedium size={24} color={GREEN} strokeWidth={2} />
                </View>
                <View style={styles.cardHeaderCol}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
              </View>

              {/* Divider */}
              <View style={styles.cardDivider} />

              {/* Progress Section */}
              <View style={styles.progressSection}>
                <View style={styles.progressLabelsRow}>
                  <Text style={styles.progressLabelLeft}>Overall Progress</Text>
                  <Text style={styles.progressLabelRight}>
                    {item.progressLabel}
                  </Text>
                </View>

                {/* Progress Track & Fill */}
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(Math.max(item.progress, 0), 100)}%` },
                    ]}
                  />
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* ==================================================================
          4. FLOATING BOTTOM NAVIGATION BAR (Center Icon Active)
         ================================================================== */}
      <View
        style={[
          styles.bottomNav,
          { bottom: Math.max(insets.bottom + 16, 28) },
        ]}
      >
        {/* Tab 1: Home */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Home"
          onPress={onNavigateHome}
          style={styles.navItem}
        >
          <Home size={20} color={TEXT_MUTED} strokeWidth={2} />
        </Pressable>

        {/* Tab 2: Jobs */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Jobs"
          onPress={onNavigateJobs}
          style={styles.navItem}
        >
          <Briefcase size={20} color={TEXT_MUTED} strokeWidth={2} />
        </Pressable>

        {/* Tab 3: My Projects (Active) */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="My Projects"
          onPress={onNavigateProjects}
          style={styles.navItem}
        >
          <View style={styles.activePill}>
            <FileText size={20} color={GREEN} strokeWidth={2.4} />
          </View>
        </Pressable>

        {/* Tab 4: Chats */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Chats"
          onPress={onNavigateChats}
          style={styles.navItem}
        >
          <MessageSquare size={20} color={TEXT_MUTED} strokeWidth={2} />
        </Pressable>

        {/* Tab 5: Profile */}
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Profile"
          onPress={onNavigateProfile}
          style={styles.navItem}
        >
          <User size={20} color={TEXT_MUTED} strokeWidth={2} />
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

  /* Dark Header (matching My Opportunities) */
  headerFrame: {
    width: '100%',
    height: 170,
    opacity: 1,
    backgroundColor: '#111111',
    paddingHorizontal: 16,
    paddingBottom: 16,
    justifyContent: 'flex-end',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  searchBtnBox: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    backgroundColor: '#FFFFFF14',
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
  segmentedTabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF1A',
    borderRadius: 6,
    padding: 4,
    width: '100%',
    maxWidth: 342,
    height: 39,
    opacity: 1,
    alignSelf: 'center',
  },
  segmentTab: {
    flex: 1,
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newJobSegment: {
    borderRadius: 4,
  },
  amcSegment: {
    borderRadius: 6,
  },
  segmentTabActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentTabInactive: {
    backgroundColor: 'transparent',
  },
  segmentTabText: {
    fontFamily: BRICOLAGE_MEDIUM_FONT,
    fontWeight: BRICOLAGE_MEDIUM_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  segmentTabTextActive: {
    color: '#111111',
  },
  segmentTabTextInactive: {
    color: '#9CA3AF',
  },

  /* Filter Pills */
  filterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
    gap: 10,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: '#007E3E',
    borderColor: '#007E3E',
  },
  filterPillText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#787A76',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },

  /* Scroll Content */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: TEXT_MUTED,
  },

  /* Project Card */
  projectCard: {
    width: '100%',
    maxWidth: 358,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sunIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    width: '100%',
    marginVertical: 14,
  },

  /* Progress */
  progressSection: {
    gap: 8,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabelLeft: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12.5,
    color: TEXT_MUTED,
  },
  progressLabelRight: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12.5,
    color: GREEN,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: GREEN,
  },

  /* Floating Bottom Navigation Bar */
  bottomNav: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFEE',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  navItem: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    width: 62,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

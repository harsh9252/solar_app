import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  Text,
  View,
} from 'react-native';
import {
  Briefcase,
  Home,
  Plus,
  Search,
  X,
  Sun,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMyProjects, ProjectSummary } from '../../../../api/projects';
import { usePaged } from '../../../../hooks/usePaged';
import { formatDate } from '../../../../utils/format';
import PagedList from '../../../components/common/PagedList';
import ChatTabIcon from '../../../components/common/ChatTabIcon';
import ProjectFullyCompletedScreen from './ProjectFullyCompletedScreen';
import CancelledScreen from './CancelledScreen';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';
const PAGE = 16;

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const MANROPE_MEDIUM_FONT = Platform.select({
  android: 'Manrope-Medium',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_MEDIUM_WEIGHT = Platform.select<'500' | undefined>({
  ios: '500',
  default: undefined,
});

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface CompletedProjectItem {
  id: string;
  code: string;
  title: string;
  specs: string;
  completedOn: string;
  progressPercent: number;
}

function toCompletedItem(p: ProjectSummary): CompletedProjectItem {
  return {
    id: p.id || p.code,
    code: p.code,
    title: p.title,
    specs: p.subtitle,
    completedOn: formatDate(p.completedAt || p.updatedAt),
    progressPercent: p.progressPercent || 100,
  };
}

export type CompletedScreenProps = {
  onNavigateHome?: () => void;
  onPostRequirement?: () => void;
  onSearch?: () => void;
  onOpenRequests?: () => void;
  onOpenPending?: () => void;
  onOpenOngoing?: () => void;
  onOpenAwaitingBids?: () => void;
  onOpenCancelled?: () => void;
  onOpenChats?: () => void;
  onOpenProfile?: () => void;
  onCardPress?: (project: CompletedProjectItem) => void;
};

export default function CompletedScreen({
  onNavigateHome,
  onPostRequirement,
  onSearch,
  onOpenRequests,
  onOpenPending,
  onOpenOngoing,
  onOpenAwaitingBids,
  onOpenCancelled,
  onOpenChats,
  onOpenProfile,
  onCardPress,
}: CompletedScreenProps) {
  const insets = useSafeAreaInsets();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const filterScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [selectedProject, setSelectedProject] =
    useState<CompletedProjectItem | null>(null);
  const [viewingCancelled, setViewingCancelled] = useState(false);

  const {
    items,
    meta,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    refresh,
    loadMore,
  } = usePaged<ProjectSummary>(
    (page, limit, signal) =>
      getMyProjects(
        {
          status: 'completed',
          page,
          limit,
          search: debouncedQuery || undefined,
        },
        signal,
      ),
    {
      enabled: !viewingCancelled && !selectedProject,
      deps: [debouncedQuery],
    },
  );

  const mappedItems = items.map(toCompletedItem);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = normalizedQuery
    ? mappedItems.filter(item =>
        [item.code, item.title, item.specs, item.completedOn]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : mappedItems;

  if (viewingCancelled) {
    return (
      <CancelledScreen
        onNavigateHome={onNavigateHome}
        onPostRequirement={onPostRequirement}
        onSearch={onSearch}
        onOpenRequests={onOpenRequests}
        onOpenPending={onOpenPending}
        onOpenAwaitingBids={onOpenAwaitingBids}
        onOpenOngoing={onOpenOngoing}
        onOpenCompleted={() => setViewingCancelled(false)}
      />
    );
  }

  if (selectedProject && !onCardPress) {
    return (
      <ProjectFullyCompletedScreen
        onBack={() => setSelectedProject(null)}
        projectTitle={selectedProject.title}
        projectId={selectedProject.code}
      />
    );
  }

  const completedLabel =
    typeof meta.total === 'number' ? `Completed (${meta.total})` : 'Completed';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Header Block */}
      <View style={[styles.headerBlock, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Projects</Text>
          {searchOpen ? (
            <View style={styles.searchInline}>
              <View style={styles.searchIconBadge}>
                <Search size={12} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <TextInput
                accessibilityLabel="Search projects"
                autoFocus
                onChangeText={setQuery}
                placeholder="Search projects"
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
              accessibilityLabel="Search projects"
              accessibilityRole="button"
              onPress={() => setSearchOpen(true)}
              style={({ pressed }) => [
                styles.searchButton,
                pressed && styles.pressed,
              ]}
            >
              <Search size={16} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          )}
        </View>
      </View>

      <PagedList
        data={visibleProjects}
        keyExtractor={item => item.code || item.id}
        loading={loading}
        refreshing={refreshing}
        loadingMore={loadingMore}
        hasMore={hasMore}
        error={error}
        onRefresh={refresh}
        onRetry={refresh}
        onLoadMore={loadMore}
        emptyText={
          normalizedQuery
            ? `No completed projects found for "${query.trim()}"`
            : 'No completed projects yet.'
        }
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <ScrollView
            ref={filterScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
            style={styles.filterWrap}
          >
            <Pressable
              accessibilityRole="button"
              onPress={onOpenRequests}
              style={({ pressed }) => [
                styles.filterPill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.filterText}>Requests</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onOpenPending}
              style={({ pressed }) => [
                styles.filterPill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.filterText}>Pending</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onOpenAwaitingBids}
              style={({ pressed }) => [
                styles.filterPill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.filterText}>Awaiting Bids</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onOpenOngoing}
              style={({ pressed }) => [
                styles.filterPill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.filterText}>Ongoing</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: true }}
              onLayout={e => {
                const x = e.nativeEvent.layout.x;
                filterScrollRef.current?.scrollTo({
                  x: Math.max(0, x - 16),
                  animated: false,
                });
              }}
              style={[styles.filterPill, styles.filterPillSelected]}
            >
              <Text style={[styles.filterText, styles.filterTextSelected]}>
                {completedLabel}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (onOpenCancelled) {
                  onOpenCancelled();
                } else {
                  setViewingCancelled(true);
                }
              }}
              style={({ pressed }) => [
                styles.filterPill,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.filterText}>Cancelled</Text>
            </Pressable>
          </ScrollView>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (onCardPress) {
                  onCardPress(item);
                } else {
                  setSelectedProject(item);
                }
              }}
              style={({ pressed }) => [
                styles.completedCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.cardAccent} />

              <View style={styles.topRow}>
                <View style={styles.iconBox}>
                  <Sun size={24} color="#2E7D32" strokeWidth={2} />
                </View>

                <View style={styles.detailsCol}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.code ? (
                    <Text style={styles.projectCodeText} numberOfLines={1}>
                      {item.code}
                    </Text>
                  ) : null}
                  <View style={styles.subtitleRow}>
                    {item.specs.split(' • ').map((part, idx) => (
                      <React.Fragment key={`${item.id}-spec-${idx}`}>
                        {idx > 0 && <View style={styles.ellipseDot} />}
                        <Text style={styles.cardSpecs} numberOfLines={1}>
                          {part}
                        </Text>
                      </React.Fragment>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.metaSection}>
                <View style={styles.metaRow}>
                  <View style={styles.completedDateWrap}>
                    <Text style={styles.completedDateLabel}>Completed on</Text>
                    <Text style={styles.completedDateText}>
                      {item.completedOn}
                    </Text>
                  </View>
                  <Text style={styles.completedStatusText}>
                    {item.progressPercent}% Completed
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={styles.progressFill} />
                </View>
              </View>
            </Pressable>
          </View>
        )}
      />

      {/* Floating Bottom Navigation Bar */}
      <View style={[styles.tabBar, { bottom: 12 + insets.bottom }]}>
        <Pressable
          accessibilityLabel="Home"
          accessibilityRole="button"
          onPress={onNavigateHome}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <Home size={20} color="#8F9188" strokeWidth={1.9} />
        </Pressable>

        <Pressable
          accessibilityLabel="My Projects"
          accessibilityRole="button"
          accessibilityState={{ selected: true }}
          style={[styles.tabItem, styles.tabItemActive]}
        >
          <Briefcase size={22} color={GREEN} strokeWidth={2.2} />
        </Pressable>

        <Pressable
          accessibilityLabel="Post a requirement"
          accessibilityRole="button"
          onPress={onPostRequirement}
          style={({ pressed }) => [styles.tabFab, pressed && styles.pressed]}
        >
          <Plus size={22} color="#FFFFFF" strokeWidth={2.8} />
        </Pressable>

        <Pressable
          accessibilityLabel="Chats"
          accessibilityRole="button"
          onPress={onOpenChats}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <ChatTabIcon color="#8F9188" size={20} strokeWidth={1.9} />
        </Pressable>

        <Pressable
          accessibilityLabel="Profile"
          accessibilityRole="button"
          onPress={onOpenProfile}
          style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
        >
          <User size={20} color="#8F9188" strokeWidth={1.9} />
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
  },

  /* Dark Header */
  headerBlock: {
    width: '100%',
    height: 127,
    backgroundColor: '#111111',
    justifyContent: 'flex-end',
    opacity: 1,
  },
  header: {
    width: '100%',
    height: 68,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 12,
    paddingRight: 20,
    paddingBottom: 20,
    paddingLeft: 20,
    opacity: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: 0,
    includeFontPadding: false,
    flexShrink: 0,
  },
  searchIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007E3E',
  },
  searchInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    maxWidth: 170,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    flex: 1,
    padding: 0,
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    includeFontPadding: false,
  },
  searchButton: {
    width: 36,
    height: 36,
    borderRadius: 44,
    padding: 10,
    opacity: 1,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },

  /* Filter Tabs */
  filterWrap: {
    marginBottom: 16,
  },
  filterScroll: {
    paddingHorizontal: PAGE,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterPillSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  filterText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    textTransform: 'capitalize',
    color: MUTED,
    includeFontPadding: false,
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* Cards List */
  cardWrap: {
    paddingHorizontal: PAGE,
    marginBottom: 14,
  },

  completedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    minHeight: 156,
    padding: 20,
    paddingRight: 24,
    paddingLeft: 22,
    gap: 12,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 4,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    width: '100%',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: '#007E3E',
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsCol: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    color: '#3E3E3E',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  projectCodeText: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 11.5,
    color: GREEN,
    letterSpacing: 0.3,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  ellipseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: MUTED,
    opacity: 1,
  },
  cardSpecs: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  metaSection: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  completedDateWrap: {
    gap: 2,
  },
  completedDateLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    color: MUTED,
  },
  completedDateText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 16,
    color: INK,
  },
  completedStatusText: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 13,
    lineHeight: 13,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },

  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EFF2F3',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
  },

  tabBar: {
    position: 'absolute',
    alignSelf: 'center',
    width: 340,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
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
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
});

import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Briefcase,
  Cpu,
  FileText,
  Home,
  MessageSquare,
  Plus,
  Search,
  Sun,
  User,
} from 'lucide-react-native';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';
const BRICOLAGE_MEDIUM_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Medium';
const BRICOLAGE_MEDIUM_WEIGHT = Platform.OS === 'ios' ? '500' : 'normal';

export interface B2BMyProjectsScreenProps {
  onOpportunityCardPress?: () => void;
  onRequestedCardPress?: () => void;
  onPostRequirement?: () => void;
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateChats?: () => void;
  onNavigateProfile?: () => void;
}

export default function B2BMyProjectsScreen({
  onOpportunityCardPress,
  onRequestedCardPress,
  onPostRequirement,
  onNavigateHome,
  onNavigateJobs,
  onNavigateChats,
  onNavigateProfile,
}: B2BMyProjectsScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'opportunities' | 'requested'>(
    'opportunities'
  );
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Dark Header */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 14 }]}>
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>My Projects</Text>
          {showSearch ? (
            <View style={styles.searchInline}>
              <Search size={15} color={GREEN} strokeWidth={2} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search..."
                placeholderTextColor="#9A9C98"
                autoFocus
                style={styles.searchInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close search"
                onPress={() => {
                  setShowSearch(false);
                  setSearchQuery('');
                }}
                hitSlop={8}
              >
                <Text style={styles.searchCloseText}>✕</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search projects"
              onPress={() => setShowSearch(true)}
              style={({ pressed }) => [styles.searchBtn, pressed && styles.pressed]}
            >
              <Search size={18} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
          )}
        </View>

        <View style={styles.segmentWrap}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab('opportunities')}
            style={[
              styles.segmentBtn,
              activeTab === 'opportunities' && styles.segmentBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === 'opportunities' && styles.segmentTextActive,
              ]}
            >
              Opportunities
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab('requested')}
            style={[
              styles.segmentBtn,
              activeTab === 'requested' && styles.segmentBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                activeTab === 'requested' && styles.segmentTextActive,
              ]}
            >
              Requested
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          onPress={
            activeTab === 'requested'
              ? onRequestedCardPress
              : onOpportunityCardPress
          }
          style={({ pressed }) => [styles.projectCard, pressed && styles.pressed]}
        >
          <View style={styles.titleBlock}>
            <Text style={styles.cardTitle}>
              {activeTab === 'requested'
                ? 'Solar Products & Inverters'
                : 'Solar Roof -5kW'}
            </Text>
            <View style={styles.subtitleRow}>
              <Text style={styles.subtitleText}>
                {activeTab === 'requested' ? '2 Units' : '4 Units'}
              </Text>
              <View style={styles.ellipseDot} />
              <Text style={styles.subtitleText}>Chandigarh</Text>
            </View>
          </View>

          <View style={styles.specsRow}>
            <View style={styles.specPill}>
              <Cpu size={12} color={GREEN} />
              <Text style={styles.specPillText}>
                {activeTab === 'requested'
                  ? 'Windmill Energy (02)'
                  : 'Inverter (10)'}
              </Text>
            </View>
            <View style={styles.specPill}>
              <Sun size={12} color={GREEN} />
              <Text style={styles.specPillText}>
                {activeTab === 'requested'
                  ? 'Inverter battery (01)'
                  : 'Rooftop Solar (2kWh)'}
              </Text>
            </View>
            {activeTab === 'opportunities' ? (
              <View style={styles.morePill}>
                <Text style={styles.morePillText}>+2 more</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.metaRow}>
            <View style={styles.dateCol}>
              <Text style={styles.completedLabel}>Completed on</Text>
              <Text style={styles.completedDate}>12 Aug 2026</Text>
            </View>
            <Text style={styles.completedPct}>100% Completed</Text>
          </View>

          <View style={styles.progressBar} />
        </Pressable>
      </ScrollView>

      {/* Floating + Button */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Post requirement"
        onPress={onPostRequirement}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(insets.bottom, 16) + 78 },
          pressed && styles.pressed,
        ]}
      >
        <Plus size={24} color="#FFFFFF" strokeWidth={2.6} />
      </Pressable>

      {/* Bottom Floating Nav Bar */}
      <View
        style={[
          styles.navBar,
          { bottom: Math.max(insets.bottom + 16, 32) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onNavigateHome}
          style={styles.navItem}
        >
          <Home size={20} color="#787A76" strokeWidth={1.8} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onNavigateJobs}
          style={styles.navItem}
        >
          <Briefcase size={20} color="#787A76" strokeWidth={1.8} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={[styles.navItem, styles.navItemActive]}
        >
          <FileText size={20} color={GREEN} strokeWidth={2.2} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onNavigateChats}
          style={styles.navItem}
        >
          <MessageSquare size={20} color="#787A76" strokeWidth={1.8} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onNavigateProfile}
          style={styles.navItem}
        >
          <User size={20} color="#787A76" strokeWidth={1.8} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9F7',
  },
  headerBlock: {
    width: 390,
    maxWidth: '100%',
    minHeight: 170,
    alignSelf: 'center',
    backgroundColor: '#141414',
    paddingHorizontal: 24,
    paddingBottom: 16,
    justifyContent: 'flex-end',
    gap: 14,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    color: '#FFFFFF',
  },
  searchBtn: {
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
    paddingHorizontal: 12,
    gap: 8,
  },
  searchCloseText: {
    fontSize: 13,
    color: '#787A76',
    fontWeight: '600',
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#111211',
    paddingVertical: 0,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: {
    fontFamily: BRICOLAGE_MEDIUM_FONT,
    fontWeight: BRICOLAGE_MEDIUM_WEIGHT,
    fontSize: 15,
    color: '#FFFFFF',
  },
  segmentTextActive: {
    color: '#111211',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  projectCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 179,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 9,
  },
  titleBlock: {
    gap: 4,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subtitleText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  ellipseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#787A76',
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  specPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E5F2EC',
    borderRadius: 26,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  specPillText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: GREEN,
  },
  morePill: {
    backgroundColor: GREEN,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  morePillText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EFEFEF',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dateCol: {
    gap: 2,
  },
  completedLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  completedDate: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#3E3E3E',
  },
  completedPct: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  navBar: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 342,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFFCC',
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  navItemActive: {
    width: 62,
    height: 38,
    borderRadius: 50,
    backgroundColor: '#E5F1EB',
  },
  pressed: {
    opacity: 0.85,
  },
});

import React, { useState } from 'react';
import {
  Image,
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
  FileText,
  Home,
  MessageSquare,
  Search,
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

const AVATAR_URI =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200';

const MESSAGES = [
  {
    id: '1',
    name: 'Akash Sangwan',
    time: '9:15 AM',
    project: 'Battery Storage - 5kW',
    preview: 'Our team can visit on Wednesday f...',
    unread: 2,
  },
  {
    id: '2',
    name: 'Lina Martinez',
    time: '10:30 AM',
    project: 'Solar Panel Installation - 3kW',
    preview: 'Schedule a follow-up for next Tuesday.',
    unread: 0,
  },
  {
    id: '3',
    name: 'James Lee',
    time: '1:00 PM',
    project: 'Inverter Setup - 6kW',
    preview: 'Consider customer feedback after installation.',
    unread: 0,
  },
  {
    id: '4',
    name: 'Priya Gupta',
    time: '2:45 PM',
    project: 'Energy Efficiency Audit',
    preview: 'Propose additional energy-saving solutions.',
    unread: 0,
  },
];

export interface B2BMessagesScreenProps {
  onChatPress?: (chatId: string) => void;
  onNavigateHome?: () => void;
  onNavigateJobs?: () => void;
  onNavigateDocuments?: () => void;
  onNavigateProfile?: () => void;
}

export default function B2BMessagesScreen({
  onChatPress,
  onNavigateHome,
  onNavigateJobs,
  onNavigateDocuments,
  onNavigateProfile,
}: B2BMessagesScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'opportunities' | 'requested'>(
    'requested'
  );
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMessages = MESSAGES.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.project.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Dark Header */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 14 }]}>
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>Messages</Text>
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
              accessibilityLabel="Search messages"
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

      {/* Messages List */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filteredMessages.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={() => onChatPress?.(item.id)}
            style={({ pressed }) => [styles.chatCard, pressed && styles.pressed]}
          >
            <Image source={{ uri: AVATAR_URI }} style={styles.avatar} />
            <View style={styles.chatBody}>
              <View style={styles.chatTopRow}>
                <Text style={styles.chatName}>{item.name}</Text>
                <Text style={styles.chatTime}>{item.time}</Text>
              </View>
              <Text style={styles.chatProject}>{item.project}</Text>
              <View style={styles.chatBottomRow}>
                <Text style={styles.chatPreview} numberOfLines={1}>
                  {item.preview}
                </Text>
                {item.unread > 0 ? (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unread}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>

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
          onPress={onNavigateDocuments}
          style={styles.navItem}
        >
          <FileText size={20} color="#787A76" strokeWidth={1.8} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={[styles.navItem, styles.navItemActive]}
        >
          <MessageSquare size={20} color={GREEN} strokeWidth={2.2} />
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
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#111211',
    paddingVertical: 0,
  },
  searchCloseText: {
    fontSize: 13,
    color: '#787A76',
    fontWeight: '600',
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
    gap: 12,
  },
  chatCard: {
    width: 342,
    maxWidth: '100%',
    height: 94,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#007E3E3D',
    padding: 16,
    gap: 12,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EAEAEA',
  },
  chatBody: {
    flex: 1,
    gap: 3,
  },
  chatTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chatName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
  },
  chatTime: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11,
    color: '#787A76',
  },
  chatProject: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: GREEN,
  },
  chatBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chatPreview: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFFFFF',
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

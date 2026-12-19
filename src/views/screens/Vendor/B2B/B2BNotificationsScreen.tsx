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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';

const NOTIFICATIONS = [
  {
    id: '1',
    category: 'BID SUBMITTED',
    time: '2m ago',
    unread: true,
    title: 'Apex Power Ltd. submitted a bid',
    body: 'A new bid of ₹4,20,000 has been placed on your Solar Array - 10 kW project.',
  },
  {
    id: '2',
    category: 'MILESTONE COMPLETED',
    time: '1h ago',
    unread: true,
    title: 'Milestone 1 Approved!',
    body: 'Site engineering plans and safety clearances for Battery Storage 5kW were approved.',
  },
  {
    id: '3',
    category: 'PAYMENT REMINDER',
    time: '4h ago',
    unread: true,
    title: 'Milestone 2 payment due soon',
    body: 'Due amount of ₹1,08,000 for Material Delivery is scheduled for payment in 3 days.',
  },
  {
    id: '4',
    category: 'SOLAR EDUCATION',
    time: '1d ago',
    unread: false,
    title: 'Eco-Tip: Peak Solar Hours',
    body: 'Run high-energy appliances between 11 AM - 3 PM to maximize your immediate generation savings.',
  },
  {
    id: '5',
    category: 'PAYMENT REMINDER',
    time: '4h ago',
    unread: false,
    title: 'Milestone 2 payment due soon',
    body: 'Due amount of ₹1,08,000 for Material Delivery is scheduled for payment in 3 days.',
  },
];

export interface B2BNotificationsScreenProps {
  onBack?: () => void;
}

export default function B2BNotificationsScreen({
  onBack,
}: B2BNotificationsScreenProps) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items =
    filter === 'unread'
      ? NOTIFICATIONS.filter((n) => n.unread)
      : NOTIFICATIONS;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Dark Header */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 14 }]}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={onBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setFilter('all')}
          style={[
            styles.filterPill,
            filter === 'all' && styles.filterPillActive,
          ]}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'all' && styles.filterTextActive,
            ]}
          >
            All
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setFilter('unread')}
          style={[
            styles.filterPill,
            filter === 'unread' && styles.filterPillActive,
          ]}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'unread' && styles.filterTextActive,
            ]}
          >
            Unread
          </Text>
        </Pressable>
      </View>

      {/* Notifications List */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {items.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTopRow}>
              <Text style={styles.categoryText}>{item.category}</Text>
              <View style={styles.timeRow}>
                <Text style={styles.timeText}>{item.time}</Text>
                {item.unread ? <View style={styles.unreadDot} /> : null}
              </View>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9F7',
  },
  headerBlock: {
    backgroundColor: '#141414',
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    color: '#FFFFFF',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  filterPill: {
    paddingHorizontal: 18,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  filterText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#3E3E3E',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: '#787A76',
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: GREEN,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    color: '#3E3E3E',
  },
  cardBody: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 18,
    color: '#787A76',
  },
  pressed: {
    opacity: 0.85,
  },
});

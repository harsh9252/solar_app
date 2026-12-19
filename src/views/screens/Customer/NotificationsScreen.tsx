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
import { ArrowLeft } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK = '#1A1A1A';

// ─── Static data ───────────────────────────────────────────────────────
type NotificationItem = {
  id: string;
  category: string;
  time: string;
  title: string;
  body: string;
  unread: boolean;
};

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    category: 'Bid Received',
    time: '2m ago',
    title: 'Apex Power Ltd. submitted a bid',
    body: 'A new bid of ₹4,20,000 has been placed on your Solar Array - 10 kW project.',
    unread: true,
  },
  {
    id: 'n2',
    category: 'Milestone Completed',
    time: '1h ago',
    title: 'Milestone 1 Approved!',
    body: 'Site engineering plans and safety clearances for Battery Storage 5kW were approved.',
    unread: true,
  },
  {
    id: 'n3',
    category: 'Payment Reminder',
    time: '4h ago',
    title: 'Milestone 2 payment due soon',
    body: 'Due amount of ₹1,08,000 for Material Delivery is scheduled for payment in 3 days.',
    unread: true,
  },
  {
    id: 'n4',
    category: 'Payment Reminder',
    time: '4h ago',
    title: 'Milestone 2 payment due soon',
    body: 'Due amount of ₹1,08,000 for Material Delivery is scheduled for payment in 3 days.',
    unread: false,
  },
  {
    id: 'n5',
    category: 'Solar Education',
    time: '1d ago',
    title: 'Eco-Tip: Peak Solar Hours',
    body: 'Run high-energy appliances between 11 AM - 3 PM to maximize your immediate generation savings.',
    unread: false,
  },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
] as const;

type FilterKey = (typeof FILTERS)[number]['key'];

type NotificationsScreenProps = {
  onBack?: () => void;
};

export default function NotificationsScreen({ onBack }: NotificationsScreenProps) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterKey>('all');
  const items =
    filter === 'unread'
      ? NOTIFICATIONS.filter(item => item.unread)
      : NOTIFICATIONS;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <SafeAreaView edges={['top']} style={styles.headerSafe}>
          <View style={styles.headerRow}>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={8}
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft size={14} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
            <Text style={styles.headerTitle}>Notifications</Text>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom + 40, 56) },
        ]}
        scrollEnabled
        bounces
        alwaysBounceVertical
        overScrollMode="always"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
      >
        {/* Filters */}
        <View style={styles.filters}>
          {FILTERS.map(option => {
            const active = option.key === filter;
            return (
              <Pressable
                key={option.key}
                accessibilityLabel={option.label}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(option.key)}
                style={({ pressed }) => [
                  styles.chip,
                  active && styles.chipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Notification cards */}
        {items.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.category}>{item.category.toUpperCase()}</Text>
              <View style={styles.cardTopRight}>
                <Text style={styles.time}>{item.time}</Text>
                {item.unread && <View style={styles.dot} />}
              </View>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
          </View>
        ))}

        {items.length === 0 && (
          <Text style={styles.empty}>You&apos;re all caught up.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F6F6F4',
  },
  pressed: { opacity: 0.82 },

  /* header */
  header: {
    width: '100%',
    height: 125,
    opacity: 1,
    backgroundColor: '#111111',
  },
  headerSafe: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'flex-end',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 20,
  },
  backButton: {
    width: 34,
    height: 34,
    opacity: 1,
    borderRadius: 34,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF14',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: Platform.select({
      android: 'BricolageGrotesque-Bold',
      ios: 'Bricolage Grotesque',
      default: 'Bricolage Grotesque',
    }),
    fontSize: 24,
    fontWeight: Platform.select({
      ios: '800',
      default: undefined,
    }),
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* list */
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 12,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  chip: {
    height: 34,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E9E9E9',
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    borderColor: GREEN,
    backgroundColor: GREEN,
  },
  chipText: {
    color: '#4A4A45',
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },

  /* card */
  card: {
    width: 342,
    maxWidth: '100%',
    minHeight: 111,
    alignSelf: 'center',
    gap: 6,
    opacity: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  category: {
    flex: 1,
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-SemiBold',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 12,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  cardTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  time: {
    color: '#9A9A94',
    fontFamily: Platform.select({
      android: 'Manrope-Medium',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
  },
  cardTitle: {
    color: INK,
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
    lineHeight: 19,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  cardBody: {
    color: '#787A76',
    fontFamily: Platform.select({
      android: 'Manrope-Medium',
      ios: 'Manrope',
      default: 'Manrope',
    }),
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  empty: {
    marginTop: 24,
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 13,
    textAlign: 'center',
  },
});

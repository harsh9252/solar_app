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
import {
  ArrowLeft,
  Check,
  ChevronDown,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_SOFT = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const CHIP_BG = '#3E3E3E0F';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | '800' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

type Transaction = {
  id: string;
  title: string;
  meta: string;
  amount: string;
  monthsAgo: number;
};

const TRANSACTIONS: Transaction[] = [
  { id: 'txn-1', title: 'Rooftop Solar', meta: '17 Aug • ID: ZBE-99201', amount: '₹1,87,000', monthsAgo: 0 },
  { id: 'txn-2', title: 'Rooftop Solar', meta: '17 Aug • ID: ZBE-99201', amount: '₹1,87,000', monthsAgo: 0 },
  { id: 'txn-3', title: 'Rooftop Solar', meta: '17 Aug • ID: ZBE-99201', amount: '₹1,87,000', monthsAgo: 1 },
  { id: 'txn-4', title: 'Rooftop Solar', meta: '17 Aug • ID: ZBE-99201', amount: '₹1,87,000', monthsAgo: 3 },
];

type FilterKey = 'month' | 'quarter' | 'all';

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'Last 3 Months' },
  { key: 'all', label: 'All Transactions' },
];

const matchesFilter = (txn: Transaction, filter: FilterKey) => {
  if (filter === 'month') return txn.monthsAgo === 0;
  if (filter === 'quarter') return txn.monthsAgo <= 2;
  return true;
};

export type VendorMyRevenueScreenProps = {
  onBack?: () => void;
};

export default function VendorMyRevenueScreen({ onBack }: VendorMyRevenueScreenProps) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterKey>('month');
  const [filterOpen, setFilterOpen] = useState(false);

  const transactions = TRANSACTIONS.filter((txn) => matchesFilter(txn, filter));

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK — same as every other vendor screen
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 38 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>My Revenue</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ================================================================
            2. REVENUE BALANCE CARD — 342 x 104, radius 16, padding 16
               shadow 0 12 24 #00000014
           ================================================================ */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceTopRow}>
            <View style={styles.balanceLabelRow}>
              <Wallet size={14} color={INK_SOFT} strokeWidth={2} />
              <Text style={styles.balanceLabel}>Revenue Balance</Text>
            </View>

            <View style={styles.monthChip}>
              <Text style={styles.monthChipText}>THIS MONTH</Text>
              <ChevronDown size={11} color={INK_SOFT} strokeWidth={2.4} />
            </View>
          </View>

          <Text style={styles.balanceAmount}>₹12,45,000</Text>
        </View>

        {/* ================================================================
            3. ALL TRANSACTIONS HEADER + FILTER PILL
           ================================================================ */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>ALL TRANSACTIONS</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter transactions"
            accessibilityState={{ expanded: filterOpen }}
            onPress={() => setFilterOpen((prev) => !prev)}
            style={({ pressed }) => [styles.filterChip, pressed && styles.pressed]}
          >
            <SlidersHorizontal size={11} color={GREEN} strokeWidth={2.2} />
            <Text style={styles.filterChipText}>FILTER</Text>
            <ChevronDown
              size={11}
              color={INK_SOFT}
              strokeWidth={2.4}
              style={filterOpen ? styles.chevronOpen : undefined}
            />
          </Pressable>
        </View>

        {filterOpen ? (
          <View style={styles.filterMenu}>
            {FILTER_OPTIONS.map((option) => {
              const selected = filter === option.key;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setFilter(option.key);
                    setFilterOpen(false);
                  }}
                  style={({ pressed }) => [
                    styles.filterOption,
                    pressed && styles.filterOptionPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      selected && styles.filterOptionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {selected ? (
                    <Check size={14} color={GREEN} strokeWidth={2.6} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {/* ================================================================
            4. TRANSACTION ROWS
           ================================================================ */}
        <View>
          {transactions.map((txn, index) => (
            <View key={txn.id}>
              <View style={styles.txnRow}>
                <View style={styles.txnTextCol}>
                  <Text style={styles.txnTitle} numberOfLines={1}>
                    {txn.title}
                  </Text>
                  <Text style={styles.txnMeta} numberOfLines={1}>
                    {txn.meta}
                  </Text>
                </View>

                <Text style={styles.txnAmount}>{txn.amount}</Text>
              </View>

              {index < transactions.length - 1 ? <View style={styles.divider} /> : null}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.9,
  },

  /* ---------- Header ---------- */
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* ---------- Balance card ---------- */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 22,
    paddingHorizontal: 24,
  },
  balanceCard: {
    width: '100%',
    maxWidth: 342,
    height: 104,
    alignSelf: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08, // #00000014
    shadowRadius: 24,
    elevation: 5,
  },
  balanceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  balanceLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  monthChip: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 14,
    backgroundColor: CHIP_BG,
  },
  monthChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  balanceAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 32,
    lineHeight: 32,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },

  /* ---------- Section header ---------- */
  sectionHeaderRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    marginTop: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  filterChip: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 10,
    paddingRight: 10,
    borderRadius: 14,
    backgroundColor: CHIP_BG,
  },
  filterChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  filterMenu: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    paddingVertical: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  filterOption: {
    height: 42,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterOptionPressed: {
    backgroundColor: '#F5F5F5',
  },
  filterOptionText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_SOFT,
    includeFontPadding: false,
  },
  filterOptionTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },

  /* ---------- Transactions ---------- */
  txnRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txnTextCol: {
    flex: 1,
    gap: 4,
  },
  txnTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: -0.28, // -20%
    color: INK_SOFT,
    includeFontPadding: false,
  },
  txnMeta: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  txnAmount: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: -0.28, // -20%
    textAlign: 'right',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  divider: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    height: 0.4,
    backgroundColor: BORDER_LIGHT,
  },
});

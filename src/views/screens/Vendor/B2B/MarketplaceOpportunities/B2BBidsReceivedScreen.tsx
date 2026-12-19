import React, { useMemo, useState } from 'react';
import {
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
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  MoreHorizontal,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

const GREEN = '#007E3E';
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

export interface B2BBidsReceivedScreenProps {
  onBack?: () => void;
  onViewDetails?: () => void;
  onFinalizeVendor?: () => void;
  onChat?: () => void;
}

const SORT_OPTIONS = [
  'Newest Bids',
  'Recommended',
  'Lowest Bid',
  'Highest Rated',
  'Fastest Installation',
] as const;

type SortOption = (typeof SORT_OPTIONS)[number];

const BIDS = [
  { id: 'bid-1', vendor: 'SunGrid Power', initials: 'SG', rating: '4.8 (126)', ratingNum: 4.8, priceNum: 272000, days: 14, city: 'Chandigarh', amount: '₹2.72 L' },
  { id: 'bid-2', vendor: 'SolarPeak Energy', initials: 'SP', rating: '4.9 (98)', ratingNum: 4.9, priceNum: 255000, days: 10, city: 'Chandigarh', amount: '₹2.55 L' },
  { id: 'bid-3', vendor: 'GreenVolt Systems', initials: 'GV', rating: '4.6 (74)', ratingNum: 4.6, priceNum: 289000, days: 7, city: 'Chandigarh', amount: '₹2.89 L' },
];

export default function B2BBidsReceivedScreen({
  onBack,
  onViewDetails,
  onFinalizeVendor,
  onChat,
}: B2BBidsReceivedScreenProps) {
  const insets = useSafeAreaInsets();
  const [sortVisible, setSortVisible] = useState(false);
  const [selectedSort, setSelectedSort] = useState<SortOption>('Newest Bids');
  const [pendingSort, setPendingSort] = useState<SortOption>('Newest Bids');

  const sortedBids = useMemo(() => {
    const copy = [...BIDS];
    if (selectedSort === 'Lowest Bid') {
      return copy.sort((a, b) => a.priceNum - b.priceNum);
    }
    if (selectedSort === 'Highest Rated') {
      return copy.sort((a, b) => b.ratingNum - a.ratingNum);
    }
    if (selectedSort === 'Fastest Installation') {
      return copy.sort((a, b) => a.days - b.days);
    }
    return copy;
  }, [selectedSort]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={16} color="#141414" strokeWidth={2.6} />
        </Pressable>

        <View style={styles.navTitleCol}>
          <Text style={styles.navTitle}>Bids Received • 4</Text>
          <Text style={styles.navSubtitle}>Chandigarh</Text>
        </View>

        <Pressable hitSlop={8} style={styles.moreBtn}>
          <MoreHorizontal size={20} color="#3E3E3E" />
        </Pressable>
      </View>

      {/* Filter / Sort Bar */}
      <View style={styles.subBar}>
        <View style={styles.verifiedPill}>
          <CheckCircle2 size={13} color={GREEN} strokeWidth={2.2} />
          <Text style={styles.verifiedText}>All bids ZBE-verified</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sort bids"
          onPress={() => {
            setPendingSort(selectedSort);
            setSortVisible(true);
          }}
          style={({ pressed }) => [styles.sortPill, pressed && styles.pressed]}
        >
          <Text style={styles.sortText}>Sort: {selectedSort}</Text>
          <ArrowDown size={12} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {sortedBids.map((bid) => (
          <View key={bid.id} style={styles.bidCard}>
            <View style={styles.cardTopRow}>
              <View style={styles.vendorAvatar}>
                <Text style={styles.vendorAvatarText}>{bid.initials}</Text>
              </View>
              <View style={styles.vendorInfoCol}>
                <Text style={styles.vendorName}>{bid.vendor}</Text>
                <View style={styles.ratingRow}>
                  <Star size={12} color="#F7B53A" fill="#F7B53A" />
                  <Text style={styles.ratingText}>
                    {bid.rating} • {bid.city}
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chat with vendor"
                onPress={onChat}
                style={({ pressed }) => [styles.chatBtn, pressed && styles.pressed]}
              >
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M10 8H19C20.1 8 21 8.9 21 10V16C21 17.1 20.1 18 19 18H17L14.5 20.5V18H10C8.9 18 8 17.1 8 16V10C8 8.9 8.9 8 10 8Z"
                    fill="#FFFFFF"
                  />
                  <Path
                    d="M5 4H14C15.1 4 16 4.9 16 6V12C16 13.1 15.1 14 14 14H8L5.5 16.5V14H5C3.9 14 3 13.1 3 12V6C3 4.9 3.9 4 5 4Z"
                    fill="#FFFFFF"
                  />
                  <Rect x="5.5" y="7.2" width="7" height="1.3" rx="0.65" fill={GREEN} />
                  <Rect x="5.5" y="9.8" width="5" height="1.3" rx="0.65" fill={GREEN} />
                </Svg>
              </Pressable>
            </View>

            <Text style={styles.bidAmount}>{bid.amount}</Text>

            <View style={styles.chipsRow}>
              <View style={styles.specChip}>
                <Text style={styles.specChipText}>Solar Panels x10 ~₹12,000</Text>
              </View>
              <View style={styles.specChip}>
                <Text style={styles.specChipText}>Inverter x06 ~₹8,000</Text>
              </View>
              <View style={styles.specChip}>
                <Text style={styles.specChipText}>Windmill x04 ~₹13,000</Text>
              </View>
              <View style={styles.moreChip}>
                <Text style={styles.moreChipText}>+2 More</Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.actionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View Details"
                onPress={onViewDetails}
                style={({ pressed }) => [
                  styles.viewDetailsBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.viewDetailsText}>View Details</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Finalize Vendor"
                onPress={onFinalizeVendor}
                style={({ pressed }) => [
                  styles.finalizeBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.finalizeText}>Finalize Vendor</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Sort By Bottom Sheet */}
      <Modal
        visible={sortVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSortVisible(false)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setSortVisible(false)}
        >
          <Pressable
            style={[
              styles.sortSheet,
              { paddingBottom: Math.max(insets.bottom + 16, 24) },
            ]}
            onPress={() => {}}
          >
            <Text style={styles.sortSheetTitle}>Sort By</Text>

            <View style={styles.sortOptionsList}>
              {SORT_OPTIONS.map((opt) => {
                const selected = pendingSort === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => setPendingSort(opt)}
                    style={styles.sortOptionRow}
                  >
                    <Text style={styles.sortOptionText}>{opt}</Text>
                    <View
                      style={[
                        styles.radioOuter,
                        selected && styles.radioOuterSelected,
                      ]}
                    >
                      {selected && <View style={styles.radioInner} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Continue"
              onPress={() => {
                setSelectedSort(pendingSort);
                setSortVisible(false);
              }}
              style={({ pressed }) => [
                styles.sortContinueBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.sortContinueText}>Continue</Text>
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
  pressed: {
    opacity: 0.8,
  },
  navBar: {
    width: 390,
    maxWidth: '100%',
    minHeight: 50,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitleCol: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  navTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#141414',
  },
  navSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  moreBtn: {
    padding: 4,
  },
  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E5F2EC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  verifiedText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: GREEN,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  sortText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 11,
    color: '#3E3E3E',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 14,
  },
  bidCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 12,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vendorAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorAvatarText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    color: GREEN,
  },
  vendorInfoCol: {
    flex: 1,
    gap: 2,
  },
  vendorName: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  chatBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    color: '#141414',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specChip: {
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  specChipText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: '#3E3E3E',
  },
  moreChip: {
    backgroundColor: '#E5F2EC',
    borderWidth: 1,
    borderColor: GREEN,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  moreChipText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: GREEN,
  },
  cardDivider: {
    width: 302,
    maxWidth: '100%',
    height: 0,
    borderBottomWidth: 0.6,
    borderBottomColor: BORDER_COLOR,
    alignSelf: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  viewDetailsBtn: {
    width: 112,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: GREEN,
  },
  finalizeBtn: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalizeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#FFFFFF',
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sortSheet: {
    width: 390,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 22,
    gap: 16,
  },
  sortSheetTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#141414',
  },
  sortOptionsList: {
    gap: 4,
  },
  sortOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  sortOptionText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 16,
    color: '#787A76',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: GREEN,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: GREEN,
  },
  sortContinueBtn: {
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
  sortContinueText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

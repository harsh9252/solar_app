import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  GitCompare,
  Lock,
  MoreHorizontal,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type {
  CustomerBidItem,
  CustomerBidSort,
  VendorBidWarranty,
  VendorOpportunityFile,
} from '../../../../api/bids';
import { useRequirementBids } from '../../../../hooks/useRequirementBids';
import ConfirmModal from '../../../components/common/ConfirmModal';
import StatusBanner from '../../../components/common/StatusBanner';
import {
  BidDetailModal,
  CompareBidsModal,
  RequestInfoModal,
} from './CustomerBidModals';
import SortingScreen, { SORT_OPTIONS, toApiBidSort } from './sortingScreen';
import ProjectMoreSheet from './ProjectMoreSheet';

const GREEN = '#007E3E';
const DARK_TEXT = '#3E3E3E';
const MUTED = '#787A76';

function ProposalDocumentIcon() {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 4.5H17C17.8 4.5 18.5 5.2 18.5 6V19C18.5 19.8 17.8 20.5 17 20.5H8C7.2 20.5 6.5 19.8 6.5 19V6C6.5 5.2 7.2 4.5 8 4.5Z"
        fill="#FFFFFF"
        stroke={GREEN}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 3H15C15.8 3 16.5 3.7 16.5 4.5V17.5C16.5 18.3 15.8 19 15 19H6C5.2 19 4.5 18.3 4.5 17.5V7L8.5 3Z"
        fill="#FFFFFF"
        stroke={GREEN}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M4.5 7H8.5V3"
        fill="#FFFFFF"
        stroke={GREEN}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line x1="7.5" y1="10" x2="13.5" y2="10" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1="7.5" y1="13" x2="13.5" y2="13" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1="7.5" y1="16" x2="11" y2="16" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

const MANROPE_REGULAR_FONT = Platform.select({
  android: 'Manrope-Regular',
  ios: 'Manrope',
  default: 'Manrope',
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

const MANROPE_SEMIBOLD_FONT = Platform.select({
  android: 'Manrope-SemiBold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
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

export type BidItem = {
  id: string;
  requirementId?: string;
  vendorId?: string;
  monogram: string;
  vendorName: string;
  rating: number;
  reviewsCount: number;
  experienceYears: number;
  completedProjects?: number | null;
  price: string;
  totalPrice?: number | string | null;
  subsidyEstimate: string;
  panel: string;
  inverter: string;
  cable: string;
  battery?: string | null;
  warranty: string;
  warrantyDetail?: VendorBidWarranty | string | null;
  installTime: string;
  emiAvailable: boolean;
  paymentTerms?: string | null;
  specs?: string | null;
  shortlisted?: boolean;
  masked?: boolean;
  rank?: number | null;
  documents?: VendorOpportunityFile[];
  items?: Array<Record<string, unknown> | string>;
};

export function toUiBidItem(bid: CustomerBidItem): BidItem {
  return {
    id: bid.id,
    requirementId: bid.requirementId,
    vendorId: bid.vendorId,
    monogram: bid.monogram,
    vendorName: bid.vendorName,
    rating: bid.rating ?? 0,
    reviewsCount: bid.reviewsCount ?? 0,
    experienceYears: bid.experienceYears ?? 0,
    completedProjects: bid.completedProjects,
    price: bid.formattedPrice ?? '',
    totalPrice: bid.totalPrice,
    subsidyEstimate: bid.formattedSubsidy ?? '',
    panel: bid.panelBrand ?? '',
    inverter: bid.inverterBrand ?? '',
    cable: bid.cableBrand ?? '',
    battery: bid.batteryBrand ?? null,
    warranty: bid.warrantyLabel ?? '',
    warrantyDetail: bid.warranty,
    installTime: bid.installTimeLabel ?? '',
    emiAvailable: bid.financingAssist ?? false,
    paymentTerms: bid.paymentTerms,
    specs: bid.specs,
    shortlisted: bid.shortlisted,
    masked: bid.masked,
    rank: bid.rank,
    documents: bid.documents,
    items: bid.items,
  };
}

type UnlockBidsScreenProps = {
  requirementId?: string;
  projectSubtitle?: string;
  initialSort?: CustomerBidSort;
  onBack?: () => void;
  onFinalize?: (bid: BidItem) => void;
  onAskQuestion?: (bid: BidItem) => void;
  onSelectVendor?: (bid: BidItem) => void;
  onViewProjectDetails?: () => void;
  onCancelProject?: () => void;
  onNeedHelp?: () => void;
  bids?: BidItem[];
  bidCount?: number;
};

export default function UnlockBidsScreen({
  requirementId,
  projectSubtitle,
  initialSort = 'price',
  onBack,
  onFinalize,
  onAskQuestion,
  onSelectVendor,
  onViewProjectDetails,
  onCancelProject,
  onNeedHelp,
  bids: propBids,
  bidCount,
}: UnlockBidsScreenProps) {
  const insets = useSafeAreaInsets();
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [detailBid, setDetailBid] = useState<CustomerBidItem | null>(null);

  const live = useRequirementBids({ requirementId, initialSort });

  const resolvedSubtitle =
    projectSubtitle || live.requirementTitle || 'Solar Requirement';
  const currentSortLabel =
    SORT_OPTIONS.find(o => o.id === live.sortBy)?.label || 'Lowest Bid';

  const displayCount =
    bidCount ?? (requirementId ? live.totalCount : (propBids?.length ?? 0));

  const usingApi = Boolean(requirementId);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color={DARK_TEXT} strokeWidth={2} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>
            Bids Received • {displayCount}
          </Text>
          <Text style={styles.headerSubtitle}>{resolvedSubtitle}</Text>
        </View>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => setIsMenuOpen(true)}
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color={DARK_TEXT} strokeWidth={2} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        refreshControl={
          usingApi ? (
            <RefreshControl
              refreshing={live.refreshing}
              onRefresh={() => {
                void live.refresh();
              }}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Verification + Sort */}
        <View style={styles.topRow}>
          <View style={styles.verifiedPill}>
            <CheckCircle2 size={14} color={GREEN} strokeWidth={2.2} />
            <Text style={styles.verifiedText}>All bids ZBE-verified</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sort bids"
            onPress={() => setIsSortOpen(true)}
            style={({ pressed }) => [styles.sortButton, pressed && styles.pressed]}
          >
            <Text style={styles.sortText}>Sort: {currentSortLabel}</Text>
            <ChevronDown size={12} color={DARK_TEXT} strokeWidth={2} />
          </Pressable>
        </View>

        {usingApi && live.deadlineInfo.hasDeadline ? (
          <View style={styles.deadlinePill}>
            <Clock size={13} color={MUTED} strokeWidth={2} />
            <Text style={styles.deadlineText}>
              {live.requirementStatus === 'bidding_closed' ||
              live.deadlineInfo.isExpired
                ? live.canFinalize
                  ? 'Bidding closed • You can still finalize a bid'
                  : 'Bidding closed'
                : `Bidding closes in ${live.deadlineInfo.label}`}
            </Text>
          </View>
        ) : null}

        {live.actionError ? (
          <StatusBanner
            message={live.actionError}
            variant="error"
            onDismiss={live.clearMessages}
          />
        ) : null}

        {live.actionSuccess ? (
          <StatusBanner
            message={live.actionSuccess}
            variant="success"
            onDismiss={live.clearMessages}
          />
        ) : null}

        {usingApi && live.compareIds.length > 0 ? (
          <View style={styles.compareBar}>
            <Text style={styles.compareBarText}>
              {live.compareIds.length}/3 selected for comparison
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Compare selected bids"
              onPress={live.openCompareModal}
              style={styles.compareBarBtn}
            >
              <GitCompare size={14} color="#FFFFFF" strokeWidth={2.2} />
              <Text style={styles.compareBarBtnText}>Compare</Text>
            </Pressable>
          </View>
        ) : null}

        {usingApi && live.loading && live.bids.length === 0 ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color={GREEN} />
          </View>
        ) : usingApi && live.error && live.bids.length === 0 ? (
          <StatusBanner
            message={live.error}
            variant="error"
            onRetry={live.refetch}
          />
        ) : usingApi && live.bids.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.emptyText}>No verified bids received yet.</Text>
          </View>
        ) : usingApi ? (
          live.bids.map(bid => {
            if (bid.masked) {
              return (
                <View key={bid.id} style={styles.maskedRowCard}>
                  <View style={styles.lockIconCircle}>
                    <Lock size={16} color="#F7B53A" strokeWidth={2} />
                  </View>
                  <View style={styles.maskedMeta}>
                    <Text style={styles.maskedVendorName}>
                      {bid.rank ? `#${bid.rank} · ` : ''}
                      {bid.vendorName}
                    </Text>
                    <Text style={styles.maskedHint}>
                      Locked bid • Unlock to view price &amp; specifications
                    </Text>
                  </View>
                </View>
              );
            }

            const uiBid = toUiBidItem(bid);
            const isCompared = live.compareIds.includes(bid.id);
            const isShortlistBusy = live.shortlistingId === bid.id;

            return (
              <View key={bid.id} style={styles.bidCard}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onSelectVendor?.(uiBid)}
                  style={({ pressed }) => [pressed && styles.cardPressed]}
                >
                  <View style={styles.vendorRow}>
                    <View style={styles.monogram}>
                      <Text style={styles.monogramText}>{bid.monogram}</Text>
                    </View>

                    <View style={styles.vendorInfo}>
                      <Text style={styles.vendorName}>{bid.vendorName}</Text>
                      <View style={styles.ratingRow}>
                        <Star
                          size={14}
                          color="#F7B53A"
                          strokeWidth={1.5}
                          fill="#F7B53A"
                        />
                        <Text style={styles.ratingText}>
                          <Text style={styles.ratingScore}>
                            {bid.rating ?? '—'}
                            {bid.reviewsCount !== null
                              ? ` (${bid.reviewsCount})`
                              : ''}
                          </Text>
                          {bid.experienceYears !== null
                            ? ` • ${bid.experienceYears} yrs exp`
                            : ''}
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      accessibilityLabel={
                        bid.shortlisted ? 'Remove shortlist' : 'Shortlist bid'
                      }
                      accessibilityRole="button"
                      disabled={isShortlistBusy}
                      onPress={() => live.toggleShortlist(bid)}
                      style={styles.iconActionBtn}
                    >
                      {isShortlistBusy ? (
                        <ActivityIndicator size="small" color={GREEN} />
                      ) : (
                        <Bookmark
                          size={16}
                          color={bid.shortlisted ? GREEN : MUTED}
                          fill={bid.shortlisted ? GREEN : 'none'}
                          strokeWidth={2}
                        />
                      )}
                    </Pressable>

                    <Pressable
                      accessibilityLabel="View bid details"
                      accessibilityRole="button"
                      onPress={() => setDetailBid(bid)}
                      style={({ pressed }) => [
                        styles.chatButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <ProposalDocumentIcon />
                    </Pressable>
                  </View>

                  <View style={styles.priceRow}>
                    <Text style={styles.price}>
                      {bid.formattedPrice || '—'}
                    </Text>
                    {bid.formattedSubsidy ? (
                      <Text style={styles.subsidy}>{bid.formattedSubsidy}</Text>
                    ) : null}
                  </View>

                  <View style={styles.chipsRow}>
                    {bid.panelBrand ? (
                      <View style={styles.chip}>
                        <Text style={styles.chipLabel}>Panel:</Text>
                        <Text style={styles.chipValue}>{bid.panelBrand}</Text>
                      </View>
                    ) : null}
                    {bid.inverterBrand ? (
                      <View style={styles.chip}>
                        <Text style={styles.chipLabel}>Inverter:</Text>
                        <Text style={styles.chipValue}>
                          {bid.inverterBrand}
                        </Text>
                      </View>
                    ) : null}
                    {bid.cableBrand ? (
                      <View style={styles.chip}>
                        <Text style={styles.chipLabel}>Cable:</Text>
                        <Text style={styles.chipValue}>{bid.cableBrand}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.featuresRow}>
                    <View style={styles.feature}>
                      <ShieldCheck size={17} color={GREEN} strokeWidth={2} />
                      <Text style={styles.featureText}>
                        {bid.warrantyLabel || '—'}
                      </Text>
                    </View>
                    <View style={styles.feature}>
                      <Clock size={17} color={GREEN} strokeWidth={2} />
                      <Text style={styles.featureText}>
                        {bid.installTimeLabel || '—'}
                      </Text>
                    </View>
                    <View style={styles.feature}>
                      <CreditCard size={17} color={GREEN} strokeWidth={2} />
                      <Text style={styles.featureText}>
                        {bid.financingAssist === null
                          ? '—'
                          : bid.financingAssist
                            ? 'EMI available'
                            : 'EMI N/A'}
                      </Text>
                    </View>
                  </View>
                </Pressable>

                <View style={styles.utilityRow}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isCompared }}
                    accessibilityLabel={`Compare ${bid.vendorName}`}
                    onPress={() => live.toggleCompare(bid)}
                    style={[
                      styles.utilityChip,
                      isCompared && styles.utilityChipActive,
                    ]}
                  >
                    <GitCompare
                      size={12}
                      color={isCompared ? GREEN : MUTED}
                      strokeWidth={2}
                    />
                    <Text
                      style={[
                        styles.utilityChipText,
                        isCompared && styles.utilityChipTextActive,
                      ]}
                    >
                      {isCompared ? 'Compared' : 'Compare'}
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Reject ${bid.vendorName}`}
                    onPress={() => live.openRejectConfirm(bid)}
                    style={styles.utilityChipDanger}
                  >
                    <XCircle size={12} color="#B91C1C" strokeWidth={2} />
                    <Text style={styles.utilityChipDangerText}>Reject</Text>
                  </Pressable>
                </View>

                <View style={styles.actionsRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Finalize Vendor"
                    accessibilityState={{ disabled: !live.canFinalize }}
                    disabled={!live.canFinalize}
                    onPress={() => onFinalize?.(uiBid)}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      !live.canFinalize && styles.buttonDisabled,
                      pressed && live.canFinalize && styles.pressed,
                    ]}
                  >
                    <Text style={styles.primaryText}>Finalize Vendor</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Ask a question"
                    onPress={() => live.openRequestInfo(bid)}
                    style={({ pressed }) => [
                      styles.outlineButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.outlineText}>Ask a question</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        ) : (
          (propBids ?? []).map(bid => (
            <View key={bid.id} style={styles.bidCard}>
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelectVendor?.(bid)}
                style={({ pressed }) => [pressed && styles.cardPressed]}
              >
                <View style={styles.vendorRow}>
                  <View style={styles.monogram}>
                    <Text style={styles.monogramText}>{bid.monogram}</Text>
                  </View>

                  <View style={styles.vendorInfo}>
                    <Text style={styles.vendorName}>{bid.vendorName}</Text>
                    <View style={styles.ratingRow}>
                      <Star
                        size={14}
                        color="#F7B53A"
                        strokeWidth={1.5}
                        fill="#F7B53A"
                      />
                      <Text style={styles.ratingText}>
                        <Text style={styles.ratingScore}>
                          {bid.rating} ({bid.reviewsCount})
                        </Text>{' '}
                        • {bid.experienceYears} yrs exp
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    accessibilityLabel="View bid details"
                    accessibilityRole="button"
                    onPress={() => onSelectVendor?.(bid)}
                    style={({ pressed }) => [
                      styles.chatButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <ProposalDocumentIcon />
                  </Pressable>
                </View>

                <View style={styles.priceRow}>
                  <Text style={styles.price}>{bid.price}</Text>
                  <Text style={styles.subsidy}>{bid.subsidyEstimate}</Text>
                </View>

                <View style={styles.chipsRow}>
                  <View style={styles.chip}>
                    <Text style={styles.chipLabel}>Panel:</Text>
                    <Text style={styles.chipValue}>{bid.panel}</Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipLabel}>Inverter:</Text>
                    <Text style={styles.chipValue}>{bid.inverter}</Text>
                  </View>
                  <View style={styles.chip}>
                    <Text style={styles.chipLabel}>Cable:</Text>
                    <Text style={styles.chipValue}>{bid.cable}</Text>
                  </View>
                </View>

                <View style={styles.featuresRow}>
                  <View style={styles.feature}>
                    <ShieldCheck size={17} color={GREEN} strokeWidth={2} />
                    <Text style={styles.featureText}>{bid.warranty}</Text>
                  </View>
                  <View style={styles.feature}>
                    <Clock size={17} color={GREEN} strokeWidth={2} />
                    <Text style={styles.featureText}>{bid.installTime}</Text>
                  </View>
                  <View style={styles.feature}>
                    <CreditCard size={17} color={GREEN} strokeWidth={2} />
                    <Text style={styles.featureText}>
                      {bid.emiAvailable ? 'EMI available' : 'EMI N/A'}
                    </Text>
                  </View>
                </View>
              </Pressable>

              <View style={styles.actionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Finalize Vendor"
                  onPress={() => onFinalize?.(bid)}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryText}>Finalize Vendor</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ask a question"
                  onPress={() => onAskQuestion?.(bid)}
                  style={({ pressed }) => [
                    styles.outlineButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.outlineText}>Ask a question</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Sort By Bottom Sheet */}
      <SortingScreen
        visible={isSortOpen}
        selectedOption={live.sortBy}
        onClose={() => setIsSortOpen(false)}
        onContinue={opt => {
          const mapped = toApiBidSort(opt);
          if (mapped) {
            live.setSortBy(mapped);
          }
        }}
      />

      {/* 3-Dot Options Bottom Sheet */}
      <ProjectMoreSheet
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onViewProjectDetails={onViewProjectDetails}
        onCancelProject={onCancelProject}
        onNeedHelp={onNeedHelp}
        showHomeIndicator={false}
      />

      {/* Reject Confirm Modal */}
      <ConfirmModal
        visible={Boolean(live.rejectTarget)}
        title="Reject Bid"
        message={`Reject the bid from ${live.rejectTarget?.vendorName || 'this vendor'}? It will be removed from your live bids list.`}
        confirmLabel="Reject Bid"
        destructive
        loading={live.rejecting}
        onConfirm={live.confirmReject}
        onCancel={live.closeRejectConfirm}
      />

      {/* Request Info Modal */}
      <RequestInfoModal
        visible={Boolean(live.infoTarget)}
        bid={live.infoTarget}
        sending={live.sendingInfo}
        onClose={live.closeRequestInfo}
        onSubmit={live.submitRequestInfo}
      />

      {/* Bid Detail & Documents Modal */}
      <BidDetailModal
        visible={Boolean(detailBid)}
        bid={detailBid}
        canFinalize={live.canFinalize}
        onClose={() => setDetailBid(null)}
        onViewVendorProfile={b => onSelectVendor?.(toUiBidItem(b))}
        onFinalize={b => onFinalize?.(toUiBidItem(b))}
      />

      {/* Side-by-Side Compare Modal */}
      <CompareBidsModal
        visible={live.compareModalOpen}
        bids={live.compareBids}
        canFinalize={live.canFinalize}
        onClose={live.closeCompareModal}
        onFinalize={b => onFinalize?.(toUiBidItem(b))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFAFA' },
  pressed: { opacity: 0.88 },
  cardPressed: { opacity: 0.96 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, gap: 4 },
  headerTitle: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    color: MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  moreButton: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 16, gap: 14 },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 157,
    height: 28,
    backgroundColor: '#007E3E1A',
    borderRadius: 100,
    paddingTop: 6,
    paddingRight: 10,
    paddingBottom: 6,
    paddingLeft: 10,
    opacity: 1,
  },
  verifiedText: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 138,
    height: 28,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingTop: 6,
    paddingRight: 10,
    paddingBottom: 6,
    paddingLeft: 10,
    opacity: 1,
  },
  sortText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  bidCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    paddingHorizontal: 20,
    paddingVertical: 18,
    opacity: 1,
  },
  vendorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  monogram: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#007E3E1A',
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    color: GREEN,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  vendorInfo: { flex: 1, gap: 3 },
  vendorName: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0,
    textDecorationLine: 'underline',
    includeFontPadding: false,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  ratingScore: {
    color: DARK_TEXT,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  ratingText: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chatButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  price: {
    color: DARK_TEXT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 32,
    lineHeight: 32,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subsidy: {
    color: GREEN,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    height: 23,
    backgroundColor: '#3E3E3E0F',
    borderRadius: 6,
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    opacity: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chipLabel: {
    color: DARK_TEXT,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chipValue: {
    color: '#000000',
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  featuresRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 4,
  },
  feature: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  featureText: {
    color: DARK_TEXT,
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },

  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    height: 38,
    borderRadius: 100,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 13,
    includeFontPadding: false,
  },
  outlineButton: {
    flex: 1,
    height: 38,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    color: GREEN,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 13,
    includeFontPadding: false,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  stateBox: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: MUTED,
    textAlign: 'center',
  },
  deadlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  deadlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: DARK_TEXT,
  },
  compareBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  compareBarText: {
    fontSize: 13,
    fontWeight: '600',
    color: GREEN,
  },
  compareBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GREEN,
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  compareBarBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  maskedRowCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 16,
  },
  lockIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5BF5A24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskedMeta: {
    flex: 1,
    gap: 3,
  },
  maskedVendorName: {
    fontSize: 15,
    fontWeight: '700',
    color: DARK_TEXT,
  },
  maskedHint: {
    fontSize: 12,
    color: MUTED,
  },
  iconActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  utilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  utilityChipActive: {
    borderColor: GREEN,
    backgroundColor: '#ECFDF5',
  },
  utilityChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: MUTED,
  },
  utilityChipTextActive: {
    color: GREEN,
  },
  utilityChipDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  utilityChipDangerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B91C1C',
  },
});

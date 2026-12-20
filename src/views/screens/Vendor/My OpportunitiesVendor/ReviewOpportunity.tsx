import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreHorizontal,
  Bookmark,
  MapPin,
  Zap,
  Home,
  FileText,
  LayoutGrid,
  Shield,
  ChevronRight,
  Clock,
  ShieldCheck,
  Trophy,
  SquarePen,
  Trash2,
  HelpCircle,
  CalendarClock,
} from 'lucide-react-native';
import {
  getBidErrorMessage,
  getBidStatusChip,
  getDeadlineInfo,
  getOpportunityDetail,
  replyToInfoRequest,
  saveOpportunity,
  unsaveOpportunity,
  withdrawBid,
  type VendorBid,
  type VendorInfoRequest,
  type VendorOpportunityDetail,
} from '../../../../api/bids';
import { SOLUTION_TYPE_LABELS } from '../../../../api/requirements';
import { useVendorStatus } from '../../../../hooks/useVendorStatus';
import AuthImage from '../../../components/common/AuthImage';
import StatusBanner from '../../../components/common/StatusBanner';
import { formatINR } from '../../../../utils/format';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const BORDER_COLOR = '#E5E5E5';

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

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});
const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});
const TEXT_DARK = '#3E3E3E';
const TEXT_MUTED = '#787A76';

export type ReviewOpportunityProps = {
  opportunity?: {
    id?: string;
    requirementId?: string;
    bidId?: string | null;
    code?: string | null;
    projectCode?: string | null;
    title?: string;
    subtitle?: string;
    type?: 'new_request' | 'pending' | 'won' | 'lost';
    pendingStatus?: 'approval_pending' | 'approved';
    bidStatus?: string;
    rejectionReason?: string | null;
    category?: 'new_jobs' | 'amc';
    location?: string;
    locationRegion?: string;
    city?: string;
    state?: string;
    capacityKw?: number | null;
    solutionTypes?: string[];
    systemCapacity?: string;
    systemDescription?: string;
    postedBy?: string;
    memberSince?: string;
    additionalNotes?: string;
    yourBid?: string;
    monthlyPayment?: string;
    fullPayment?: string;
    totalVisits?: string | number;
    coverage?: string;
    saved?: boolean;
    biddingDeadline?: string | null;
    existingBid?: VendorBid | null;
  };
  onBack?: () => void;
  onAskQuestion?: () => void;
  onSubmitBid?: (opportunity?: any) => void;
  onOptionsPress?: () => void;
  onReportProject?: () => void;
  onEditBid?: (opportunity?: any) => void;
  onDeleteBid?: () => void;
  onViewProject?: (projectCode: string, opportunity?: any) => void;
  onNeedHelp?: () => void;
};

export default function ReviewOpportunityScreen({
  opportunity,
  onBack,
  onAskQuestion,
  onSubmitBid,
  onOptionsPress,
  onReportProject,
  onEditBid,
  onDeleteBid,
  onViewProject,
  onNeedHelp,
}: ReviewOpportunityProps) {
  const insets = useSafeAreaInsets();
  const vendorStatus = useVendorStatus();
  const requirementId = opportunity?.requirementId || opportunity?.id || '';

  const [detail, setDetail] = useState<VendorOpportunityDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saved, setSaved] = useState<boolean>(Boolean(opportunity?.saved));
  const [savingToggle, setSavingToggle] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [infoRequests, setInfoRequests] = useState<VendorInfoRequest[]>(
    () => opportunity?.existingBid?.infoRequests ?? [],
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!requirementId || !vendorStatus.canAccessOpportunities) return;
    setLoadingDetail(true);
    setDetailError(null);
    try {
      const res = await getOpportunityDetail(requirementId);
      setDetail(res);
      setSaved(res.saved);
      if (res.infoRequests.length > 0) {
        setInfoRequests(res.infoRequests);
      } else if (res.myBid?.infoRequests?.length) {
        setInfoRequests(res.myBid.infoRequests);
      }
    } catch (err) {
      setDetailError(getBidErrorMessage(err));
    } finally {
      setLoadingDetail(false);
    }
  }, [requirementId, vendorStatus.canAccessOpportunities]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const existingBid = detail?.myBid ?? opportunity?.existingBid ?? null;
  const activeBidId = existingBid?.id || opportunity?.bidId || detail?.existingBidId || null;
  const hasExistingBid = Boolean(activeBidId);

  const effectiveDeadline =
    detail?.biddingDeadline ??
    existingBid?.biddingDeadline ??
    opportunity?.biddingDeadline ??
    null;
  const deadlineInfo = getDeadlineInfo(effectiveDeadline, nowMs);
  const bidDisabled =
    (!vendorStatus.loading && !vendorStatus.canBid) || deadlineInfo.isExpired;

  const effectiveBidStatus =
    existingBid?.status ??
    (opportunity?.bidStatus as VendorBid['status'] | undefined) ??
    (opportunity?.type === 'won'
      ? 'won'
      : opportunity?.type === 'lost'
        ? 'lost'
        : opportunity?.pendingStatus === 'approved'
          ? 'live'
          : hasExistingBid
            ? 'pending_verification'
            : undefined);

  const statusChip = effectiveBidStatus
    ? getBidStatusChip(effectiveBidStatus)
    : null;
  const rejectionReason =
    existingBid?.rejectionReason ?? opportunity?.rejectionReason ?? null;

  const isLost = effectiveBidStatus === 'lost' || opportunity?.type === 'lost';
  const isWon = effectiveBidStatus === 'won' || opportunity?.type === 'won';
  const isWithdrawn = effectiveBidStatus === 'withdrawn';
  const isPendingView =
    hasExistingBid ||
    (opportunity?.type !== undefined && opportunity?.type !== 'new_request');

  const isAMC =
    detail?.category === 'amc' ||
    existingBid?.category === 'amc' ||
    opportunity?.category === 'amc' ||
    (opportunity?.subtitle?.includes('12 Months') ?? false);

  const city = detail?.city || opportunity?.city || '';
  const state = detail?.state || opportunity?.state || '';
  const location =
    city && state
      ? `${city}, ${state}`
      : opportunity?.location || city || state || 'Location available on detail';
  const locationRegion =
    detail?.area || detail?.pincode
      ? [detail.area, detail.pincode].filter(Boolean).join(' • ')
      : opportunity?.locationRegion || 'Service Region';

  const capacityKw = detail?.capacityKw ?? opportunity?.capacityKw ?? null;
  const systemCapacity =
    capacityKw && capacityKw > 0
      ? `${capacityKw} kWp System Capacity`
      : opportunity?.systemCapacity || 'Capacity to be assessed';
  const systemDescription = detail?.propertyType
    ? `${detail.propertyType.charAt(0).toUpperCase() + detail.propertyType.slice(1)} setup`
    : opportunity?.systemDescription || 'Solar installation';

  const solutionLabels = (
    detail?.solutionTypes ??
    opportunity?.solutionTypes ??
    []
  )
    .map(st => SOLUTION_TYPE_LABELS[st] || st)
    .join(', ');

  // Never render customer phone or email
  const postedBy = detail?.postedByLabel || opportunity?.postedBy || 'Verified Customer';
  const memberSince = detail?.memberSince || opportunity?.memberSince || '';
  const additionalNotes =
    detail?.notes ||
    opportunity?.additionalNotes ||
    'No additional notes provided.';

  const subtitle =
    detail?.subtitle ||
    opportunity?.subtitle ||
    [solutionLabels || 'Solar', city].filter(Boolean).join(' • ');

  const projectFiles = detail?.files ?? [];
  const projectCode =
    existingBid?.projectCode || detail?.projectCode || opportunity?.projectCode || null;

  const amcMonthlyPayment =
    existingBid?.monthlyPayment ||
    opportunity?.monthlyPayment ||
    (opportunity?.yourBid && !opportunity.yourBid.includes('mo')
      ? `${opportunity.yourBid}/mo`
      : opportunity?.yourBid || '—');
  const amcFullPayment = existingBid?.fullPayment || opportunity?.fullPayment || '—';
  const amcTotalVisits = existingBid?.totalVisits ?? opportunity?.totalVisits ?? '—';
  const amcCoverage = existingBid?.coverage || opportunity?.coverage || '—';

  const bidPriceDisplay = existingBid?.totalPrice
    ? formatINR(existingBid.totalPrice)
    : opportunity?.yourBid || '—';
  const subsidyDisplay = existingBid?.subsidyEstimate
    ? `~${formatINR(existingBid.subsidyEstimate)} subsidy est.`
    : null;

  const handleToggleSave = async () => {
    if (!requirementId || savingToggle) return;
    const next = !saved;
    setSavingToggle(true);
    setActionError(null);
    setSaved(next);
    try {
      if (next) {
        await saveOpportunity(requirementId);
      } else {
        await unsaveOpportunity(requirementId);
      }
    } catch (err) {
      setSaved(!next);
      setActionError(getBidErrorMessage(err));
    } finally {
      setSavingToggle(false);
    }
  };

  const handleWithdrawBid = async () => {
    if (!activeBidId || withdrawing) return;
    setWithdrawing(true);
    setActionError(null);
    try {
      await withdrawBid(activeBidId);
      setDeleteModalOpen(false);
      onDeleteBid?.();
    } catch (err) {
      setDeleteModalOpen(false);
      setActionError(getBidErrorMessage(err));
    } finally {
      setWithdrawing(false);
    }
  };

  const handleReplyInfoRequest = async (reqId: string) => {
    const text = (replyDrafts[reqId] ?? '').trim();
    if (!text || replyingId) return;
    setReplyingId(reqId);
    setActionError(null);
    try {
      const updated = await replyToInfoRequest(reqId, text);
      setInfoRequests(prev =>
        prev.map(ir =>
          ir.id === reqId
            ? { ...ir, reply: updated.reply || text, status: 'replied', repliedAt: updated.repliedAt }
            : ir,
        ),
      );
      setReplyDrafts(prev => ({ ...prev, [reqId]: '' }));
    } catch (err) {
      setActionError(getBidErrorMessage(err));
    } finally {
      setReplyingId(null);
    }
  };

  const mergedForAction = {
    ...opportunity,
    ...(detail ?? {}),
    id: requirementId || opportunity?.id,
    requirementId: requirementId || opportunity?.requirementId,
    bidId: activeBidId,
    existingBid,
    biddingDeadline: effectiveDeadline,
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back arrow, Title + Subtitle, More Options)
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.backBtn}
          hitSlop={8}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {isAMC ? 'Review AMC Opportunity' : 'Review Opportunity'}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        {!isLost || isAMC ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Options"
            onPress={() => {
              if (onOptionsPress) {
                onOptionsPress();
              } else {
                setMenuOpen(true);
              }
            }}
            style={styles.moreBtn}
            hitSlop={8}
          >
            <MoreHorizontal size={22} color={TEXT_DARK} strokeWidth={2.2} />
          </Pressable>
        ) : (
          <View style={styles.moreBtn} />
        )}
      </View>

      {/* ==================================================================
          2. SCROLLABLE REVIEW CARDS CONTENT
         ================================================================== */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: isPendingView ? Math.max(insets.bottom + 24, 36) : Math.max(insets.bottom + 104, 120) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {!vendorStatus.loading && !vendorStatus.canBid && vendorStatus.bannerMessage ? (
          <StatusBanner
            message={vendorStatus.bannerMessage}
            variant={vendorStatus.bannerVariant}
            style={{ marginBottom: 12 }}
          />
        ) : null}

        {detailError ? (
          <StatusBanner
            message={detailError}
            variant="error"
            onRetry={fetchDetail}
            style={{ marginBottom: 12 }}
          />
        ) : null}

        {actionError ? (
          <StatusBanner
            message={actionError}
            variant="error"
            onDismiss={() => setActionError(null)}
            style={{ marginBottom: 12 }}
          />
        ) : null}

        {loadingDetail && !detail ? (
          <View style={{ paddingVertical: 24, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={GREEN} />
          </View>
        ) : null}

        {deadlineInfo.hasDeadline ? (
          <View
            style={[
              styles.deadlineCard,
              deadlineInfo.isExpired && styles.deadlineCardExpired,
            ]}
          >
            <Clock
              size={16}
              color={deadlineInfo.isExpired ? '#B91C1C' : GREEN}
              strokeWidth={2.2}
            />
            <Text
              style={[
                styles.deadlineText,
                deadlineInfo.isExpired && styles.deadlineTextExpired,
              ]}
            >
              {deadlineInfo.isExpired
                ? 'Bidding deadline passed — Submit and Edit are disabled'
                : `Bidding closes in ${deadlineInfo.label}`}
            </Text>
          </View>
        ) : null}

        {isAMC ? (
          /* AMC Review Mode (Pending & New Request) */
          <>
            {isPendingView && (
              <View style={styles.amcBiddingCard}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.sectionLabel}>BIDDING DETAILS</Text>
                  {statusChip ? (
                    <View
                      style={[
                        styles.statusChipPill,
                        { backgroundColor: statusChip.backgroundColor },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusChipPillText,
                          { color: statusChip.color },
                        ]}
                      >
                        {statusChip.label}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {effectiveBidStatus === 'rejected' && rejectionReason ? (
                  <StatusBanner
                    message={`Rejection reason: ${rejectionReason}`}
                    variant="error"
                  />
                ) : null}

                {/* Price & Level Row */}
                <View style={styles.priceRow}>
                  <Text style={styles.amcBidPriceText}>
                    {amcMonthlyPayment}
                  </Text>
                </View>

                {/* AMC Chips Rows */}
                <View style={styles.chipsContainer}>
                  <View style={styles.chipsRow}>
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Full Payment (12 mo): </Text>
                      <Text style={styles.specChipValue}>{amcFullPayment}</Text>
                    </View>
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Total Visit per Year: </Text>
                      <Text style={styles.specChipValue}>{String(amcTotalVisits)}</Text>
                    </View>
                  </View>
                  <View style={styles.chipsRow}>
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Coverage: </Text>
                      <Text style={styles.specChipValue}>{amcCoverage}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* 1. POSTED BY (never customer phone or email) */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>POSTED BY</Text>
              <View style={styles.postedByRow}>
                <View style={styles.posterMonogram}>
                  <Text style={styles.posterMonogramText}>
                    {postedBy.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.posterInfo}>
                  <Text style={styles.posterName}>{postedBy}</Text>
                  {memberSince ? <Text style={styles.posterSub}>{memberSince}</Text> : null}
                </View>
                {!isPendingView && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Save opportunity"
                    onPress={handleToggleSave}
                    style={styles.saveBadgeBtn}
                  >
                    <Bookmark
                      size={16}
                      color="#F7B53A"
                      fill={saved ? '#F7B53A' : 'transparent'}
                      strokeWidth={1.8}
                    />
                  </Pressable>
                )}
              </View>
            </View>

            {/* 2. CONTRACT DURATION */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>CONTRACT DURATION</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <CalendarClock size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>
                    {detail?.contractDurationMonths || 12} Months
                  </Text>
                  <Text style={styles.valueSub}>{locationRegion}</Text>
                </View>
              </View>
            </View>

            {/* 3. DOCUMENTS (Photos only, never bills) */}
            <View style={styles.step3Card}>
              <Text style={styles.sectionLabel}>DOCUMENTS</Text>
              {projectFiles.length > 0 ? (
                <View style={styles.docImagesRow}>
                  {projectFiles.slice(0, 2).map((f) =>
                    f.category === 'photo' && f.url ? (
                      <AuthImage
                        key={f.id}
                        source={{ uri: f.url }}
                        style={styles.docImage}
                      />
                    ) : (
                      <View key={f.id} style={styles.docMoreCard}>
                        <FileText size={20} color={GREEN} strokeWidth={2.2} />
                        <Text style={styles.docMoreText} numberOfLines={1}>
                          {f.name}
                        </Text>
                      </View>
                    ),
                  )}
                  {projectFiles.length > 2 ? (
                    <View style={styles.docMoreCard}>
                      <FileText size={20} color={GREEN} strokeWidth={2.2} />
                      <Text style={styles.docMoreText}>
                        +{projectFiles.length - 2} More
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : (
                <Text style={styles.notesDescription}>No site photos attached.</Text>
              )}
              <View style={styles.itemDivider} />
              <View style={styles.notesRow}>
                <View style={styles.iconBox}>
                  <FileText size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.notesTextCol}>
                  <Text style={styles.notesTitle}>Additional notes</Text>
                  <Text style={styles.notesDescription}>{additionalNotes}</Text>
                </View>
              </View>
            </View>

            {/* 4. MORE INFORMATION TITLE */}
            <Text style={styles.moreInfoSectionTitle}>MORE INFORMATION</Text>

            {/* 5. LOCATION */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>LOCATION</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <MapPin size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{location}</Text>
                  <Text style={styles.valueSub}>{locationRegion}</Text>
                </View>
              </View>
            </View>

            {/* 6. SYSTEM SIZE */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>SYSTEM SIZE</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <Zap size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{systemCapacity}</Text>
                  <Text style={styles.valueSub}>{systemDescription}</Text>
                </View>
              </View>
            </View>

            {/* 7. SPECIFICATIONS */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>SPECIFICATIONS</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <LayoutGrid size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{solutionLabels || 'Solar Panels'}</Text>
                  <Text style={styles.valueSub}>System requirement</Text>
                </View>
              </View>
              <View style={styles.itemDivider} />
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <Home size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{systemDescription}</Text>
                  <Text style={styles.valueSub}>Property category</Text>
                </View>
              </View>
            </View>
          </>
        ) : isPendingView ? (
          <>
            {/* CARD 1: BIDDING DETAILS */}
            <View style={styles.biddingDetailsCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.sectionLabel}>BIDDING DETAILS</Text>
                {statusChip ? (
                  <View
                    style={[
                      styles.statusChipPill,
                      { backgroundColor: statusChip.backgroundColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusChipPillText,
                        { color: statusChip.color },
                      ]}
                    >
                      {statusChip.label}
                    </Text>
                  </View>
                ) : null}
              </View>

              {effectiveBidStatus === 'rejected' && rejectionReason ? (
                <StatusBanner
                  message={`Rejection reason: ${rejectionReason}`}
                  variant="error"
                />
              ) : null}

              {/* Price Row */}
              <View style={styles.priceRow}>
                <Text style={styles.bidPriceText}>{bidPriceDisplay}</Text>
                {projectCode ? (
                  <View style={styles.levelBadge}>
                    <Trophy size={13} color="#F7B53A" />
                    <Text style={styles.levelBadgeText}>{projectCode}</Text>
                  </View>
                ) : null}
              </View>

              {/* Subsidy text */}
              {subsidyDisplay ? (
                <Text style={styles.subsidyText}>{subsidyDisplay}</Text>
              ) : null}

              {/* Hardware Spec Chips */}
              <View style={styles.chipsContainer}>
                <View style={styles.chipsRow}>
                  {existingBid?.panelBrand ? (
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Panel: </Text>
                      <Text style={styles.specChipValue}>{existingBid.panelBrand}</Text>
                    </View>
                  ) : null}
                  {existingBid?.inverterBrand ? (
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Inverter: </Text>
                      <Text style={styles.specChipValue}>{existingBid.inverterBrand}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.chipsRow}>
                  {existingBid?.cableBrand ? (
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Cable: </Text>
                      <Text style={styles.specChipValue}>{existingBid.cableBrand}</Text>
                    </View>
                  ) : null}
                  {existingBid?.batteryBrand ? (
                    <View style={styles.specChip}>
                      <Text style={styles.specChipLabel}>Battery: </Text>
                      <Text style={styles.specChipValue}>{existingBid.batteryBrand}</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              {existingBid?.financingAssist ? (
                <View style={styles.emiBanner}>
                  <View style={styles.emiCircle}>
                    <View style={styles.emiInnerDot} />
                  </View>
                  <Text style={styles.emiBannerText}>EMI / Financing Assistance Available</Text>
                </View>
              ) : null}
            </View>

            {/* CARD 2: MORE BIDDING DETAILS */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>MORE BIDDING DETAILS</Text>
              <View style={styles.twoColBiddingRow}>
                <View style={styles.biddingCol}>
                  <ShieldCheck size={20} color={GREEN} strokeWidth={2.2} />
                  <Text style={styles.biddingColText}>
                    {existingBid?.warrantyYears
                      ? `${existingBid.warrantyYears}yr warranty`
                      : 'Warranty included'}
                  </Text>
                </View>
                <View style={styles.biddingCol}>
                  <Clock size={20} color={GREEN} strokeWidth={2.2} />
                  <Text style={styles.biddingColText}>
                    {existingBid?.installWeeks
                      ? `${existingBid.installWeeks} week install`
                      : existingBid?.installTimelineDays
                        ? `${existingBid.installTimelineDays} days install`
                        : 'Timeline provided'}
                  </Text>
                </View>
              </View>
            </View>

            {/* CARD 3: POSTED BY */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>POSTED BY</Text>
              <View style={styles.postedByRow}>
                <View style={styles.posterMonogram}>
                  <Text style={styles.posterMonogramText}>
                    {postedBy.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.posterInfo}>
                  <Text style={styles.posterName}>{postedBy}</Text>
                  {memberSince ? <Text style={styles.posterSub}>{memberSince}</Text> : null}
                </View>
              </View>
            </View>

            {/* CARD 4: DOCUMENTS */}
            <View style={styles.step3Card}>
              <Text style={styles.sectionLabel}>DOCUMENTS</Text>
              {projectFiles.length > 0 ? (
                <View style={styles.docImagesRow}>
                  {projectFiles.slice(0, 2).map((f) =>
                    f.category === 'photo' && f.url ? (
                      <AuthImage
                        key={f.id}
                        source={{ uri: f.url }}
                        style={styles.docImage}
                      />
                    ) : (
                      <View key={f.id} style={styles.docMoreCard}>
                        <FileText size={20} color={GREEN} strokeWidth={2.2} />
                        <Text style={styles.docMoreText} numberOfLines={1}>
                          {f.name}
                        </Text>
                      </View>
                    ),
                  )}
                  {projectFiles.length > 2 ? (
                    <View style={styles.docMoreCard}>
                      <FileText size={20} color={GREEN} strokeWidth={2.2} />
                      <Text style={styles.docMoreText}>
                        +{projectFiles.length - 2} More
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : (
                <Text style={styles.notesDescription}>No site photos attached.</Text>
              )}
              <View style={styles.itemDivider} />
              <View style={styles.notesRow}>
                <View style={styles.iconBox}>
                  <FileText size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.notesTextCol}>
                  <Text style={styles.notesTitle}>Additional notes</Text>
                  <Text style={styles.notesDescription}>{additionalNotes}</Text>
                </View>
              </View>
            </View>

            {/* SECTION 5: MORE INFORMATION */}
            <Text style={styles.moreInfoSectionTitle}>MORE INFORMATION</Text>

            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>LOCATION</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <MapPin size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{location}</Text>
                  <Text style={styles.valueSub}>{locationRegion}</Text>
                </View>
              </View>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>SYSTEM SIZE</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <Zap size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{systemCapacity}</Text>
                  <Text style={styles.valueSub}>{systemDescription}</Text>
                </View>
              </View>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>SPECIFICATIONS</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <LayoutGrid size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{solutionLabels || 'Solar Panels'}</Text>
                  <Text style={styles.valueSub}>System requirement</Text>
                </View>
              </View>
              <View style={styles.itemDivider} />
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <Home size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{systemDescription}</Text>
                  <Text style={styles.valueSub}>Property category</Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          /* Normal New Opportunity Review Mode */
          <>
            {/* POSTED BY (never customer phone or email) */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>POSTED BY</Text>
              <View style={styles.postedByRow}>
                <View style={styles.posterMonogram}>
                  <Text style={styles.posterMonogramText}>
                    {postedBy.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.posterInfo}>
                  <Text style={styles.posterName}>{postedBy}</Text>
                  {memberSince ? <Text style={styles.posterSub}>{memberSince}</Text> : null}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Save opportunity"
                  onPress={handleToggleSave}
                  style={styles.saveBadgeBtn}
                >
                  <Bookmark
                    size={16}
                    color="#F7B53A"
                    fill={saved ? '#F7B53A' : 'transparent'}
                    strokeWidth={1.8}
                  />
                </Pressable>
              </View>
            </View>

            {/* LOCATION */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>LOCATION</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <MapPin size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{location}</Text>
                  <Text style={styles.valueSub}>{locationRegion}</Text>
                </View>
              </View>
            </View>

            {/* SYSTEM SIZE */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>SYSTEM SIZE</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <Zap size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{systemCapacity}</Text>
                  <Text style={styles.valueSub}>{systemDescription}</Text>
                </View>
              </View>
            </View>

            {/* SPECIFICATIONS */}
            <View style={styles.reviewCard}>
              <Text style={styles.sectionLabel}>SPECIFICATIONS</Text>
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <LayoutGrid size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{solutionLabels || 'Solar Panels'}</Text>
                  <Text style={styles.valueSub}>System requirement</Text>
                </View>
              </View>
              <View style={styles.itemDivider} />
              <View style={styles.valueRow}>
                <View style={styles.iconBox}>
                  <Home size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.valueTextCol}>
                  <Text style={styles.valueTitle}>{systemDescription}</Text>
                  <Text style={styles.valueSub}>Property category</Text>
                </View>
              </View>
            </View>

            {/* DOCUMENTS (never electricity bills) */}
            <View style={styles.step3Card}>
              <Text style={styles.sectionLabel}>DOCUMENTS</Text>
              {projectFiles.length > 0 ? (
                <View style={styles.docImagesRow}>
                  {projectFiles.slice(0, 2).map((f) =>
                    f.category === 'photo' && f.url ? (
                      <AuthImage
                        key={f.id}
                        source={{ uri: f.url }}
                        style={styles.docImage}
                      />
                    ) : (
                      <View key={f.id} style={styles.docMoreCard}>
                        <FileText size={20} color={GREEN} strokeWidth={2.2} />
                        <Text style={styles.docMoreText} numberOfLines={1}>
                          {f.name}
                        </Text>
                      </View>
                    ),
                  )}
                  {projectFiles.length > 2 ? (
                    <View style={styles.docMoreCard}>
                      <FileText size={20} color={GREEN} strokeWidth={2.2} />
                      <Text style={styles.docMoreText}>
                        +{projectFiles.length - 2} More
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : (
                <Text style={styles.notesDescription}>No site photos attached.</Text>
              )}
              <View style={styles.itemDivider} />
              <View style={styles.notesRow}>
                <View style={styles.iconBox}>
                  <FileText size={18} color={GREEN} strokeWidth={2.2} />
                </View>
                <View style={styles.notesTextCol}>
                  <Text style={styles.notesTitle}>Additional notes</Text>
                  <Text style={styles.notesDescription}>{additionalNotes}</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {/* INFO REQUESTS (Customer Questions -> POST /bids/info-requests/:id/reply) */}
        {infoRequests.length > 0 ? (
          <View style={styles.reviewCard}>
            <Text style={styles.sectionLabel}>CUSTOMER INFO REQUESTS</Text>
            {infoRequests.map((ir) => {
              const isSending = replyingId === ir.id;
              return (
                <View key={ir.id} style={styles.infoRequestItem}>
                  <Text style={styles.infoQuestionText}>{ir.question}</Text>
                  {ir.reply ? (
                    <View style={styles.infoReplyBox}>
                      <Text style={styles.infoReplyLabel}>Your Reply:</Text>
                      <Text style={styles.infoReplyText}>{ir.reply}</Text>
                    </View>
                  ) : (
                    <View style={styles.infoReplyForm}>
                      <TextInput
                        value={replyDrafts[ir.id] ?? ''}
                        onChangeText={(txt) =>
                          setReplyDrafts(prev => ({ ...prev, [ir.id]: txt }))
                        }
                        placeholder="Write your reply to customer..."
                        placeholderTextColor={TEXT_MUTED}
                        style={styles.infoReplyInput}
                        multiline
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Send Reply"
                        disabled={isSending || !(replyDrafts[ir.id] ?? '').trim()}
                        onPress={() => handleReplyInfoRequest(ir.id)}
                        style={({ pressed }) => [
                          styles.infoReplyBtn,
                          (isSending || !(replyDrafts[ir.id] ?? '').trim()) && {
                            opacity: 0.5,
                          },
                          pressed && !isSending && styles.btnPressed,
                        ]}
                      >
                        {isSending ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Text style={styles.infoReplyBtnText}>Send Reply</Text>
                        )}
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      {/* ==================================================================
          3. BOTTOM FIXED ACTION BUTTONS ROW
         ================================================================== */}
      {isWon && projectCode ? (
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 8, 16) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View Project"
            onPress={() => onViewProject?.(projectCode, mergedForAction)}
            style={({ pressed }) => [
              styles.amcFullSubmitBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.amcFullSubmitBtnText}>
              View Project ({projectCode})
            </Text>
          </Pressable>
        </View>
      ) : !isPendingView ? (
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 8, 16) },
          ]}
        >
          {isAMC ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={hasExistingBid ? 'Edit Bid' : 'Submit Bid'}
              disabled={bidDisabled}
              onPress={() =>
                hasExistingBid
                  ? onEditBid?.(mergedForAction)
                  : onSubmitBid?.(mergedForAction)
              }
              style={({ pressed }) => [
                styles.amcFullSubmitBtn,
                bidDisabled && { opacity: 0.45 },
                pressed && !bidDisabled && styles.btnPressed,
              ]}
            >
              <Text style={styles.amcFullSubmitBtnText}>
                {hasExistingBid ? 'Edit Bid' : 'Submit Bid'}
              </Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ask a Question"
                onPress={onAskQuestion}
                style={({ pressed }) => [
                  styles.askQuestionBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <Text style={styles.askQuestionBtnText}>Ask a Question</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={hasExistingBid ? 'Edit Bid' : 'Submit Bid'}
                disabled={bidDisabled}
                onPress={() =>
                  hasExistingBid
                    ? onEditBid?.(mergedForAction)
                    : onSubmitBid?.(mergedForAction)
                }
                style={({ pressed }) => [
                  styles.submitBidBtn,
                  bidDisabled && { opacity: 0.45 },
                  pressed && !bidDisabled && styles.btnPressed,
                ]}
              >
                <Text style={styles.submitBidBtnText}>
                  {hasExistingBid ? 'Edit Bid' : 'Submit Bid'}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      ) : hasExistingBid && !isLost && !isWon && !isWithdrawn && !deadlineInfo.isExpired ? (
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 8, 16) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit Bid"
            disabled={bidDisabled}
            onPress={() => onEditBid?.(mergedForAction)}
            style={({ pressed }) => [
              styles.amcFullSubmitBtn,
              bidDisabled && { opacity: 0.45 },
              pressed && !bidDisabled && styles.btnPressed,
            ]}
          >
            <Text style={styles.amcFullSubmitBtnText}>Edit Bid</Text>
          </Pressable>
        </View>
      ) : null}

      {/* ==================================================================
          4. BOTTOM SHEET: 3-DOT OPTIONS
         ================================================================== */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuOpen(false)}
        >
          {isPendingView && !isLost && !isWon && !isWithdrawn ? (
            <View
              style={[
                styles.bottomSheetPending,
                deadlineInfo.isExpired && styles.bottomSheetApproved,
              ]}
            >
              {!deadlineInfo.isExpired && (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Edit Bid"
                    onPress={() => {
                      setMenuOpen(false);
                      onEditBid?.(mergedForAction);
                    }}
                    style={({ pressed }) => [
                      styles.menuOptionRow,
                      pressed && styles.btnPressed,
                    ]}
                  >
                    <View style={styles.menuOptionIconBox}>
                      <SquarePen size={18} color="#3E3E3E" strokeWidth={2} />
                    </View>
                    <Text style={styles.menuOptionText}>Edit Bid</Text>
                    <ChevronRight size={18} color="#3E3E3E" strokeWidth={2.2} />
                  </Pressable>

                  <View style={styles.menuDivider} />
                </>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete Bid"
                onPress={() => {
                  setMenuOpen(false);
                  setDeleteModalOpen(true);
                }}
                style={({ pressed }) => [
                  styles.menuOptionRow,
                  pressed && styles.btnPressed,
                ]}
              >
                <View style={styles.menuOptionIconBox}>
                  <Trash2 size={18} color="#3E3E3E" strokeWidth={2} />
                </View>
                <Text style={styles.menuOptionText}>Withdraw Bid</Text>
                <ChevronRight size={18} color="#3E3E3E" strokeWidth={2.2} />
              </Pressable>

              <View style={styles.menuDivider} />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Need Help"
                onPress={() => {
                  setMenuOpen(false);
                  if (onNeedHelp) {
                    onNeedHelp();
                  } else if (onAskQuestion) {
                    onAskQuestion();
                  }
                }}
                style={({ pressed }) => [
                  styles.menuOptionRow,
                  pressed && styles.btnPressed,
                ]}
              >
                <View style={styles.menuOptionIconBox}>
                  <HelpCircle size={18} color="#3E3E3E" strokeWidth={2} />
                </View>
                <Text style={styles.menuOptionText}>Need Help</Text>
                <ChevronRight size={18} color="#3E3E3E" strokeWidth={2.2} />
              </Pressable>
            </View>
          ) : (
            <View style={styles.bottomSheetCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Report Project"
                onPress={() => {
                  setMenuOpen(false);
                  onReportProject?.();
                }}
                style={({ pressed }) => [
                  styles.reportProjectRow,
                  pressed && styles.btnPressed,
                ]}
              >
                <View style={styles.reportIconBox}>
                  <Shield size={20} color="#3E3E3E" strokeWidth={1.8} />
                </View>
                <Text style={styles.reportProjectText}>Report Project</Text>
                <ChevronRight size={20} color="#3E3E3E" strokeWidth={2} />
              </Pressable>
            </View>
          )}
        </Pressable>
      </Modal>

      {/* ==================================================================
          5. WITHDRAW / DELETE BID CONFIRMATION MODAL
         ================================================================== */}
      <Modal
        visible={deleteModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => !withdrawing && setDeleteModalOpen(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => !withdrawing && setDeleteModalOpen(false)}
        >
          <View
            style={[
              styles.deleteModalCard,
              { paddingBottom: Math.max(insets.bottom + 20, 28) },
            ]}
          >
            <Text style={styles.deleteModalTitle}>
              Are you sure want to Withdraw Bid?
            </Text>

            <Text style={styles.deleteModalSubtitle}>
              Withdrawn bids can’t be restored. Take{'\n'}Your Decision Wisely.
            </Text>

            <View style={styles.deleteBtnRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="No"
                disabled={withdrawing}
                onPress={() => setDeleteModalOpen(false)}
                style={({ pressed }) => [
                  styles.deleteNoBtn,
                  pressed && !withdrawing && styles.btnPressed,
                ]}
              >
                <Text style={styles.deleteNoBtnText}>NO</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yes, Delete"
                disabled={withdrawing}
                onPress={handleWithdrawBid}
                style={({ pressed }) => [
                  styles.deleteYesBtn,
                  withdrawing && { opacity: 0.65 },
                  pressed && !withdrawing && styles.btnPressed,
                ]}
              >
                {withdrawing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.deleteYesBtnText}>Yes, Withdraw</Text>
                )}
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },

  /* ==================================================================
      1. HEADER
     ================================================================== */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 8,
    gap: 3,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 20,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 14,
    color: '#787A76',
    includeFontPadding: false,
  },
  moreBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ==================================================================
      2. REVIEW CARDS CONTENT
     ================================================================== */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  reviewCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 111,
    opacity: 1,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 18,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
    gap: 14,
    overflow: 'hidden',
  },
  amcBiddingCard: {
    width: '100%',
    maxWidth: 342,
    opacity: 1,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 18,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
    gap: 14,
    overflow: 'hidden',
  },
  step3Card: {
    width: '100%',
    maxWidth: 342,
    minHeight: 265,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 18,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
    gap: 14,
  },

  /* Bidding Details Card (width: 342, height: 258, gap: 14px, radius: 16, padding: 18) */
  biddingDetailsCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 258,
    opacity: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    padding: 18,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
    gap: 14,
    alignSelf: 'center',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bidLostBadge: {
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bidLostText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#787A76',
    letterSpacing: 0.3,
  },
  approvalPendingBadge: {
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  approvalPendingText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#D9822B',
    letterSpacing: 0.3,
  },
  wonBadge: {
    backgroundColor: '#1B7A3D',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  wonText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  approvedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  approvedText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: GREEN,
    letterSpacing: 0.3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bidPriceText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 32,
    color: '#141414',
    includeFontPadding: false,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  levelBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#3E3E3E',
  },
  subsidyText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
    marginTop: -4,
  },
  amcBidPriceText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 32,
    color: '#141414',
    includeFontPadding: false,
  },
  chipsContainer: {
    gap: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  specChipLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: TEXT_MUTED,
  },
  specChipValue: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#141414',
  },
  emiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF5EE',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginTop: 2,
  },
  emiCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emiInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
  },
  emiBannerText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
    includeFontPadding: false,
  },
  twoColBiddingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingBottom: 4,
  },
  biddingCol: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  biddingColText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: '#3E3E3E',
    textAlign: 'center',
  },
  moreInfoSectionTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#3E3E3E',
    includeFontPadding: false,
    marginTop: 6,
    marginBottom: -4,
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
  },
  sectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    color: TEXT_MUTED,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },

  /* Card 1: Posted By */
  postedByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  posterAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
  },
  posterInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  posterName: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 20,
    color: '#141414',
    includeFontPadding: false,
  },
  posterSub: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: TEXT_MUTED,
  },
  saveBadgeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F7B53A',
    backgroundColor: '#FFF1D6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Value Row (width: 306, height: 42, gap: 12px) */
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minHeight: 42,
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueTextCol: {
    flex: 1,
    gap: 2,
  },
  valueTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 20,
    color: '#141414',
    includeFontPadding: false,
  },
  valueSub: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    width: '100%',
    marginVertical: 2,
  },

  /* Documents & Images (centered and balanced) */
  docImagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 10,
  },
  docImage: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: '#E5E7EB',
  },
  docMoreCard: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  docMoreText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: GREEN,
  },

  /* Additional Notes */
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
    gap: 12,
  },
  notesTextCol: {
    flex: 1,
    gap: 4,
  },
  notesTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 20,
    color: '#141414',
    includeFontPadding: false,
  },
  notesDescription: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
  },

  /* ==================================================================
      3. BOTTOM ACTION BUTTONS
     ================================================================== */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  askQuestionBtn: {
    flex: 1,
    maxWidth: 171,
    height: 44,
    gap: 8,
    opacity: 1,
    borderRadius: 200,
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 4,
  },
  askQuestionBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
    textAlign: 'center',
    includeFontPadding: false,
  },
  submitBidBtn: {
    flex: 1,
    maxWidth: 171,
    height: 44,
    gap: 8,
    opacity: 1,
    borderRadius: 200,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 4,
  },
  submitBidBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  amcFullSubmitBtn: {
    flex: 1,
    height: 44,
    borderRadius: 200,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 4,
  },
  amcFullSubmitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  /* ==================================================================
      4. BOTTOM SHEET OPTIONS (width: 390, minHeight: 138 / 272, radius 24)
     ================================================================== */
  modalOverlay: {
    flex: 1,
    backgroundColor: '#0000004D',
    justifyContent: 'flex-end',
  },
  bottomSheetCard: {
    width: '100%',
    maxWidth: 390,
    height: 138,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingTop: 24,
    paddingHorizontal: 20,
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  bottomSheetPending: {
    width: '100%',
    maxWidth: 390,
    height: 272,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingTop: 24,
    paddingHorizontal: 24,
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  bottomSheetApproved: {
    height: 180,
  },
  menuOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 342,
    height: 56,
    alignSelf: 'center',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 12,
  },
  menuOptionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuOptionText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
  },
  reportProjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 10,
  },
  reportIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  reportProjectText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },

  /* ==================================================================
      5. DELETE BID CONFIRMATION MODAL STYLES (media_1795687139526_2054a25f.png)
     ================================================================== */
  deleteModalCard: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingTop: 28,
    paddingHorizontal: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
    gap: 8,
  },
  deleteModalTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0,
    textAlign: 'center',
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  deleteModalSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    color: '#787A76',
    marginTop: 4,
    marginBottom: 16,
  },
  deleteBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
  },
  deleteNoBtn: {
    width: 80,
    height: 44,
    borderRadius: 200,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#007E3E',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 3,
  },
  deleteNoBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: '#007E3E',
    textTransform: 'uppercase',
  },
  deleteYesBtn: {
    width: 190,
    height: 44,
    borderRadius: 200,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#007E3E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 3,
  },
  deleteYesBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: '#FFFFFF',
  },
  deadlineCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  deadlineCardExpired: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  deadlineText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: GREEN,
  },
  deadlineTextExpired: {
    color: '#B91C1C',
  },
  statusChipPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusChipPillText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.3,
  },
  posterMonogram: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterMonogramText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: GREEN,
  },
  infoRequestItem: {
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  infoQuestionText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#141414',
    lineHeight: 18,
  },
  infoReplyBox: {
    backgroundColor: '#F4F8F5',
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  infoReplyLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: GREEN,
  },
  infoReplyText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: '#3E3E3E',
  },
  infoReplyForm: {
    gap: 8,
  },
  infoReplyInput: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
    backgroundColor: '#FAFAFA',
  },
  infoReplyBtn: {
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
  },
  infoReplyBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#FFFFFF',
  },
});

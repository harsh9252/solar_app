import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  Disc,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Star,
} from 'lucide-react-native';
import { Svg, Circle, Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  downloadProjectAgreement,
  getProjectDetail,
  getProjectErrorMessage,
  ProjectDetail,
} from '../../../../api/projects';
import {
  downloadInvoicePdf,
  getInvoices,
  getMyPayments,
  getPaymentErrorMessage,
  getProjectPayments,
  InvoiceItem,
  PaymentHistoryEntry,
  ProjectPaymentMilestone,
  ProjectPayments,
} from '../../../../api/payments';
import { useApi } from '../../../../hooks/useApi';
import { formatDate } from '../../../../utils/format';
import AuthImage from '../../../components/common/AuthImage';
import StatusBadge from '../../../components/common/StatusBadge';
import StatusBanner from '../../../components/common/StatusBanner';
import MilestonePaymentModal from './MilestonePaymentModal';
import ProjectMoreSheet from './ProjectMoreSheet';
import PhotosAndDocumentsScreen from './PhotosAndDocumentsScreen';
import ProjectDetailsScreen from './ProjectDetailsScreen';
import RaiseDisputeScreen from './RaiseDisputeScreen';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_EXTRABOLD_FONT = Platform.select({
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

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type ProjectCompletedScreenProps = {
  onBack?: () => void;
  onPayNow?: () => void;
  onPhotosDocs?: () => void;
  onChat?: () => void;
  onShare?: () => void;
  onDownload?: () => void;
  onViewVendorProfile?: (vendorId?: string) => void;
  onRaiseDispute?: () => void;
  onCancelProject?: () => void;
  onNeedHelp?: () => void;
  onViewProjectDetails?: () => void;
  projectTitle?: string;
  projectId?: string;
  projectCode?: string;
  progressPercent?: number;
};

export default function ProjectCompletedScreen({
  onBack,
  onPayNow,
  onPhotosDocs,
  onChat,
  onShare,
  onDownload,
  onViewVendorProfile,
  onRaiseDispute,
  onCancelProject,
  onNeedHelp,
  onViewProjectDetails,
  projectTitle = 'Solar Project',
  projectId,
  projectCode,
  progressPercent = 0,
}: ProjectCompletedScreenProps) {
  const insets = useSafeAreaInsets();
  const resolvedCode = projectCode || projectId || '';
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingPhotosDocs, setViewingPhotosDocs] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);
  const [downloadingAgreement, setDownloadingAgreement] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [payModalMilestone, setPayModalMilestone] =
    useState<ProjectPaymentMilestone | null>(null);

  const {
    data: detail,
    loading,
    refreshing,
    error,
    refresh,
  } = useApi<ProjectDetail>(signal => getProjectDetail(resolvedCode, signal), {
    enabled: Boolean(resolvedCode),
    deps: [resolvedCode],
  });

  const {
    data: projectPayments,
    refresh: refreshPayments,
  } = useApi<ProjectPayments>(signal => getProjectPayments(resolvedCode, signal), {
    enabled: Boolean(resolvedCode),
    deps: [resolvedCode],
  });

  const {
    data: invoicesPage,
    refresh: refreshInvoices,
  } = useApi(
    signal => getInvoices({ projectCode: resolvedCode, limit: 20 }, signal),
    {
      enabled: Boolean(resolvedCode),
      deps: [resolvedCode],
    },
  );

  const {
    data: historyPage,
    refresh: refreshHistory,
  } = useApi(
    signal => getMyPayments({ limit: 20 }, signal),
    {
      enabled: Boolean(resolvedCode),
      deps: [resolvedCode],
    },
  );

  const handleRefreshAll = async () => {
    await Promise.all([
      refresh(),
      refreshPayments(),
      refreshInvoices(),
      refreshHistory(),
    ]);
  };

  const displayTitle = detail?.title || projectTitle;
  const displayCode = detail?.code || resolvedCode;
  const displayProgress = detail?.progressPercent ?? progressPercent;

  const scheduleMilestones: ProjectPaymentMilestone[] =
    projectPayments?.milestones && projectPayments.milestones.length > 0
      ? projectPayments.milestones
      : (detail?.milestones ?? []).map(m => ({
          id: m.id,
          milestoneId: m.id,
          scheduleId: null,
          title: m.title,
          description: m.subtitle,
          percentage: m.percentage || null,
          amount: m.amount,
          formattedAmount: m.formattedAmount,
          paidAmount: m.paidAmount,
          formattedPaidAmount: m.formattedAmount,
          pendingAmount: m.amount,
          formattedPendingAmount: m.formattedAmount,
          status: m.paymentStatus || (m.completed ? 'paid' : 'pending'),
          milestoneStatus: m.status,
          dueDate: m.dueDate,
          paidAt: m.completedAt,
          proofUrl: null,
          invoiceId: null,
          transactionId: null,
          canPay:
            m.paymentStatus !== 'paid' &&
            m.paymentStatus !== 'verified' &&
            m.paymentStatus !== 'proof_submitted',
        }));

  const nextPayableMilestone =
    scheduleMilestones.find(
      m =>
        m.canPay &&
        m.status !== 'paid' &&
        m.status !== 'verified' &&
        m.status !== 'proof_submitted',
    ) ?? null;

  const projectInvoices: InvoiceItem[] =
    invoicesPage?.items && invoicesPage.items.length > 0
      ? invoicesPage.items
      : projectPayments?.invoices ?? [];

  const projectHistory: PaymentHistoryEntry[] = (historyPage?.items ?? []).filter(
    entry => !entry.projectCode || entry.projectCode === displayCode,
  );

  const handleOpenPayModal = (target?: ProjectPaymentMilestone | null) => {
    onPayNow?.();
    const chosen = target ?? nextPayableMilestone;
    if (!chosen) {
      setActionError('All scheduled milestones are paid or pending verification.');
      return;
    }
    setActionError(null);
    setActionSuccess(null);
    setPayModalMilestone(chosen);
  };

  const handleDownloadInvoice = async (inv: InvoiceItem) => {
    if (downloadingInvoiceId) return;
    setDownloadingInvoiceId(inv.id);
    setActionError(null);
    try {
      await downloadInvoicePdf(inv.id, {
        invoiceNumber: inv.number,
        pdfUrl: inv.pdfUrl,
        share: true,
      });
    } catch (err) {
      const msg = getPaymentErrorMessage(err);
      setActionError(msg);
      Alert.alert('Invoice download failed', msg);
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const handleAgreementDownload = async () => {
    if (onDownload || onShare) {
      (onDownload || onShare)?.();
      return;
    }
    if (!displayCode || downloadingAgreement) return;
    setDownloadingAgreement(true);
    setActionError(null);
    try {
      await downloadProjectAgreement(displayCode, {
        share: true,
        agreementUrl: detail?.agreementUrl,
      });
    } catch (err) {
      const msg = getProjectErrorMessage(err);
      setActionError(msg);
      Alert.alert('Download failed', msg);
    } finally {
      setDownloadingAgreement(false);
    }
  };

  if (viewingDispute) {
    return (
      <RaiseDisputeScreen
        onBack={() => setViewingDispute(false)}
        projectTitle={displayTitle}
        projectId={displayCode}
      />
    );
  }

  if (viewingDetails) {
    return (
      <ProjectDetailsScreen
        projectCode={displayCode}
        onBack={() => setViewingDetails(false)}
        title="Project Details"
        subtitle={`${displayTitle} • ID: ${displayCode}`}
        onCancelProject={onCancelProject}
        onRaiseDispute={onRaiseDispute}
        onNeedHelp={onNeedHelp}
      />
    );
  }

  if (viewingPhotosDocs) {
    return (
      <PhotosAndDocumentsScreen
        onBack={() => setViewingPhotosDocs(false)}
        projectTitle={displayTitle}
        projectCode={displayCode}
        onUploaded={() => refresh()}
      />
    );
  }

  // Circular progress calculation
  const size = 110;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (circumference * Math.min(Math.max(displayProgress, 0), 100)) / 100;

  const estCompletionText = detail?.estimatedCompletion
    ? formatDate(detail.estimatedCompletion)
    : detail?.scheduledEndDate
      ? formatDate(detail.scheduledEndDate)
      : '—';

  const canCancelBeforePayment = detail
    ? detail.canCancel && !detail.firstPaymentMade
    : false;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Project Progress • {displayProgress}%
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {displayTitle} • ID: {displayCode}
          </Text>
        </View>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          onPress={() => setMoreMenuOpen(true)}
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color="#141414" strokeWidth={2.2} />
        </Pressable>
      </View>

      {loading && !detail ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : error && !detail ? (
        <View style={styles.centerState}>
          <StatusBanner
            message={getProjectErrorMessage(error)}
            variant="error"
            onRetry={() => refresh()}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 36 },
          ]}
          refreshControl={
            resolvedCode ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefreshAll}
                colors={[GREEN]}
                tintColor={GREEN}
              />
            ) : undefined
          }
          showsVerticalScrollIndicator={false}
        >
          {actionSuccess ? (
            <StatusBanner
              message={actionSuccess}
              variant="success"
              onDismiss={() => setActionSuccess(null)}
              style={styles.bannerInline}
            />
          ) : null}

          {actionError ? (
            <StatusBanner
              message={actionError}
              variant="error"
              onDismiss={() => setActionError(null)}
              style={styles.bannerInline}
            />
          ) : null}

          {/* Top Progress & Details Section */}
          <View style={styles.progressSection}>
            {/* Circular Progress Gauge */}
            <View style={styles.circleWrap}>
              <Svg width={size} height={size}>
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="#E8F5E9"
                  strokeWidth={strokeWidth}
                  fill="none"
                />
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={GREEN}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${circumference} ${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
              </Svg>
              <View style={styles.circleInner}>
                <Text style={styles.circlePercent}>{displayProgress}%</Text>
                <Text style={styles.circleLabel}>COMPLETE</Text>
              </View>
            </View>

            {/* Right Status Text */}
            <View style={styles.statusInfoWrap}>
              {detail?.isDelayed ? (
                <View style={styles.delayedChip}>
                  <AlertTriangle size={12} color="#B45309" strokeWidth={2.4} />
                  <Text style={styles.delayedChipText}>Delayed</Text>
                </View>
              ) : null}
              <Text style={styles.statusMainHeading}>
                {detail?.status === 'completed'
                  ? 'Installation\ncomplete'
                  : 'Installation in\nprogress'}
              </Text>
              <Text style={styles.estDateText}>
                Est. completion:{' '}
                <Text style={styles.estDateBold}>{estCompletionText}</Text>
              </Text>
            </View>
          </View>

          {/* Action Buttons Row: Photos & Docs + Chat */}
          <View style={styles.topActionsRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setViewingPhotosDocs(true);
                onPhotosDocs?.();
              }}
              style={({ pressed }) => [
                styles.secondaryActionBtn,
                pressed && styles.pressed,
              ]}
            >
              <ImageIcon size={18} color="#141414" strokeWidth={2} />
              <Text style={styles.secondaryActionText}>Photos & Docs</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onChat}
              style={({ pressed }) => [
                styles.secondaryActionBtn,
                pressed && styles.pressed,
              ]}
            >
              <MessageSquare size={18} color="#141414" strokeWidth={2} />
              <Text style={styles.secondaryActionText}>Chat</Text>
            </Pressable>
          </View>

          {/* Primary Action Row: Pay Now + Download Agreement Button */}
          <View style={styles.payNowRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pay Now"
              onPress={() => handleOpenPayModal(nextPayableMilestone)}
              style={({ pressed }) => [
                styles.payNowBtn,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.payNowGradientWrap} pointerEvents="none">
                <Svg width="100%" height="100%">
                  <Defs>
                    <RadialGradient
                      id="payNowRadial"
                      cx="50%"
                      cy="50%"
                      rx="50%"
                      ry="50%"
                      fx="50%"
                      fy="50%"
                      gradientUnits="userSpaceOnUse"
                    >
                      <Stop offset="0%" stopColor="#FFE2AB" stopOpacity="1" />
                      <Stop offset="100%" stopColor="#F7B53A" stopOpacity="1" />
                    </RadialGradient>
                  </Defs>
                  <Rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    rx={42}
                    fill="url(#payNowRadial)"
                  />
                </Svg>
              </View>
              <FileText size={16} color="#141414" strokeWidth={2.2} />
              <Text style={styles.payNowBtnText}>Pay Now</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Download project agreement"
              disabled={downloadingAgreement}
              onPress={handleAgreementDownload}
              style={({ pressed }) => [
                styles.downloadBtn,
                pressed && styles.pressed,
              ]}
            >
              {downloadingAgreement ? (
                <ActivityIndicator size="small" color={GREEN} />
              ) : (
                <Download size={18} color="#141414" strokeWidth={2} />
              )}
            </Pressable>
          </View>

          {/* Amber Escrow Disclaimer Banner */}
          <View style={styles.warningBanner}>
            <View style={styles.warningIconBox}>
              <AlertCircle size={18} color="#E59819" strokeWidth={2.2} />
            </View>
            <Text style={styles.warningText}>
              Payments route through ZBE first and release to the vendor per milestone
              — <Text style={styles.warningBold}>never pay outside the app.</Text>
            </Text>
          </View>

          {/* Payment Summary (prefers GET /payments/project/:code) */}
          {projectPayments ||
          (detail && (detail.totalAmount !== null || detail.paidAmount !== null)) ? (
            <View style={styles.paymentSummaryCard}>
              <View style={styles.paymentSummaryCol}>
                <Text style={styles.paymentSummaryLabel}>Total Value</Text>
                <Text style={styles.paymentSummaryValue}>
                  {projectPayments?.formattedTotalAmount ||
                    detail?.formattedTotalAmount ||
                    '—'}
                </Text>
              </View>
              <View style={styles.paymentSummaryDivider} />
              <View style={styles.paymentSummaryCol}>
                <Text style={styles.paymentSummaryLabel}>Paid</Text>
                <Text style={[styles.paymentSummaryValue, { color: GREEN }]}>
                  {projectPayments?.formattedPaidAmount ||
                    detail?.formattedPaidAmount ||
                    '—'}
                </Text>
              </View>
              <View style={styles.paymentSummaryDivider} />
              <View style={styles.paymentSummaryCol}>
                <Text style={styles.paymentSummaryLabel}>Pending</Text>
                <Text style={styles.paymentSummaryValue}>
                  {projectPayments?.formattedPendingAmount ||
                    detail?.formattedPendingAmount ||
                    '—'}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Milestones & Payments Section */}
          <View style={styles.milestonesSection}>
            <Text style={styles.milestonesTitle}>Milestones & Payments</Text>

            {scheduleMilestones.length === 0 ? (
              <Text style={styles.milestoneItemSubMuted}>
                No milestones scheduled yet.
              </Text>
            ) : (
              scheduleMilestones.map(m => {
                const detailMs = (detail?.milestones ?? []).find(
                  dm => dm.id === m.milestoneId || dm.id === m.id,
                );
                const payStatus = m.status || detailMs?.paymentStatus || 'pending';
                const isPaid =
                  payStatus === 'paid' ||
                  payStatus === 'verified' ||
                  Boolean(detailMs?.completed);
                const isInProgress =
                  !isPaid &&
                  (payStatus === 'proof_submitted' ||
                    detailMs?.status === 'in_progress');
                const subText =
                  m.paidAt
                    ? `Paid on ${formatDate(m.paidAt)}`
                    : m.dueDate
                      ? `Due ${formatDate(m.dueDate)}`
                      : detailMs?.subtitle || m.description || 'Scheduled';

                return (
                  <View key={m.id} style={styles.milestoneItem}>
                    {isPaid ? (
                      <View style={styles.milestoneIconCompleted}>
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    ) : isInProgress ? (
                      <View style={styles.milestoneIconCurrent}>
                        <Disc size={18} color="#E59819" strokeWidth={2.4} />
                      </View>
                    ) : (
                      <View style={styles.milestoneIconUpcoming} />
                    )}

                    <View style={styles.milestoneTextCol}>
                      <View style={styles.milestoneTitleRow}>
                        <Text style={styles.milestoneItemTitle}>{m.title}</Text>
                        {detailMs?.isDelayed ? (
                          <View style={styles.delayedChipSmall}>
                            <Text style={styles.delayedChipSmallText}>
                              Delayed
                            </Text>
                          </View>
                        ) : null}
                        <StatusBadge status={payStatus} />
                      </View>
                      <Text
                        style={
                          isPaid
                            ? styles.milestoneItemSubGreen
                            : styles.milestoneItemSubMuted
                        }
                      >
                        {subText}
                      </Text>
                      {detailMs &&
                      (detailMs.proofPhotos.length > 0 ||
                        detailMs.proofFiles.length > 0) ? (
                        <Text style={styles.proofMetaText}>
                          {`Proof attached (${detailMs.proofPhotos.length + detailMs.proofFiles.length})`}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.milestoneRightCol}>
                      <View style={styles.milestoneAmountRow}>
                        <Text style={styles.milestoneAmountText}>
                          {m.formattedAmount}
                        </Text>
                        {m.percentage ? (
                          <Text style={styles.milestonePercentText}>
                            {m.percentage}
                          </Text>
                        ) : null}
                      </View>
                      {m.canPay &&
                      payStatus !== 'paid' &&
                      payStatus !== 'verified' &&
                      payStatus !== 'proof_submitted' ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Pay ${m.title}`}
                          onPress={() => handleOpenPayModal(m)}
                          style={({ pressed }) => [
                            styles.inlinePayChip,
                            pressed && styles.pressed,
                          ]}
                        >
                          <Text style={styles.inlinePayChipText}>Pay</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* Invoices Section (with GST breakup & PDF download) */}
          {projectInvoices.length > 0 ? (
            <View style={styles.updatesCard}>
              <Text style={styles.updatesHeading}>INVOICES</Text>
              {projectInvoices.map(inv => {
                const isDownloading = downloadingInvoiceId === inv.id;
                return (
                  <View key={inv.id} style={styles.invoiceRow}>
                    <View style={styles.invoiceInfoCol}>
                      <View style={styles.invoiceTopRow}>
                        <Text style={styles.invoiceNumber}>{inv.number}</Text>
                        <StatusBadge status={inv.status} />
                      </View>
                      <Text style={styles.invoiceAmountText}>
                        {inv.formattedAmount}
                        {inv.issuedAt ? ` • ${formatDate(inv.issuedAt)}` : ''}
                      </Text>
                      {(inv.formattedSubtotal ||
                        inv.formattedCgst ||
                        inv.formattedSgst ||
                        inv.formattedIgst ||
                        inv.formattedGstAmount) ? (
                        <Text style={styles.invoiceGstText}>
                          {[
                            inv.formattedSubtotal
                              ? `Subtotal: ${inv.formattedSubtotal}`
                              : null,
                            inv.formattedCgst ? `CGST: ${inv.formattedCgst}` : null,
                            inv.formattedSgst ? `SGST: ${inv.formattedSgst}` : null,
                            inv.formattedIgst ? `IGST: ${inv.formattedIgst}` : null,
                            inv.formattedGstAmount
                              ? `GST${inv.gstRate ? ` (${inv.gstRate})` : ''}: ${inv.formattedGstAmount}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </Text>
                      ) : null}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Download invoice ${inv.number}`}
                      accessibilityState={{
                        disabled: isDownloading,
                        busy: isDownloading,
                      }}
                      disabled={isDownloading}
                      onPress={() => handleDownloadInvoice(inv)}
                      style={({ pressed }) => [
                        styles.invoicePdfBtn,
                        isDownloading && styles.pressed,
                        pressed && !isDownloading && styles.pressed,
                      ]}
                    >
                      {isDownloading ? (
                        <ActivityIndicator size="small" color={GREEN} />
                      ) : (
                        <>
                          <Download size={14} color={GREEN} strokeWidth={2.2} />
                          <Text style={styles.invoicePdfBtnText}>PDF</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Payment History Section */}
          {projectHistory.length > 0 ? (
            <View style={styles.updatesCard}>
              <Text style={styles.updatesHeading}>PAYMENT HISTORY</Text>
              {projectHistory.map(entry => (
                <View key={entry.id} style={styles.historyRow}>
                  <View style={styles.historyInfoCol}>
                    <View style={styles.invoiceTopRow}>
                      <Text style={styles.historyTitle} numberOfLines={1}>
                        {entry.title}
                      </Text>
                      <StatusBadge status={entry.status} />
                    </View>
                    <Text style={styles.historyMeta}>
                      {[
                        entry.date ? formatDate(entry.date) : null,
                        entry.paymentMethod,
                        entry.transactionId || entry.reference,
                      ]
                        .filter(Boolean)
                        .join(' • ') || 'Payment record'}
                    </Text>
                  </View>
                  <Text style={styles.historyAmount}>{entry.formattedAmount}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Timeline Updates Section */}
          {detail && detail.updates.length > 0 ? (
            <View style={styles.updatesCard}>
              <Text style={styles.updatesHeading}>TIMELINE UPDATES</Text>
              {detail.updates.map(upd => (
                <View key={upd.id} style={styles.updateItem}>
                  <View style={styles.updateMetaRow}>
                    <Text style={styles.updateProgressBadge}>
                      {upd.progressPercent}% Progress
                    </Text>
                    {upd.createdAt ? (
                      <Text style={styles.updateDateText}>
                        {formatDate(upd.createdAt, { includeTime: true })}
                      </Text>
                    ) : null}
                  </View>
                  {upd.note ? (
                    <Text style={styles.updateNoteText}>{upd.note}</Text>
                  ) : null}
                  {upd.photos.length > 0 ? (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.updatePhotosRow}
                    >
                      {upd.photos.map(photo => (
                        <AuthImage
                          key={photo.id}
                          source={{ uri: photo.url }}
                          style={styles.updatePhotoThumb}
                          resizeMode="cover"
                        />
                      ))}
                    </ScrollView>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}

          {/* Completion Handover OTP Card (only when provided by API) */}
          {detail?.completionOtp ? (
            <View style={styles.otpCard}>
              <View style={styles.otpHeaderRow}>
                <Lock size={15} color={GREEN} strokeWidth={2.4} />
                <Text style={styles.otpBadgeTitle}>
                  COMPLETION HANDOVER OTP
                </Text>
              </View>

              <Text style={styles.otpHeadline}>
                Share this OTP with your vendor to mark the project as complete
              </Text>

              <Text style={styles.otpDescription}>
                Inspect the installation first. Share this code only when
                completely satisfied with the setup.
              </Text>

              <View style={styles.otpBoxesRow}>
                {detail.completionOtp.split('').map((digit, index) => (
                  <View key={index} style={styles.otpDigitBox}>
                    <Text style={styles.otpDigitText}>{digit}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Installed By Card */}
          {detail?.vendor ? (
            <View style={styles.vendorCard}>
              <Text style={styles.vendorCardHeading}>INSTALLED BY</Text>

              <View style={styles.vendorRow}>
                <View style={styles.vendorMonogramBox}>
                  <Text style={styles.vendorMonogramText}>
                    {detail.vendor.monogram}
                  </Text>
                </View>

                <View style={styles.vendorInfoCol}>
                  <Text style={styles.vendorNameText}>{detail.vendor.name}</Text>
                  <View style={styles.vendorMetaRow}>
                    {detail.vendor.rating !== null ? (
                      <>
                        <Star size={13} color="#F7B53A" fill="#F7B53A" />
                        <Text style={styles.vendorRatingText}>
                          {detail.vendor.rating.toFixed(1)}
                        </Text>
                        <Text style={styles.vendorBulletText}>•</Text>
                      </>
                    ) : null}
                    {detail.vendor.verified ? (
                      <View style={styles.verifiedBadge}>
                        <Text style={styles.verifiedBadgeText}>
                          Verified Vendor
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => onViewVendorProfile?.(detail.vendor?.id)}
                style={({ pressed }) => [
                  styles.viewProfileBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.viewProfileBtnText}>
                  View Vendor Profile
                </Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      )}

      {/* More Options Bottom Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        showDispute={!canCancelBeforePayment}
        onViewProjectDetails={() => {
          setViewingDetails(true);
          onViewProjectDetails?.();
        }}
        onRaiseDispute={
          !canCancelBeforePayment
            ? () => {
                setViewingDispute(true);
                onRaiseDispute?.();
              }
            : undefined
        }
        onCancelProject={canCancelBeforePayment ? onCancelProject : undefined}
        onNeedHelp={onNeedHelp}
      />

      <MilestonePaymentModal
        visible={Boolean(payModalMilestone)}
        milestone={payModalMilestone}
        projectCode={displayCode}
        bankDetails={projectPayments?.bankDetails}
        onClose={() => setPayModalMilestone(null)}
        onSuccess={async (result, mode) => {
          setPayModalMilestone(null);
          setActionSuccess(
            result.message ||
              (mode === 'offline'
                ? 'Payment proof submitted for verification.'
                : 'Payment completed successfully.'),
          );
          await handleRefreshAll();
        }}
      />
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
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  bannerInline: {
    marginHorizontal: 16,
    marginBottom: 12,
  },

  /* Header */
  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#3E3E3E',
    textAlign: 'center',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'center',
    includeFontPadding: false,
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },

  /* Progress Section */
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 20,
    marginBottom: 16,
  },
  circleWrap: {
    width: 110,
    height: 110,
    opacity: 1,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleInner: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlePercent: {
    fontFamily: 'Outfit',
    fontSize: 32,
    fontWeight: '700',
    color: '#111612',
    lineHeight: 32,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  circleLabel: {
    fontFamily: 'Inter',
    fontSize: 9,
    fontWeight: '600',
    lineHeight: 9,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: '#565D58',
    includeFontPadding: false,
  },
  statusInfoWrap: {
    flex: 1,
    gap: 6,
  },
  delayedChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  delayedChipText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  statusMainHeading: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  estDateText: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 19.6,
    letterSpacing: 0,
    color: MUTED,
  },
  estDateBold: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 19.6,
    color: '#3E3E3E',
  },

  /* Action Buttons Row */
  topActionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  secondaryActionBtn: {
    flex: 1,
    height: 43,
    borderRadius: 30,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E5E0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    opacity: 1,
  },
  secondaryActionText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    color: INK,
  },

  /* Pay Now Row */
  payNowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 18,
  },
  payNowBtn: {
    flex: 1,
    height: 43,
    borderRadius: 42,
    backgroundColor: '#F7B53A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6.5,
    elevation: 4,
  },
  payNowGradientWrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    borderRadius: 42,
    overflow: 'hidden',
  },
  payNowBtnText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: INK,
  },
  downloadBtn: {
    width: 43,
    height: 43,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E6E5E0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Warning Banner */
  warningBanner: {
    width: '100%',
    minHeight: 66,
    backgroundColor: '#F7B53A1A',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5E5',
    paddingTop: 16,
    paddingRight: 24,
    paddingBottom: 16,
    paddingLeft: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    opacity: 1,
  },
  warningIconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningText: {
    flex: 1,
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16.8,
    letterSpacing: 0,
    color: '#3E3E3E',
  },
  warningBold: {
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16.8,
    letterSpacing: 0,
    color: '#3E3E3E',
  },

  /* Payment Summary */
  paymentSummaryCard: {
    marginHorizontal: 16,
    marginBottom: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentSummaryCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  paymentSummaryLabel: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED,
  },
  paymentSummaryValue: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: INK,
  },
  paymentSummaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#EEEEEE',
  },

  /* Milestones Section */
  milestonesSection: {
    paddingHorizontal: 16,
    gap: 16,
  },
  milestonesTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: -0.3,
    color: '#3E3E3E',
    marginBottom: 4,
    includeFontPadding: false,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  milestoneIconCompleted: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneIconCurrent: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneIconUpcoming: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  milestoneTextCol: {
    flex: 1,
    gap: 3,
  },
  milestoneTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  milestoneItemTitle: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: INK,
  },
  delayedChipSmall: {
    backgroundColor: '#FEF3C7',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  delayedChipSmallText: {
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  paymentChip: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  paymentChipText: {
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '700',
  },
  milestoneItemSubGreen: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: 0,
    color: GREEN,
  },
  milestoneItemSubMuted: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: 0,
    color: '#787A76',
  },
  proofMetaText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '600',
    color: GREEN,
  },
  milestoneRightCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  inlinePayChip: {
    backgroundColor: '#F7B53A',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  inlinePayChipText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    color: INK,
  },
  invoiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  invoiceInfoCol: {
    flex: 1,
    gap: 3,
  },
  invoiceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  invoiceNumber: {
    fontFamily: 'Manrope',
    fontSize: 13.5,
    fontWeight: '700',
    color: INK,
  },
  invoiceAmountText: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '600',
    color: '#3E3E3E',
  },
  invoiceGstText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED,
  },
  invoicePdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#F3FAF6',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 64,
    justifyContent: 'center',
  },
  invoicePdfBtnText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  historyInfoCol: {
    flex: 1,
    gap: 3,
  },
  historyTitle: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
    color: INK,
  },
  historyMeta: {
    fontFamily: 'Manrope',
    fontSize: 11.5,
    color: MUTED,
  },
  historyAmount: {
    fontFamily: 'Manrope',
    fontSize: 13.5,
    fontWeight: '700',
    color: INK,
  },
  milestoneAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  milestoneAmountText: {
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
  },
  milestonePercentText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: '#565D58',
  },

  /* Timeline Updates */
  updatesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 18,
    marginHorizontal: 16,
    marginTop: 20,
    gap: 14,
  },
  updatesHeading: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: MUTED,
    letterSpacing: 0.6,
  },
  updateItem: {
    gap: 6,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  updateMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updateProgressBadge: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
  },
  updateDateText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED,
  },
  updateNoteText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 18,
    color: '#3E3E3E',
  },
  updatePhotosRow: {
    gap: 8,
    paddingTop: 4,
  },
  updatePhotoThumb: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#EEEEEE',
  },

  /* Handover OTP Card */
  otpCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 24,
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  otpHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  otpBadgeTitle: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
    letterSpacing: 0.5,
  },
  otpHeadline: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 16,
    fontWeight: '700',
    color: INK,
    lineHeight: 22,
  },
  otpDescription: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#787A76',
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  otpDigitBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 2,
  },
  otpDigitText: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 26,
    fontWeight: '700',
    color: INK,
  },

  /* Installed By Card */
  vendorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  vendorCardHeading: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  vendorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vendorMonogramBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorMonogramText: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 18,
    fontWeight: '800',
    color: GREEN,
  },
  vendorInfoCol: {
    flex: 1,
    gap: 4,
  },
  vendorNameText: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  vendorMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vendorRatingText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: INK,
  },
  vendorBulletText: {
    color: MUTED,
    fontSize: 12,
  },
  verifiedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedBadgeText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '600',
    color: GREEN,
  },
  viewProfileBtn: {
    height: 46,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewProfileBtnText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: GREEN,
  },
});

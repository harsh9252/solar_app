import React, { useEffect, useState } from 'react';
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
  TextInput,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  MoreHorizontal,
  Star,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getProjectDetail,
  getProjectErrorMessage,
  ProjectDetail,
} from '../../../../api/projects';
import {
  downloadInvoicePdf,
  getInvoices,
  getPaymentErrorMessage,
  getProjectPayments,
  InvoiceItem,
  ProjectPayments,
} from '../../../../api/payments';
import { submitReview, getProjectReview } from '../../../../api/reviews';
import { isApiError } from '../../../../api/errors';
import { pickImage } from '../../../../api/upload';
import { useApi } from '../../../../hooks/useApi';
import { formatDate } from '../../../../utils/format';
import StatusBadge from '../../../components/common/StatusBadge';
import StatusBanner from '../../../components/common/StatusBanner';
import PhotosAndDocumentsScreen from './PhotosAndDocumentsScreen';
import ProjectMoreSheet from './ProjectMoreSheet';
import ProjectDetailsScreen from './ProjectDetailsScreen';
import RaiseDisputeScreen from './RaiseDisputeScreen';
import RateVendorScreen from './RateVendorScreen';
import RaiseDLPServiceRequestScreen from './RaiseDLPServiceRequestScreen';

const GREEN = '#007E3E';
const INK = '#141414';
const INK_TITLE = '#3E3E3E';
const MUTED = '#787A76';
const BORDER = '#E6E5E0';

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

export type ProjectFullyCompletedScreenProps = {
  onBack?: () => void;
  projectTitle?: string;
  projectId?: string;
  projectCode?: string;
  onViewVendorProfile?: (vendorId?: string) => void;
  onRaiseServiceRequest?: () => void;
};

export default function ProjectFullyCompletedScreen({
  onBack,
  projectTitle = 'Solar Project',
  projectId,
  projectCode,
  onViewVendorProfile,
  onRaiseServiceRequest,
}: ProjectFullyCompletedScreenProps) {
  const insets = useSafeAreaInsets();
  const resolvedCode = projectCode || projectId || '';
  const {
    data: detail,
    loading: projectLoading,
    refreshing: projectRefreshing,
    error: projectError,
    refresh: refreshProject,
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

  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);

  const handleRefreshAll = async () => {
    await Promise.all([refreshProject(), refreshPayments(), refreshInvoices()]);
  };

  const handleDownloadInvoice = async (inv: InvoiceItem) => {
    if (downloadingInvoiceId) return;
    setDownloadingInvoiceId(inv.id);
    try {
      await downloadInvoicePdf(inv.id, {
        invoiceNumber: inv.number,
        pdfUrl: inv.pdfUrl,
        share: true,
      });
    } catch (err) {
      Alert.alert('Invoice download failed', getPaymentErrorMessage(err));
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const projectInvoices: InvoiceItem[] =
    invoicesPage?.items && invoicesPage.items.length > 0
      ? invoicesPage.items
      : projectPayments?.invoices ?? [];

  const displayTitle = detail?.title || projectTitle;
  const displayCode = detail?.code || resolvedCode;

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingPhotosDocs, setViewingPhotosDocs] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);
  const [viewingRateVendor, setViewingRateVendor] = useState(false);
  const [viewingDLPRequest, setViewingDLPRequest] = useState(false);
  const [userRating, setUserRating] = useState<number>(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);

  // Fetch existing project review on mount
  useEffect(() => {
    if (!resolvedCode) {
      setReviewsLoaded(true);
      return;
    }
    let active = true;
    async function fetchProjectReview() {
      try {
        const existingReview = await getProjectReview(resolvedCode);
        if (!active) return;
        if (existingReview) {
          setReviewComment(existingReview.comment || '');
          setUserRating(existingReview.overallRating || 0);
          setAverageRating(existingReview.overallRating || 0);
          setReviewSubmitted(true);
        }
      } catch {
        // Ignore if review not yet posted
      } finally {
        if (active) setReviewsLoaded(true);
      }
    }
    fetchProjectReview();
    return () => {
      active = false;
    };
  }, [resolvedCode]);

  const handlePickReviewPhotos = async () => {
    try {
      const picked = await pickImage({ allowMultiple: true });
      if (picked.length > 0) {
        setReviewPhotos(prev =>
          [...prev, ...picked.map(p => p.uri)].slice(0, 5),
        );
      }
    } catch {
      // Picker cancelled or unavailable
    }
  };

  // Submit review to API
  const handleSubmitReview = async () => {
    if (submittingReview) return;
    if (userRating < 1) {
      setReviewError('Please select at least 1 star rating');
      return;
    }
    if (reviewComment.trim().length < 10) {
      setReviewError('Comment must be at least 10 characters');
      return;
    }
    if (reviewPhotos.length > 5) {
      setReviewError('Maximum 5 photos allowed');
      return;
    }

    setSubmittingReview(true);
    setReviewError(null);

    try {
      await submitReview({
        projectCode: displayCode,
        overallRating: userRating,
        vendorRating: userRating,
        installationQuality: userRating,
        professionalism: userRating,
        timelineRating: userRating,
        platformRating: userRating,
        comment: reviewComment.trim(),
        photos: reviewPhotos,
      });
      setReviewSubmitted(true);
      setShowReviewForm(false);
    } catch (err: unknown) {
      if (isApiError(err) && err.status === 409) {
        setReviewError('Project must be completed before submitting review');
      } else if (isApiError(err) && err.status === 403) {
        setReviewError('Edit window closed - review period ended');
      } else if (isApiError(err) || err instanceof Error) {
        setReviewError(err.message || 'Failed to submit review. Please try again.');
      } else {
        setReviewError('Failed to submit review. Please try again.');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (viewingDLPRequest) {
    return (
      <RaiseDLPServiceRequestScreen
        onBack={() => setViewingDLPRequest(false)}
        projectTitle={displayTitle}
        projectId={displayCode}
      />
    );
  }

  if (viewingRateVendor) {
    return (
      <RateVendorScreen
        onBack={() => setViewingRateVendor(false)}
        initialRating={userRating || 4}
        vendorName={detail?.vendor?.name || 'Vendor'}
        vendorCategory={detail?.systemTypeLabel || 'Solar Installation'}
        onSubmit={(rating) => {
          setUserRating(rating);
          setViewingRateVendor(false);
        }}
      />
    );
  }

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
        onRaiseDispute={() => {
          setViewingDetails(false);
          setViewingDispute(true);
        }}
      />
    );
  }

  if (viewingPhotosDocs) {
    return (
      <PhotosAndDocumentsScreen
        onBack={() => setViewingPhotosDocs(false)}
        projectTitle={displayTitle}
        projectCode={displayCode}
        onUploaded={() => refreshProject()}
      />
    );
  }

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
          <Text style={styles.headerTitle}>Project Completed</Text>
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
          <MoreHorizontal size={20} color="#141414" strokeWidth={2} />
        </Pressable>
      </View>

      {projectLoading && !detail ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : projectError && !detail ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
          <StatusBanner
            message={getProjectErrorMessage(projectError)}
            variant="error"
            onRetry={() => refreshProject()}
          />
        </View>
      ) : (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        refreshControl={
          resolvedCode ? (
            <RefreshControl
              refreshing={projectRefreshing}
              onRefresh={handleRefreshAll}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            1. HERO FULLY COMPLETED BADGE
           ================================================================== */}
        <View style={styles.heroSection}>
          <View style={styles.checkBadgeOuter}>
            <View style={styles.checkBadgeInner}>
              <Check size={38} color={GREEN} strokeWidth={3.5} />
            </View>
          </View>

          <Text style={styles.heroTitle}>Project Fully Completed</Text>
          <Text style={styles.heroSubtitle}>
            Your solar installation has been successfully configured, certified, and handed over.
          </Text>

          {/* Photos & Docs / HOTO Documents Button */}
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewingPhotosDocs(true)}
            style={({ pressed }) => [styles.photosDocsBtn, pressed && styles.pressed]}
          >
            <ImageIcon size={18} color="#141414" />
            <Text style={styles.photosDocsText}>Photos & Docs/HOTO Documents</Text>
          </Pressable>
        </View>

        {/* ==================================================================
            2. PROJECT OVERVIEW CARD
           ================================================================== */}
        <View style={styles.card}>
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewTitle}>{displayTitle}</Text>
            <Text style={styles.overviewSubtitle}>{detail?.subtitle || displayCode}</Text>
          </View>

          <View style={styles.specDivider} />

          <View style={styles.specsTable}>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>System Type</Text>
              <Text style={styles.specValue}>{detail?.systemTypeLabel || 'Solar'}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Project ID</Text>
              <Text style={styles.specValue}>{displayCode}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Project Duration</Text>
              <Text style={styles.specValue}>{detail?.durationLabel || '—'}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Completed On</Text>
              <Text style={styles.specValue}>
                {formatDate(detail?.completedAt || detail?.updatedAt)}
              </Text>
            </View>
            <View style={[styles.specRow, styles.specRowLast]}>
              <Text style={styles.specLabelTotal}>Total Project Cost</Text>
              <Text style={styles.specValueTotal}>
                {projectPayments?.formattedTotalAmount || detail?.formattedTotalAmount || '—'}
              </Text>
            </View>
          </View>
        </View>

        {/* ==================================================================
            3. MILESTONES & PAYMENTS
           ================================================================== */}
        <View style={styles.milestonesSection}>
          <Text style={styles.sectionHeading}>Milestones & Payments</Text>

          <View style={styles.milestonesList}>
            {(detail?.milestones ?? []).length === 0 ? (
              <Text style={styles.milestoneSubtitle}>No milestones recorded.</Text>
            ) : (
              (detail?.milestones ?? []).map(m => {
                const payEntry = projectPayments?.milestones.find(
                  pm => pm.milestoneId === m.id || pm.id === m.id,
                );
                const payStatus = payEntry?.status || m.paymentStatus || 'paid';
                return (
                  <View key={m.id} style={styles.milestoneItem}>
                    <View style={styles.milestoneCheckIcon}>
                      <Check size={14} color="#FFFFFF" strokeWidth={3} />
                    </View>
                    <View style={styles.milestoneDetails}>
                      <View style={styles.milestoneHeaderRow}>
                        <Text style={styles.milestoneTitle}>{m.title}</Text>
                        <StatusBadge status={payStatus} />
                      </View>
                      <Text style={styles.milestoneSubtitle}>
                        {payEntry?.paidAt
                          ? `Paid on ${formatDate(payEntry.paidAt)}`
                          : m.subtitle}
                      </Text>
                    </View>
                    <View style={styles.milestoneAmounts}>
                      <Text style={styles.milestoneAmountText}>
                        {payEntry?.formattedAmount || m.formattedAmount}
                      </Text>
                      {payEntry?.percentage || m.percentage ? (
                        <Text style={styles.milestonePercentText}>
                          {payEntry?.percentage || m.percentage}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* ==================================================================
            3B. INVOICES (PDF + GST BREAKUP)
           ================================================================== */}
        {projectInvoices.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.defectTitle}>INVOICES</Text>
            {projectInvoices.map(inv => {
              const isDownloading = downloadingInvoiceId === inv.id;
              return (
                <View key={inv.id} style={styles.invoiceRow}>
                  <View style={styles.invoiceInfoCol}>
                    <View style={styles.milestoneHeaderRow}>
                      <Text style={styles.milestoneTitle}>{inv.number}</Text>
                      <StatusBadge status={inv.status} />
                    </View>
                    <Text style={styles.milestoneSubtitle}>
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

        {/* ==================================================================
            4. DEFECT LIABILITY PERIOD CARD
           ================================================================== */}
        <View style={styles.card}>
          <View style={styles.defectHeader}>
            <View style={styles.defectIconBox}>
              <Lock size={20} color={GREEN} strokeWidth={2.4} />
            </View>
            <View style={styles.defectHeaderInfo}>
              <Text style={styles.defectTitle}>DEFECT LIABILITY PERIOD</Text>
              <Text style={styles.defectSubtitle}>
                Post-installation support for workmanship-related issues during the warranty period.
              </Text>
            </View>
          </View>

          <View style={styles.defectPeriodBox}>
            <View style={styles.defectPeriodTopRow}>
              <View style={styles.activePill}>
                <Text style={styles.activePillText}>
                  {(detail?.dlp?.status || 'ACTIVE').toUpperCase()}
                </Text>
              </View>
              <Text style={styles.periodDurationText}>
                {detail?.dlp?.durationLabel || '—'}
              </Text>
            </View>

            <View style={styles.defectPeriodBottomRow}>
              <View style={styles.defectPeriodCol}>
                <Text style={styles.defectPeriodLabel}>Valid Until</Text>
                <Text style={styles.defectPeriodValue}>
                  {formatDate(detail?.dlp?.validUntil)}
                </Text>
              </View>
              <View style={[styles.defectPeriodCol, styles.defectPeriodColRight]}>
                <Text style={styles.defectPeriodLabel}>Days Remaining</Text>
                <Text style={styles.defectPeriodValue}>
                  {typeof detail?.dlp?.daysRemaining === 'number'
                    ? `${detail.dlp.daysRemaining} days`
                    : '—'}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (onRaiseServiceRequest) {
                onRaiseServiceRequest();
              } else {
                setViewingDLPRequest(true);
              }
            }}
            style={({ pressed }) => [styles.serviceRequestRow, pressed && styles.pressed]}
          >
            <View style={styles.serviceRequestIconBox}>
              <FileText size={18} color="#141414" strokeWidth={2} />
            </View>
            <View style={styles.serviceRequestInfo}>
              <Text style={styles.serviceRequestTitle}>Raise Service Request</Text>
              <Text style={styles.serviceRequestSub}>Report installation or workmanship issues</Text>
            </View>
            <ArrowRight size={18} color="#141414" strokeWidth={2} />
          </Pressable>
        </View>

        {/* ==================================================================
            5. INSTALLED BY VENDOR CARD & REVIEW FORM
           ================================================================== */}
        <View style={styles.installedBySection}>
          <Text style={styles.installedByHeading}>INSTALLED BY</Text>

          <View style={styles.card}>
            {detail?.vendor ? (
              <>
                <View style={styles.vendorRow}>
                  <View style={styles.vendorAvatar}>
                    <Text style={styles.vendorAvatarText}>
                      {detail.vendor.monogram}
                    </Text>
                  </View>
                  <View style={styles.vendorInfo}>
                    <Text style={styles.vendorName}>{detail.vendor.name}</Text>
                    <View style={styles.vendorRatingRow}>
                      {detail.vendor.rating !== null ? (
                        <>
                          <Text style={styles.vendorStarText}>
                            ★ {detail.vendor.rating.toFixed(1)}
                          </Text>
                          <Text style={styles.vendorDot}>•</Text>
                        </>
                      ) : null}
                      {detail.vendor.verified ? (
                        <View style={styles.verifiedBadge}>
                          <Text style={styles.verifiedBadgeText}>Verified Vendor</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => onViewVendorProfile?.(detail.vendor?.id)}
                  style={({ pressed }) => [styles.viewVendorBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.viewVendorBtnText}>View Vendor Profile</Text>
                </Pressable>

                <View style={styles.specDivider} />
              </>
            ) : null}

            {/* Review Section */}
            <View style={styles.feedbackSection}>
              <Text style={styles.feedbackHeading}>HOW WAS YOUR EXPERIENCE?</Text>
              <Text style={styles.feedbackSub}>
                Your feedback helps us improve the solar marketplace.
              </Text>

              {/* Show review status */}
              {reviewsLoaded ? (
                <View style={styles.reviewStatus}>
                  {reviewSubmitted ? (
                    <View style={styles.reviewSuccess}>
                      <Text style={styles.successText}>
                        Review submitted successfully! Thank you for your feedback.
                      </Text>
                    </View>
                  ) : (
                    <View>
                      {/* Submit Review Button - only show if not already submitted */}
                      {!reviewSubmitted && (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => setShowReviewForm(true)}
                          style={styles.submitReviewBtn}
                        >
                          <Text style={styles.submitReviewBtnText}>
                            Submit Review
                          </Text>
                        </Pressable>
                      )}

                      {reviewError && (
                        <Text style={styles.errorText}>
                          {reviewError}
                        </Text>
                      )}

                      {/* Show average rating if reviews exist */}
                      {averageRating > 0 && (
                        <View style={styles.averageRating}>
                          <Text style={styles.averageRatingText}>
                            Average rating: {averageRating}★
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              ) : (
                <Text style={styles.loadingText}>Loading reviews...</Text>
              )}

              {/* Review Form Sheet */}
              {showReviewForm && (
                <View style={styles.reviewFormSheet}>
                  <View style={styles.reviewFormHeader}>
                    <Text style={styles.reviewFormTitle}>Submit Your Review</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Close review form"
                      onPress={() => setShowReviewForm(false)}
                      style={styles.closeReviewBtn}
                    >
                      <X size={18} color="#787A76" strokeWidth={2} />
                    </Pressable>
                  </View>

                  <View style={styles.reviewFormBody}>
                    {/* Star Rating */}
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((starIndex) => {
                        const filled = userRating >= starIndex;
                        return (
                          <Pressable
                            key={starIndex}
                            accessibilityRole="button"
                            accessibilityLabel={`Rate ${starIndex} stars`}
                            onPress={() => setUserRating(starIndex)}
                            style={styles.starTouch}
                          >
                            <Star
                              size={28}
                              color={filled ? '#F7B53A' : '#D1D5DB'}
                              fill={filled ? '#F7B53A' : 'none'}
                              strokeWidth={1.8}
                            />
                          </Pressable>
                        );
                      })}
                    </View>

                    {/* Comment Text Input */}
                    <View>
                      <TextInput
                        style={styles.commentInput}
                        multiline
                        numberOfLines={3}
                        placeholder="Write your review (at least 10 characters)..."
                        placeholderTextColor={MUTED}
                        value={reviewComment}
                        onChangeText={setReviewComment}
                        maxLength={500}
                        textAlignVertical="top"
                        keyboardType="default"
                      />
                      <Text style={styles.commentCounter}>
                        {reviewComment.length}/500
                      </Text>
                    </View>

                    {/* Photos Selection */}
                    <View style={styles.photoSelection}>
                      <Text style={styles.photoLabel}>Add photos (max 5)</Text>
                      <Pressable
                        accessibilityRole="button"
                        onPress={handlePickReviewPhotos}
                      >
                        <Text style={styles.addPhotoText}>Add Photos</Text>
                      </Pressable>
                      {reviewPhotos.length > 0 && (
                        <View style={styles.selectedPhotos}>
                          {reviewPhotos.slice(0, 5).map((_, idx) => (
                            <View key={idx} style={styles.selectedPhotoItem}>
                              <ImageIcon size={16} color="#007E3E" />
                              <Text style={styles.selectedPhotoText}>•</Text>
                            </View>
                          ))}
                        </View>
                      )}
                      {reviewPhotos.length >= 5 && (
                        <Text style={styles.photoMaxText}>
                          Max 5 photos
                        </Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.reviewFormActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={handleSubmitReview}
                      style={[
                        styles.submitBtn,
                        (submittingReview ||
                          userRating < 1 ||
                          reviewComment.trim().length < 10 ||
                          reviewPhotos.length > 5) &&
                          styles.pressed,
                      ]}
                      disabled={
                        submittingReview ||
                        userRating < 1 ||
                        reviewComment.trim().length < 10 ||
                        reviewPhotos.length > 5
                      }
                    >
                      {submittingReview ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.submitBtnText}>
                          {reviewSubmitted ? 'Submitted' : 'Submit Review'}
                        </Text>
                      )}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Cancel"
                      onPress={() => setShowReviewForm(false)}
                      style={styles.cancelBtn}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
      )}

      {/* More Options Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        onViewProjectDetails={() => setViewingDetails(true)}
        showDispute={false}
        onNeedHelp={() => setMoreMenuOpen(false)}
        showHomeIndicator={false}
      />

      {/* Review Form Overlay (when showing) */}
      {showReviewForm && (
        <Pressable
          accessibilityLabel="Close review overlay"
          style={styles.reviewFormOverlay}
          onPress={() => setShowReviewForm(false)}
        />
      )}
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

  /* Header */
  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 12,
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
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_TITLE,
    textAlign: 'left',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'left',
    includeFontPadding: false,
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
    paddingHorizontal: 16,
    gap: 20,
  },

  /* Hero Section */
  heroSection: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
  },
  checkBadgeOuter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  checkBadgeInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: INK,
    textAlign: 'center',
    includeFontPadding: false,
  },
  heroSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'center',
    maxWidth: 320,
    includeFontPadding: false,
  },
  photosDocsBtn: {
    width: '100%',
    maxWidth: 342,
    height: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E5E0',
    borderRadius: 30,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  photosDocsText: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },

  /* Card */
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  overviewHeader: {
    gap: 4,
  },
  overviewTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },
  overviewSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },
  specDivider: {
    height: 1,
    backgroundColor: '#F5F5F5',
  },
  specsTable: {
    gap: 10,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F9F9F9',
  },
  specRowLast: {
    borderBottomWidth: 0,
    paddingTop: 8,
  },
  specLabel: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },
  specValue: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  specLabelTotal: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },
  specValueTotal: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },

  /* Milestones */
  milestonesSection: {
    gap: 12,
  },
  sectionHeading: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: -0.3,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestonesList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    gap: 16,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  milestoneCheckIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  milestoneDetails: {
    flex: 1,
    gap: 2,
  },
  milestoneTitle: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: -0.28,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestoneSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16.8,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },
  milestoneHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  invoiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 8,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F2',
  },
  invoiceInfoCol: {
    flex: 1,
    gap: 3,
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
  milestoneAmounts: {
    alignItems: 'flex-end',
    gap: 2,
  },
  milestoneAmountText: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestonePercentText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: MUTED,
  },

  /* Defect Liability Period */
  defectHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  defectIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  defectHeaderInfo: {
    flex: 1,
    gap: 3,
  },
  defectTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  defectSubtitle: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },
  defectPeriodBox: {
    width: '100%',
    minHeight: 109,
    backgroundColor: '#F5F4F0',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    opacity: 1,
  },
  defectPeriodTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activePill: {
    minWidth: 67,
    height: 28,
    backgroundColor: '#E5F1EB',
    borderRadius: 100,
    paddingTop: 6,
    paddingRight: 12,
    paddingBottom: 6,
    paddingLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  activePillText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: GREEN,
    letterSpacing: 0.5,
  },
  periodDurationText: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#787A76',
    includeFontPadding: false,
  },
  defectPeriodBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  defectPeriodCol: {
    gap: 3,
  },
  defectPeriodColRight: {
    alignItems: 'flex-end',
  },
  defectPeriodLabel: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#787A76',
    includeFontPadding: false,
  },
  defectPeriodValue: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },
  serviceRequestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 4,
  },
  serviceRequestIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
  },
  serviceRequestInfo: {
    flex: 1,
    gap: 6,
  },
  serviceRequestTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: Platform.select<'700' | undefined>({
      ios: '700',
      default: undefined,
    }),
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  serviceRequestSub: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },

  /* Installed by Section */
  installedBySection: {
    gap: 12,
  },
  installedByHeading: {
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
  vendorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorAvatarText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: GREEN,
  },
  vendorInfo: {
    flex: 1,
    gap: 3,
  },
  vendorName: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },
  vendorRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vendorStarText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#D97706',
  },
  vendorDot: {
    color: MUTED,
    fontSize: 12,
  },
  verifiedBadge: {
    backgroundColor: '#E2F5E8',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  verifiedBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    color: GREEN,
  },
  viewVendorBtn: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewVendorBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
  },

  /* Feedback/Review Section */
  feedbackSection: {
    gap: 6,
  },
  feedbackHeading: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: INK,
    includeFontPadding: false,
  },
  feedbackSub: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 0,
    color: MUTED,
    includeFontPadding: false,
  },

  /* Stars Rating */
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  starTouch: {
    padding: 2,
  },

  /* Review Form */
  reviewFormSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  reviewFormHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  reviewFormTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: INK,
    includeFontPadding: false,
  },
  closeReviewBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  xCloseContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  xCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Review Form Body */
  reviewFormBody: {
    gap: 16,
  },
  starsRowInForm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  commentInput: {
    height: 100,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    backgroundColor: '#F9F9F9',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    justifyContent: 'space-between',
  },
  commentCounter: {
    color: '#787A76',
    fontSize: 12,
    fontFamily: 'Manrope',
  },

  /* Photo Selection */
  photoSelection: {
    gap: 8,
  },
  photoLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: MUTED,
  },
  addPhotoText: {
    color: '#007E3E',
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
  },
  selectedPhotos: {
    flexDirection: 'row',
    gap: 4,
  },
  selectedPhotoItem: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedPhotoText: {
    color: '#007E3E',
    fontSize: 12,
  },

  /* Review Form Actions */
  reviewFormActions: {
    marginTop: 20,
    gap: 12,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  submitBtn: {
    width: 140,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#007E3E',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  submitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    color: '#FFFFFF',
  },
  cancelBtn: {
    width: 140,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  cancelBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    color: '#141414',
  },

  /* Review Status */
  reviewStatus: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F5F4F0',
    borderRadius: 12,
  },
  reviewSuccess: {
    padding: 16,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    marginBottom: 12,
  },
  successText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontSize: 14,
    marginTop: 8,
  },
  averageRating: {
    marginTop: 12,
    alignItems: 'center',
  },
  averageRatingText: {
    color: '#F7B53A',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
  },
  loadingText: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 13,
    marginTop: 8,
  },
  submitReviewBtn: {
    marginTop: 8,
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  submitReviewBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
  },
  photoMaxText: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 11,
  },

  /* Overlay */
  reviewFormOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

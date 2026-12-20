import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  Award,
  Check,
  MapPin,
  Share2,
  Shield,
  Star,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CustomerBidItem,
  CustomerVendorProfile,
  CustomerVendorReview,
  getCustomerBidErrorMessage,
  getVendorProfile,
  getVendorReviews,
  requestInfo,
} from '../../../../api/bids';
import { useMutation } from '../../../../hooks/useMutation';
import { formatDate } from '../../../../utils/format';
import AuthImage from '../../../components/common/AuthImage';
import StatusBanner from '../../../components/common/StatusBanner';
import { RequestInfoModal } from './CustomerBidModals';
import { BidItem } from './UnlockBidsScreen';

const GREEN = '#007E3E';
const BLACK = '#000000';
const MUTED = '#787A76';
const CARD_BG = '#FFFFFF';
const BORDER_COLOR = '#F0F0F0';
const GOLD = '#F7B53A';
const NAVY = '#153B73';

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

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

export type ReviewItem = {
  id: string;
  name: string;
  initials: string;
  timeAgo: string;
  rating: number;
  comment: string;
};

type ProfileScreenProps = {
  vendor?: BidItem | null;
  vendorId?: string;
  onBack?: () => void;
  onShare?: () => void;
  onRaiseQuestion?: () => void;
  onFinalize?: () => void;
};

export default function ProfileScreen({
  vendor,
  vendorId: propVendorId,
  onBack,
  onShare,
  onRaiseQuestion,
  onFinalize,
}: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const resolvedVendorId = propVendorId || vendor?.vendorId || '';

  const [profile, setProfile] = useState<CustomerVendorProfile | null>(null);
  const [reviews, setReviews] = useState<CustomerVendorReview[]>([]);
  const [reviewsAvg, setReviewsAvg] = useState<number | null>(null);
  const [reviewsTotal, setReviewsTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(resolvedVendorId));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoSuccess, setInfoSuccess] = useState<string | null>(null);
  const [infoError, setInfoError] = useState<string | null>(null);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const loadVendorData = useCallback(
    async (isRefresh = false, signal?: AbortSignal) => {
      if (!resolvedVendorId) {
        setLoading(false);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const [profRes, revRes] = await Promise.all([
          getVendorProfile(resolvedVendorId, signal),
          getVendorReviews(resolvedVendorId, signal).catch(() => null),
        ]);
        if (!signal?.aborted) {
          setProfile(profRes);
          if (revRes) {
            setReviews(revRes.reviews);
            setReviewsAvg(revRes.averageRating);
            setReviewsTotal(revRes.totalReviews);
          }
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(getCustomerBidErrorMessage(err));
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [resolvedVendorId],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadVendorData(false, controller.signal);
    return () => controller.abort();
  }, [loadVendorData]);

  const infoMutation = useMutation(
    async (message: string) => {
      if (!vendor?.id) {
        throw new Error('Select a bid to send a question.');
      }
      return requestInfo(vendor.id, message);
    },
    {
      onSuccess: () => {
        setInfoOpen(false);
        setInfoError(null);
        setInfoSuccess('Question sent to vendor.');
      },
      onError: err => {
        setInfoError(getCustomerBidErrorMessage(err));
      },
    },
  );

  const vendorName =
    profile?.vendorName || vendor?.vendorName || 'Vendor Profile';
  const monogram = profile?.monogram || vendor?.monogram || 'V';
  const rating =
    reviewsAvg ?? profile?.rating ?? vendor?.rating ?? 0;
  const reviewCount =
    reviewsTotal ?? profile?.reviewsCount ?? vendor?.reviewsCount ?? 0;
  const experienceYears =
    profile?.experienceYears ?? vendor?.experienceYears ?? null;
  const completedProjects =
    profile?.completedProjects ?? vendor?.completedProjects ?? null;
  const financeOpen =
    profile?.financingAssist !== undefined && profile?.financingAssist !== null
      ? profile.financingAssist
      : vendor?.emiAvailable;
  const locationText =
    profile?.location ||
    profile?.address ||
    [profile?.city, profile?.state].filter(Boolean).join(', ') ||
    '';

  const ratingBreakdown = useMemo(() => {
    const total = reviews.length;
    return [5, 4, 3, 2, 1].map(stars => {
      if (total === 0) {
        return { stars, pct: '0%', widthPct: 0 };
      }
      const count = reviews.filter(r => Math.round(r.rating) === stars).length;
      const pctNum = Math.round((count / total) * 100);
      return { stars, pct: `${pctNum}%`, widthPct: pctNum };
    });
  }, [reviews]);

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 3);

  const modalBidRef = useMemo<CustomerBidItem | null>(
    () =>
      vendor
        ? {
            id: vendor.id,
            requirementId: vendor.requirementId ?? '',
            vendorId: resolvedVendorId,
            rank: vendor.rank ?? null,
            masked: false,
            shortlisted: Boolean(vendor.shortlisted),
            rejected: false,
            vendorName,
            monogram,
            rating,
            reviewsCount: reviewCount,
            completedProjects,
            experienceYears,
            totalPrice: vendor.totalPrice ?? null,
            formattedPrice: vendor.price || null,
            subsidyEstimate: null,
            formattedSubsidy: vendor.subsidyEstimate || null,
            paymentTerms: vendor.paymentTerms ?? null,
            warranty: vendor.warrantyDetail ?? null,
            warrantyLabel: vendor.warranty || null,
            installTimelineDays: null,
            installTimeLabel: vendor.installTime || null,
            panelBrand: vendor.panel || null,
            inverterBrand: vendor.inverter || null,
            cableBrand: vendor.cable || null,
            batteryBrand: vendor.battery ?? null,
            specs: vendor.specs ?? null,
            financingAssist: vendor.emiAvailable ?? null,
            items: vendor.items ?? [],
            documents: vendor.documents ?? [],
            isAmc: false,
            monthlyPayment: null,
            fullPayment: null,
            totalVisits: null,
            coverage: null,
            status: 'live',
            createdAt: null,
            updatedAt: null,
          }
        : null,
    [
      completedProjects,
      experienceYears,
      monogram,
      rating,
      resolvedVendorId,
      reviewCount,
      vendor,
      vendorName,
    ],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        refreshControl={
          resolvedVendorId ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadVendorData(true)}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Hero Header */}
        <View style={[styles.darkHeader, { paddingTop: insets.top + 10 }]}>
          {/* Top navigation row */}
          <View style={styles.topNavRow}>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onBack}
              style={({ pressed }) => [styles.iconCircle, pressed && styles.pressed]}
            >
              <ArrowLeft size={14} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>

            <Text style={styles.headerTitle}>Vendor Profile</Text>

            <Pressable
              accessibilityLabel="Share profile"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onShare}
              style={({ pressed }) => [styles.iconCircle, pressed && styles.pressed]}
            >
              <Share2 size={14} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Large Avatar Monogram Frame & Circle */}
          <View style={styles.avatarWrap}>
            <View style={styles.avatarWhiteRing}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{monogram}</Text>
              </View>
            </View>
          </View>

          {/* Vendor Name + Verified Badge */}
          <View style={styles.nameRow}>
            <Text style={styles.vendorName}>{vendorName}</Text>
            {profile?.verified !== false ? (
              <View style={styles.verifiedBadge}>
                <Check size={11} color="#FFFFFF" strokeWidth={3} />
                <Text style={styles.verifiedText}>VERIFIED</Text>
              </View>
            ) : null}
          </View>

          {/* Location */}
          {locationText ? (
            <View style={styles.locationRow}>
              <MapPin size={12} color="#007E3E" strokeWidth={2} />
              <Text style={styles.locationText}>{locationText}</Text>
            </View>
          ) : null}

          {/* Rating Pill */}
          <View style={styles.ratingPill}>
            <Star size={14} color={GOLD} fill={GOLD} strokeWidth={2} />
            <Text style={styles.ratingScore}>
              {rating > 0 ? rating.toFixed(1) : '—'}
            </Text>
            <Text style={styles.ratingCount}>({reviewCount} reviews)</Text>
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.body}>
          {loading && !profile ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={GREEN} />
            </View>
          ) : null}

          {error ? (
            <StatusBanner
              message={error}
              variant="error"
              onRetry={() => loadVendorData(false)}
            />
          ) : null}

          {infoSuccess ? (
            <StatusBanner
              message={infoSuccess}
              variant="success"
              onDismiss={() => setInfoSuccess(null)}
            />
          ) : null}

          {/* 3 Metric Cards */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Award size={20} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.metricValue}>
                {experienceYears !== null ? `${experienceYears}+ Yrs` : '—'}
              </Text>
              <Text style={styles.metricLabel}>Experience</Text>
            </View>

            <View style={styles.metricCard}>
              <Zap size={20} color={GOLD} strokeWidth={2.2} />
              <Text style={styles.metricValue}>
                {completedProjects !== null ? `${completedProjects}` : '—'}
              </Text>
              <Text style={styles.metricLabel}>Projects Done</Text>
            </View>

            <View style={styles.metricCard}>
              <Shield size={20} color={NAVY} strokeWidth={2.2} />
              <Text style={styles.metricValue}>
                {financeOpen === undefined || financeOpen === null
                  ? '—'
                  : financeOpen
                    ? 'Yes'
                    : 'No'}
              </Text>
              <Text style={styles.metricLabel}>Finance Open</Text>
            </View>
          </View>

          {/* Certifications Card */}
          {profile?.certifications && profile.certifications.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>CERTIFICATIONS</Text>
              <View style={styles.certPillsRow}>
                {profile.certifications.map(cert => (
                  <View key={cert} style={styles.certPill}>
                    <View style={styles.certDot} />
                    <Text style={styles.certText}>{cert}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Customer Reviews & Breakdown Card */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionTitle}>CUSTOMER REVIEWS</Text>
              <Text style={styles.reviewScoreHeader}>
                {rating > 0 ? `${rating.toFixed(1)} / 5` : 'No ratings yet'}
              </Text>
            </View>

            <Text style={styles.ratingBreakdownSubtitle}>Rating Breakdown</Text>

            {/* Progress Bars for Stars */}
            <View style={styles.breakdownList}>
              {ratingBreakdown.map(item => (
                <View key={item.stars} style={styles.breakdownRow}>
                  <Text style={styles.starLabel}>{item.stars} star</Text>
                  <View style={styles.miniStarsRow}>
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        size={14}
                        color={s <= item.stars ? GOLD : '#E0E0E0'}
                        fill={s <= item.stars ? GOLD : '#E0E0E0'}
                        strokeWidth={1}
                      />
                    ))}
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${item.widthPct}%` },
                      ]}
                    />
                  </View>

                  <Text style={styles.pctLabel}>{item.pct}</Text>
                </View>
              ))}
            </View>

            {/* Individual Reviews Section */}
            <View style={styles.reviewListHeader}>
              <Text style={styles.reviewsTitle}>
                REVIEWS ({reviewCount})
              </Text>
              {reviews.length > 3 ? (
                <Pressable
                  hitSlop={8}
                  onPress={() => setShowAllReviews(prev => !prev)}
                >
                  <Text style={styles.seeAllText}>
                    {showAllReviews ? 'Show less' : 'See all'}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {visibleReviews.length === 0 ? (
              <Text style={styles.emptyReviewsText}>No reviews yet.</Text>
            ) : (
              <View style={styles.reviewsWrapper}>
                {visibleReviews.map(rev => (
                  <View key={rev.id} style={styles.reviewItemCard}>
                    <View style={styles.reviewItemTop}>
                      <View style={styles.reviewerAvatar}>
                        <Text style={styles.reviewerInitials}>
                          {rev.initials}
                        </Text>
                      </View>

                      <View style={styles.reviewerInfo}>
                        <Text style={styles.reviewerName}>
                          {rev.authorName}
                        </Text>
                        <Text style={styles.reviewTime}>
                          {rev.createdAt ? formatDate(rev.createdAt) : ''}
                        </Text>
                      </View>

                      <View style={styles.reviewStars}>
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star
                            key={s}
                            size={14}
                            color={s <= rev.rating ? GOLD : '#D1D5DB'}
                            fill={s <= rev.rating ? GOLD : '#D1D5DB'}
                            strokeWidth={1}
                          />
                        ))}
                      </View>
                    </View>

                    {rev.comment ? (
                      <Text style={styles.reviewComment}>
                        &ldquo;{rev.comment}&rdquo;
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Project Gallery Card */}
          {profile?.galleryImages && profile.galleryImages.length > 0 ? (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.sectionTitle}>PROJECT GALLERY</Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryRow}
              >
                {profile.galleryImages.map((imgUri, idx) => (
                  <View key={`${imgUri}-${idx}`} style={styles.galleryImageWrap}>
                    <AuthImage
                      source={{ uri: imgUri }}
                      style={styles.galleryImage}
                      resizeMode="cover"
                    />
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Service Location Card */}
          {profile?.serviceLocations && profile.serviceLocations.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>SERVICE LOCATION</Text>
              <View style={styles.locationsList}>
                {profile.serviceLocations.map(loc => (
                  <Text key={loc} style={styles.locationBullet}>
                    •  {loc}
                  </Text>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Buttons */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (vendor?.id) {
              setInfoError(null);
              setInfoOpen(true);
            } else {
              onRaiseQuestion?.();
            }
          }}
          style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}
        >
          <Text style={styles.outlineText}>Raise a Question</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onFinalize}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryText}>Finalize Vendor</Text>
        </Pressable>
      </View>

      <RequestInfoModal
        visible={infoOpen}
        bid={modalBidRef}
        sending={infoMutation.loading}
        error={infoError}
        onClose={() => {
          if (!infoMutation.loading) setInfoOpen(false);
        }}
        onSubmit={async msg => {
          const res = await infoMutation.mutate(msg);
          return Boolean(res?.sent);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F9FA' },
  pressed: { opacity: 0.85 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 110 },

  /* Dark Header */
  darkHeader: {
    backgroundColor: '#141414',
    paddingHorizontal: 16,
    paddingBottom: 24,
    alignItems: 'center',
  },
  topNavRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 34,
    padding: 10,
    opacity: 1,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Avatar Frame & Circle */
  avatarWrap: {
    width: 86,
    height: 86,
    borderRadius: 100,
    padding: 3,
    opacity: 1,
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarWhiteRing: {
    width: 80,
    height: 80,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 100,
    opacity: 1,
    backgroundColor: '#007E3E1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: GREEN,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    includeFontPadding: false,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  vendorName: {
    color: '#FFFFFF',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    height: 18,
    borderRadius: 100,
    gap: 3,
    paddingTop: 2,
    paddingBottom: 2,
    paddingLeft: 8,
    paddingRight: 8,
    backgroundColor: '#007E3E',
  },
  verifiedText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    includeFontPadding: false,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 18,
    gap: 4,
    opacity: 1,
    marginBottom: 14,
  },
  locationText: {
    color: '#FFFFFF',
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 31,
    borderRadius: 100,
    gap: 6,
    paddingTop: 6,
    paddingBottom: 6,
    paddingLeft: 12,
    paddingRight: 12,
    backgroundColor: '#FFFFFF1A',
  },
  ratingScore: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    includeFontPadding: false,
  },
  ratingCount: {
    color: '#9E9E9E',
    fontFamily: MANROPE_REGULAR_FONT,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 14,
    includeFontPadding: false,
  },

  /* Body */
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },

  /* 3 Metric Cards (Centered) */
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: CARD_BG,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  metricValue: {
    color: BLACK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    marginTop: 4,
    includeFontPadding: false,
  },
  metricLabel: {
    color: MUTED,
    fontFamily: MANROPE_MEDIUM_FONT,
    fontSize: 11,
    fontWeight: '500',
    includeFontPadding: false,
  },

  /* Generic Card Container */
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: BLACK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  reviewScoreHeader: {
    color: BLACK,
    fontFamily: MANROPE_BOLD_FONT,
    fontSize: 13,
    fontWeight: '700',
  },
  ratingBreakdownSubtitle: {
    color: BLACK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 1.8,
    marginTop: -4,
    includeFontPadding: false,
  },

  /* Certifications */
  certPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  certPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EAF6EE',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  certDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
  },
  certText: {
    color: '#007E3E',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Rating Breakdown */
  breakdownList: {
    gap: 7,
    marginTop: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starLabel: {
    width: 44,
    color: '#111827',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  miniStarsRow: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
    width: 78,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GOLD,
    borderRadius: 4,
  },
  pctLabel: {
    width: 32,
    textAlign: 'right',
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Individual Reviews */
  reviewListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  reviewsTitle: {
    color: BLACK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  seeAllText: {
    color: MUTED,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  reviewsWrapper: {
    gap: 10,
  },
  reviewItemCard: {
    minHeight: 129,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    opacity: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  reviewItemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewerInitials: {
    color: '#374151',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  reviewerInfo: {
    flex: 1,
    gap: 6,
  },
  reviewerName: {
    color: BLACK,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  reviewTime: {
    color: '#787A76',
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  reviewStars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewComment: {
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Gallery */
  galleryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  galleryImageWrap: {
    width: 102,
    height: 94.67,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    opacity: 1,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },

  /* Service Locations */
  locationsList: {
    gap: 4,
  },
  locationBullet: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Bottom Sticky Bar */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingHorizontal: 24,
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  outlineButton: {
    width: 156.5,
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  primaryButton: {
    width: 156.5,
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  loadingBox: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyReviewsText: {
    fontSize: 13,
    color: MUTED,
    fontStyle: 'italic',
  },
});

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Star } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getVendorOwnReviews, getVendorReviews } from '../../../api/reviews';
import { isApiError } from '../../../api/errors';
import StatusBanner from '../../components/common/StatusBanner';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const STAR_GOLD = '#FFCA0B';
const STAR_GOLD_REFERENCE = '#F7B53A';
const STAR_EMPTY = '#D9D9D9';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | '800' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'700' | '800' | undefined>({
  ios: '700',
  default: undefined,
});

type ReviewItem = {
  id: string;
  initials: string;
  name: string;
  service: string;
  text: string;
  rating: number;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function normalizeReview(raw: unknown, idx: number): ReviewItem {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const name =
    (typeof rec.name === 'string' && rec.name.trim()) ||
    (typeof rec.customerName === 'string' && rec.customerName.trim()) ||
    (typeof rec.vendorName === 'string' && rec.vendorName.trim()) ||
    'Customer';
  const initials =
    (typeof rec.initials === 'string' && rec.initials.trim()) ||
    getInitials(name);
  const service =
    (typeof rec.service === 'string' && rec.service.trim()) ||
    (typeof rec.projectCode === 'string' && rec.projectCode.trim()) ||
    'Residential Solar Panel Installation';
  const text =
    (typeof rec.text === 'string' && rec.text.trim()) ||
    (typeof rec.comment === 'string' && rec.comment.trim()) ||
    'No review text available';
  const ratingRaw =
    rec.rating ?? rec.overallRating ?? rec.vendorRating ?? 0;
  const rating =
    typeof ratingRaw === 'number' && !Number.isNaN(ratingRaw) ? ratingRaw : 0;

  return {
    id: String(rec.id ?? `review-${idx}`),
    initials,
    name,
    service,
    text,
    rating,
  };
}

type StarRatingProps = {
  rating: number;
  size: number;
  gap: number;
  filledColor?: string;
  showBorder?: boolean;
};

function StarRating({
  rating,
  size,
  gap,
  filledColor = STAR_GOLD,
  showBorder = false,
}: StarRatingProps) {
  return (
    <View style={[styles.starsRow, { gap }]}>
      {[1, 2, 3, 4, 5].map((index) => {
        const isFilled = index <= rating;
        return (
          <Star
            key={index}
            size={size}
            color={isFilled ? filledColor : STAR_EMPTY}
            fill={isFilled ? filledColor : 'transparent'}
            strokeWidth={showBorder ? 1 : 1.5}
          />
        );
      })}
    </View>
  );
}

export type VendorMyReviewsScreenProps = {
  onBack?: () => void;
  vendorId?: string;
};

export default function VendorMyReviewsScreen({
  onBack,
  vendorId,
}: VendorMyReviewsScreenProps) {
  const insets = useSafeAreaInsets();

  const [ownReviews, setOwnReviews] = useState<ReviewItem[]>([]);
  const [ownReviewsLoading, setOwnReviewsLoading] = useState(true);
  const [ownReviewsError, setOwnReviewsError] = useState<string | null>(null);
  const [vendorReviews, setVendorReviews] = useState<ReviewItem[]>([]);
  const [vendorReviewsLoading, setVendorReviewsLoading] = useState(true);
  const [vendorReviewsError, setVendorReviewsError] = useState<string | null>(
    null,
  );

  const fetchOwnReviews = useCallback(async () => {
    setOwnReviewsLoading(true);
    setOwnReviewsError(null);
    try {
      const result = await getVendorOwnReviews();
      const rawList = Array.isArray(result?.reviews) ? result.reviews : [];
      setOwnReviews(rawList.map(normalizeReview));
    } catch (err) {
      const msg = isApiError(err)
        ? err.message
        : err instanceof Error
          ? err.message
          : 'Failed to load reviews';
      setOwnReviewsError(msg);
    } finally {
      setOwnReviewsLoading(false);
    }
  }, []);

  const fetchVendorReviews = useCallback(async () => {
    if (!vendorId) {
      setVendorReviewsLoading(false);
      return;
    }
    setVendorReviewsLoading(true);
    setVendorReviewsError(null);
    try {
      const result = await getVendorReviews(vendorId);
      const rawList = Array.isArray(result?.reviews) ? result.reviews : [];
      setVendorReviews(rawList.map(normalizeReview));
    } catch (err) {
      const msg = isApiError(err)
        ? err.message
        : err instanceof Error
          ? err.message
          : 'Failed to load reviews';
      setVendorReviewsError(msg);
    } finally {
      setVendorReviewsLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchOwnReviews();
  }, [fetchOwnReviews]);

  useEffect(() => {
    fetchVendorReviews();
  }, [fetchVendorReviews]);

  const displayedReviews = vendorId ? vendorReviews : ownReviews;
  const activeError = ownReviewsError || vendorReviewsError;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER (background #111111) — same header block as every
             other vendor screen, only the title text changes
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

        <Text style={styles.headerTitle}>My Reviews</Text>
      </View>

      {ownReviewsLoading && vendorReviewsLoading ? (
        <View style={styles.loadingPlaceholder}>
          <ActivityIndicator size="small" color={GREEN} />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {activeError ? (
            <StatusBanner
              message={activeError}
              variant="error"
              onRetry={() => {
                fetchOwnReviews();
                fetchVendorReviews();
              }}
            />
          ) : null}

          {/* ==================================================================
              2. OUR REVIEWS CARD
                 width 342 / radius 16 / border 1px #E5E5E5 / padding 18 / gap 14
                 shadow 0 8 24 #1B7A3D0A
             ================================================================== */}
          <View style={styles.ratingsCard}>
            <View style={styles.ratingsCardHead}>
              <Text style={styles.ratingsCardLabel}>Our Reviews</Text>
            </View>

            <View style={styles.ratingsDivider} />

            <View style={styles.ratingsList}>
              {ownReviews.length > 0 ? (
                ownReviews.map((row, index) => {
                  const rating = row.rating || 0;
                  return (
                    <React.Fragment key={row.id}>
                      <View style={styles.ratingsRow}>
                        <Text style={styles.ratingsStarLabel}>{rating}</Text>
                        <StarRating rating={rating} size={20} gap={2} />
                        <View style={styles.ratingsSpacer} />
                        <Text style={styles.ratingsCount}>
                          {row.initials || '0'}
                        </Text>
                      </View>
                      {index < ownReviews.length - 1 ? (
                        <View style={styles.ratingsRowDivider} />
                      ) : null}
                    </React.Fragment>
                  );
                })
              ) : (
                <Text style={styles.noReviewsText}>No reviews yet</Text>
              )}
            </View>
          </View>

          {/* ==================================================================
              3. ALL REVIEWS
             ================================================================== */}
          <Text style={styles.allReviewsHeading}>All reviews</Text>

          <View style={styles.reviewsList}>
            {displayedReviews.length > 0 ? (
              displayedReviews.map((review) => {
                return (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeaderRow}>
                      <View style={styles.avatarBox}>
                        <Text style={styles.avatarInitials}>
                          {review.initials || 'AS'}
                        </Text>
                      </View>

                      <View style={styles.reviewHeaderCopy}>
                        <Text style={styles.reviewName} numberOfLines={1}>
                          {review.name || 'Customer Name'}
                        </Text>
                        <Text style={styles.reviewService} numberOfLines={1}>
                          {review.service || 'Residential Solar Panel Installation'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.reviewDivider} />

                    <Text style={styles.reviewText} numberOfLines={3}>
                      {review.text || 'No review text available'}
                    </Text>

                    <StarRating
                      rating={review.rating || 0}
                      size={14}
                      gap={4}
                      filledColor={STAR_GOLD_REFERENCE}
                      showBorder
                    />
                  </View>
                );
              })
            ) : (
              <Text style={styles.noReviewsText}>No reviews yet</Text>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 10,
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
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 16,
  },

  /* ---------- Our Reviews card ---------- */
  ratingsCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 18,
    gap: 12,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04, // #1B7A3D0A
    shadowRadius: 24,
    elevation: 3,
  },
  ratingsCardLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.5,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  ratingsCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingsDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  ratingsList: {
    gap: 10,
  },
  ratingsRowDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  ratingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingsStarLabel: {
    width: 12,
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  ratingsSpacer: {
    flex: 1,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingsCount: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },

  /* ---------- All reviews ---------- */
  allReviewsHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: INK_DARK,
    includeFontPadding: false,
  },
  reviewsList: {
    gap: 12,
  },
  reviewCard: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 16,
    gap: 12,
    minHeight: 202,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: '#007E3E',
    includeFontPadding: false,
  },
  reviewHeaderCopy: {
    flex: 1,
    gap: 4,
  },
  reviewName: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: -0.5,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  reviewService: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  reviewDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  reviewText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },

  /* Helper styles */
  loadingPlaceholder: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'Manrope',
    color: MUTED_GRAY,
    textAlign: 'center',
  },
  noReviewsText: {
    padding: 24,
    textAlign: 'center',
    color: MUTED_GRAY,
    fontFamily: 'Manrope',
    fontSize: 14,
  },
});

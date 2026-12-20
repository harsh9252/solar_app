import React, { useRef, useState } from 'react';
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
import {
  ArrowLeft,
  Check,
  Clock,
  CreditCard,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { finalizeBid, getCustomerBidErrorMessage } from '../../../../api/bids';
import { isApiError } from '../../../../api/errors';
import { getMyProjects } from '../../../../api/projects';
import { useSettings } from '../../../../controllers/SettingsContext';
import { useMutation } from '../../../../hooks/useMutation';
import { formatINR } from '../../../../utils/format';
import { newKey } from '../../../../utils/idempotency';
import ConfirmModal from '../../../components/common/ConfirmModal';
import StatusBanner from '../../../components/common/StatusBanner';
import type { BidItem } from './UnlockBidsScreen';

const GREEN = '#007E3E';
const INK_TITLE = '#3E3E3E';
const MUTED = '#787A76';
const BORDER_COLOR = '#E5E5E5';
const STAR_GOLD = '#F7B53A';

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

export type ConfirmProceedScreenProps = {
  bid?: BidItem | null;
  tokenAmount?: number;
  onBack?: () => void;
  onPayNow?: (projectCode?: string) => void;
  onConflictRefreshProjects?: () => void;
  onViewDoc?: (bid: BidItem) => void;
};

function PaymentSuccessBadge() {
  const size = 68;
  const center = size / 2;
  const innerR = 17;
  const outerR = 22;
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <View style={styles.outerBadge}>
      <View style={styles.innerBadge}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {angles.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = center + innerR * Math.cos(rad);
            const y1 = center + innerR * Math.sin(rad);
            const x2 = center + outerR * Math.cos(rad);
            const y2 = center + outerR * Math.sin(rad);
            return (
              <Line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={GREEN}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            );
          })}
          <Path
            d="M25 34.5 L31 40.5 L43 27"
            fill="none"
            stroke={GREEN}
            strokeWidth={3.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    </View>
  );
}

export default function ConfirmProceedScreen({
  bid,
  tokenAmount,
  onBack,
  onPayNow,
  onConflictRefreshProjects,
  onViewDoc,
}: ConfirmProceedScreenProps) {
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const [agreed, setAgreed] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [finalizedProjectCode, setFinalizedProjectCode] = useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const rawSettingsToken =
    settings.booking_token_amount ??
    settings.token_amount ??
    settings.tokenAmount;
  const resolvedTokenAmount =
    typeof tokenAmount === 'number'
      ? tokenAmount
      : typeof rawSettingsToken === 'number' && Number.isFinite(rawSettingsToken)
        ? rawSettingsToken
        : typeof rawSettingsToken === 'string' && rawSettingsToken.trim() !== '' && Number.isFinite(Number(rawSettingsToken))
          ? Number(rawSettingsToken)
          : null;

  const finalizeMutation = useMutation(
    async ({ bidId, key }: { bidId: string; key: string }) => {
      return finalizeBid(bidId, key);
    },
    {
      onSuccess: res => {
        idempotencyKeyRef.current = null;
        setConfirmVisible(false);
        setErrorMessage(null);
        setFinalizedProjectCode(res.projectCode || '');
      },
      onError: err => {
        setConfirmVisible(false);
        setErrorMessage(getCustomerBidErrorMessage(err));
        if (isApiError(err) && err.status === 409) {
          getMyProjects().catch(() => {});
          onConflictRefreshProjects?.();
        }
      },
    },
  );

  if (!bid) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={10}
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#2B2B2B" strokeWidth={2.2} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Confirm &amp; Proceed</Text>
          </View>
        </View>
        <View style={styles.emptyWrap}>
          <StatusBanner
            message="No bid selected. Please go back and select a bid to finalize."
            variant="info"
          />
        </View>
      </View>
    );
  }

  const currentBid = bid;

  const handleOpenConfirm = () => {
    if (!agreed || finalizeMutation.loading) {
      return;
    }
    setErrorMessage(null);
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = newKey();
    }
    setConfirmVisible(true);
  };

  const handleConfirmFinalize = async () => {
    if (finalizeMutation.loading) return;
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = newKey();
    }
    await finalizeMutation.mutate({
      bidId: currentBid.id,
      key: idempotencyKeyRef.current,
    });
  };

  const handleCancelConfirm = () => {
    if (finalizeMutation.loading) return;
    idempotencyKeyRef.current = null;
    setConfirmVisible(false);
  };

  const handleExplore = () => {
    onPayNow?.(finalizedProjectCode || undefined);
  };

  const vendorInitials =
    currentBid.monogram ||
    currentBid.vendorName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word: string) => word[0].toUpperCase())
      .join('') ||
    'V';

  if (finalizedProjectCode !== null) {
    return (
      <View style={styles.successRoot}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.successContainer}>
          <PaymentSuccessBadge />

          <View style={styles.successTextWrap}>
            <Text style={styles.successTitle}>Vendor Finalized</Text>
            {finalizedProjectCode ? (
              <View style={styles.projectCodePill}>
                <Text style={styles.projectCodeLabel}>PROJECT CODE</Text>
                <Text style={styles.projectCodeValue}>
                  {finalizedProjectCode}
                </Text>
              </View>
            ) : null}
            <Text style={styles.successSubtitle}>
              Your vendor has been successfully finalized. Other bids have been
              closed and your project is ready to move to the next stage.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.successFooter,
            { paddingBottom: Math.max(insets.bottom, 16) + 12 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Explore Zero Bill Energy"
            onPress={handleExplore}
            style={({ pressed }) => [styles.exploreButton, pressed && styles.pressed]}
          >
            <Text style={styles.exploreButtonText}>View My Projects</Text>
          </Pressable>
        </View>
      </View>
    );
  }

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
          <ArrowLeft size={18} color="#2B2B2B" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Confirm &amp; Proceed</Text>
          <Text style={styles.headerSubtitle}>
            Review your bid details before finalizing your vendor.
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 96 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {errorMessage ? (
          <StatusBanner
            message={errorMessage}
            variant="error"
            onDismiss={() => setErrorMessage(null)}
          />
        ) : null}

        {/* Main Bid Card */}
        <View style={styles.mainBidCard}>
          {/* Vendor Row */}
          <View style={styles.vendorRow}>
            <View style={styles.vendorLogoWrap}>
              <Text style={styles.vendorLogoText}>{vendorInitials}</Text>
            </View>

            <View style={styles.vendorMeta}>
              <Text style={styles.vendorName}>{currentBid.vendorName}</Text>
              <View style={styles.ratingRow}>
                <Star size={12} color={STAR_GOLD} fill={STAR_GOLD} />
                <Text style={styles.ratingText}>
                  {currentBid.rating} ({currentBid.reviewsCount}) • {currentBid.experienceYears} yrs exp
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View bid document"
              onPress={() => onViewDoc?.(currentBid)}
              style={({ pressed }) => [styles.docButton, pressed && styles.pressed]}
            >
              <ProposalDocumentIcon />
            </Pressable>
          </View>

          {/* Price & Subsidy */}
          <View style={styles.priceRow}>
            <Text style={styles.priceText}>{currentBid.price || '—'}</Text>
            {currentBid.subsidyEstimate ? (
              <Text style={styles.subsidyText}>{currentBid.subsidyEstimate}</Text>
            ) : null}
          </View>

          {/* Spec panel layout (Chips) */}
          <View style={styles.chipsRow}>
            {currentBid.panel ? (
              <View style={styles.chip}>
                <Text style={styles.chipLabel}>Panel:</Text>
                <Text style={styles.chipValue}>{currentBid.panel}</Text>
              </View>
            ) : null}
            {currentBid.inverter ? (
              <View style={styles.chip}>
                <Text style={styles.chipLabel}>Inverter:</Text>
                <Text style={styles.chipValue}>{currentBid.inverter}</Text>
              </View>
            ) : null}
            {currentBid.cable ? (
              <View style={styles.chip}>
                <Text style={styles.chipLabel}>Cable:</Text>
                <Text style={styles.chipValue}>{currentBid.cable}</Text>
              </View>
            ) : null}
          </View>

          {/* Features */}
          <View style={styles.featuresRow}>
            <View style={styles.featureItem}>
              <ShieldCheck size={18} color={GREEN} strokeWidth={2} />
              <Text style={styles.featureText}>{currentBid.warranty || '—'}</Text>
            </View>
            <View style={styles.featureItem}>
              <Clock size={18} color={GREEN} strokeWidth={2} />
              <Text style={styles.featureText}>{currentBid.installTime || '—'}</Text>
            </View>
            <View style={styles.featureItem}>
              <CreditCard size={18} color={GREEN} strokeWidth={2} />
              <Text style={styles.featureText}>
                {currentBid.emiAvailable ? 'EMI available' : 'EMI N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Finalization / Token Summary Card */}
        <View style={styles.tokenCard}>
          <Text style={styles.cardHeaderLabel}>
            {resolvedTokenAmount !== null ? 'Token Amount' : 'Total Bid Value'}
          </Text>
          <View style={styles.tokenRow}>
            <View style={styles.tokenIconWrap}>
              <Zap size={18} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.tokenTextWrap}>
              <Text style={styles.tokenAmountText}>
                {resolvedTokenAmount !== null
                  ? formatINR(resolvedTokenAmount)
                  : currentBid.price || '—'}
              </Text>
              <Text style={styles.tokenDescText}>
                {resolvedTokenAmount !== null
                  ? 'A token payment is required to proceed.'
                  : 'Project Code will be generated upon finalization.'}
              </Text>
            </View>
          </View>
        </View>

        {/* Important Terms Card */}
        <View style={styles.importantCard}>
          <Text style={styles.cardHeaderLabel}>IMPORTANT:</Text>

          <View style={styles.bulletList}>
            <View style={styles.bulletItem}>
              <View style={styles.bulletDot} />
              <Text style={styles.bulletText}>
                Finalizing this vendor generates a unique Project Code and closes all other bids on this requirement.
              </Text>
            </View>

            <View style={styles.bulletItem}>
              <View style={styles.bulletDot} />
              <Text style={styles.bulletText}>
                {resolvedTokenAmount !== null
                  ? `The ${formatINR(resolvedTokenAmount)} token amount is non-refundable once finalized.`
                  : 'Milestone payments will follow the agreed project schedule.'}
              </Text>
            </View>

            <View style={styles.bulletItem}>
              <View style={styles.bulletDot} />
              <Text style={styles.bulletText}>
                The final payment and project milestones will be managed as per the agreement.
              </Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          {/* Agreement Checkbox */}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreed }}
            disabled={finalizeMutation.loading}
            onPress={() => setAgreed((prev) => !prev)}
            style={({ pressed }) => [styles.agreementRow, pressed && styles.pressed]}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed ? <Check size={13} color={GREEN} strokeWidth={2.8} /> : null}
            </View>
            <Text style={styles.agreementText}>
              I understand and agree to finalize this vendor and proceed with the project agreement.
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom Sticky Finalize Bar */}
      <View
        style={[
          styles.footerBar,
          { paddingBottom: insets.bottom + 8 },
        ]}
      >
        <View style={styles.footerAmountWrap}>
          <Text style={styles.footerAmountLabel}>
            {resolvedTokenAmount !== null ? 'Total amount' : 'Bid amount'}
          </Text>
          <Text style={styles.footerAmountValue}>
            {resolvedTokenAmount !== null
              ? formatINR(resolvedTokenAmount)
              : currentBid.price || '—'}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Finalize Vendor"
          accessibilityState={{
            disabled: !agreed || finalizeMutation.loading,
            busy: finalizeMutation.loading,
          }}
          disabled={!agreed || finalizeMutation.loading}
          onPress={handleOpenConfirm}
          style={({ pressed }) => [
            styles.payNowButton,
            (!agreed || finalizeMutation.loading) && styles.payNowButtonDisabled,
            agreed && !finalizeMutation.loading && pressed && styles.pressed,
          ]}
        >
          {finalizeMutation.loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.payNowText}>Finalize Vendor</Text>
          )}
        </Pressable>
      </View>

      <ConfirmModal
        visible={confirmVisible}
        title="Finalize Vendor?"
        message={`Finalizing ${currentBid.vendorName} will generate a Project Code and mark all remaining bids as lost. This action cannot be undone.`}
        confirmLabel="Confirm Finalize"
        loading={finalizeMutation.loading}
        onConfirm={handleConfirmFinalize}
        onCancel={handleCancelConfirm}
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

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  headerTitle: {
    color: INK_TITLE,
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
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Scroll Content
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 16,
  },

  // Main Bid Card (width: 342, minHeight: 264, borderRadius: 24, padding: 20, gap: 12, border: 1px solid #E5E5E5)
  mainBidCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  vendorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vendorLogoWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorLogoText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 17,
  },
  vendorMeta: {
    flex: 1,
    gap: 3,
  },
  vendorName: {
    color: INK_TITLE,
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    textDecorationLine: 'underline',
    includeFontPadding: false,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  ratingText: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 13,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  docButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Price & Subsidy (Proportionate gap)
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  priceText: {
    color: INK_TITLE,
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '800',
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  subsidyText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 15,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Spec Panel Layout (Compact height)
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 10,
  },
  chip: {
    height: 25,
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chipLabel: {
    color: INK_TITLE,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  chipValue: {
    color: '#000000',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Features (Clear gap, vertical icon/text alignment)
  featuresRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingHorizontal: 4,
  },
  featureItem: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  featureText: {
    color: INK_TITLE,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },

  // Token Amount Card (width: 342, height: 111, borderRadius: 16, padding: 18, gap: 14, border: 1px solid #E5E5E5)
  tokenCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 18,
    gap: 14,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  cardHeaderLabel: {
    color: MUTED,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tokenIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenTextWrap: {
    flex: 1,
    gap: 4,
  },
  tokenAmountText: {
    color: INK_TITLE,
    fontFamily: 'Bricolage Grotesque',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 20,
    includeFontPadding: false,
  },
  tokenDescText: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Important Terms Card
  importantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 18,
    gap: 14,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  bulletList: {
    gap: 10,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
    marginTop: 5,
  },
  bulletText: {
    flex: 1,
    color: INK_TITLE,
    fontFamily: 'Instrument Sans',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  cardDivider: {
    height: 0,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
    marginVertical: 2,
  },
  agreementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#C4C4C4',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    borderColor: GREEN,
    backgroundColor: '#E8F5E9',
  },
  agreementText: {
    flex: 1,
    color: MUTED,
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  // Footer Payment Bar (width: 196; height: 56; border-radius: 200px; box-shadow: 0px 8px 20px 0px #007E3E29)
  footerBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingHorizontal: 20,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  footerAmountWrap: {
    gap: 4,
  },
  footerAmountLabel: {
    color: '#8C8C8C',
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
  footerAmountValue: {
    color: INK_TITLE,
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.5,
    includeFontPadding: false,
  },
  payNowButton: {
    width: 194,
    height: 48,
    borderRadius: 100,
    paddingVertical: 8,
    paddingHorizontal: 24,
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
  payNowText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: '#FFFFFF',
  },

  // Payment Success Screen View (identical to submitted screen)
  successRoot: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 27,
    gap: 24,
  },
  outerBadge: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 126, 62, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTextWrap: {
    alignItems: 'center',
    gap: 12,
    maxWidth: 335,
  },
  successTitle: {
    color: INK_TITLE,
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: Platform.select<'700' | undefined>({
      ios: '700',
      default: undefined,
    }),
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    includeFontPadding: false,
  },
  successSubtitle: {
    color: MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  successFooter: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  exploreButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 5,
  },
  payNowButtonDisabled: {
    backgroundColor: '#C4C4C4',
    shadowOpacity: 0,
    elevation: 0,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  emptyWrap: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  projectCodePill: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  projectCodeLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: GREEN,
  },
  projectCodeValue: {
    fontSize: 20,
    fontWeight: '800',
    color: INK_TITLE,
    letterSpacing: 0.5,
  },
});

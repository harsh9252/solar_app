import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  MoreHorizontal,
  XCircle,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  duplicateRequirement,
  formatSolutionTypesLabel,
  getRequirementActionErrorMessage,
  getRequirementDetail,
  RequirementDetail,
} from '../../../../api/requirements';
import { formatDate } from '../../../../utils/format';
import StatusBanner from '../../../components/common/StatusBanner';
import ProjectMoreSheet from './ProjectMoreSheet';
import ProjectDetailsScreen from './ProjectDetailsScreen';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BODY_SLATE = '#525C67';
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

const BRICOLAGE_EXTRABOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

const MANROPE_REGULAR_FONT = 'Manrope';
const MANROPE_MEDIUM_FONT = 'Manrope';
const MANROPE_MEDIUM_WEIGHT = '500' as const;
const MANROPE_SEMIBOLD_FONT = 'Manrope';
const MANROPE_SEMIBOLD_WEIGHT = '600' as const;
const MANROPE_BOLD_FONT = 'Manrope';
const MANROPE_BOLD_WEIGHT = '700' as const;

export type ProjectCancelledDetailsScreenProps = {
  requirementId?: string;
  onBack?: () => void;
  onRepostRequirements?: (cloned?: RequirementDetail) => void;
  projectTitle?: string;
  projectId?: string;
  systemType?: string;
  cancelledOn?: string;
  cancelledBy?: string;
  cancellationReason?: string;
};

export default function ProjectCancelledDetailsScreen({
  requirementId,
  onBack,
  onRepostRequirements,
  projectTitle = 'Residential Solar Installation',
  projectId = 'ZBE-99201',
  systemType = 'On-Grid Solar',
  cancelledOn = '—',
  cancelledBy = 'Cancelled by Customer',
  cancellationReason = 'This requirement was cancelled.',
}: ProjectCancelledDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [detail, setDetail] = useState<RequirementDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(requirementId));
  const [reposting, setReposting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!requirementId) return;
    let active = true;
    setLoading(true);
    setError(null);
    getRequirementDetail(requirementId)
      .then(res => {
        if (active) setDetail(res);
      })
      .catch(err => {
        if (active) setError(getRequirementActionErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requirementId]);

  const resolvedTitle = detail?.title ?? projectTitle;
  const resolvedCode = detail?.code ?? projectId;
  const resolvedSystemType = detail
    ? formatSolutionTypesLabel(detail.solutionTypes)
    : systemType;
  const resolvedSpecs = detail
    ? [
        detail.capacityKw ? `${detail.capacityKw} kW` : null,
        detail.city || null,
        detail.state || null,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  const resolvedCancelledOn = detail?.cancelledAt
    ? formatDate(detail.cancelledAt)
    : detail?.updatedAt
      ? formatDate(detail.updatedAt)
      : cancelledOn;
  const resolvedCancelledBy = detail?.cancelledBy || cancelledBy;
  const resolvedReason = detail?.cancellationReason || cancellationReason;

  const handleRepost = async () => {
    if (reposting) return;
    if (!requirementId) {
      onRepostRequirements?.();
      return;
    }
    setReposting(true);
    setError(null);
    try {
      const cloned = await duplicateRequirement(requirementId);
      onRepostRequirements?.(cloned);
    } catch (err) {
      setError(getRequirementActionErrorMessage(err));
    } finally {
      setReposting(false);
    }
  };

  if (viewingDetails) {
    return (
      <ProjectDetailsScreen
        requirementId={requirementId}
        onBack={() => setViewingDetails(false)}
        title="Project Details"
        subtitle={`ID: ${resolvedCode}`}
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
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Cancelled Requirement</Text>
          <Text style={styles.headerSubtitle}>
            ID: {resolvedCode}
          </Text>
        </View>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          onPress={() => setMoreMenuOpen(true)}
          style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* Fixed (Non-scrolling) Content Body */}
      {loading ? (
        <View style={[styles.fixedBody, { justifyContent: 'center' }]}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : (
        <View style={styles.fixedBody}>
          {error ? (
            <StatusBanner
              message={error}
              variant="error"
              onDismiss={() => setError(null)}
            />
          ) : null}

          <View style={styles.heroSection}>
            <View style={styles.badgeOuter}>
              <View style={styles.badgeInner}>
                <XCircle size={40} color="#F7B53A" strokeWidth={2.5} />
              </View>
            </View>

            <Text style={styles.heroTitle}>Project Cancelled</Text>
            <Text style={styles.heroSubtitle}>
              This requirement was cancelled and is no longer active.
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.projectMainTitle}>{resolvedTitle}</Text>
              {resolvedSpecs ? (
                <Text style={styles.projectMainSpecs}>{resolvedSpecs}</Text>
              ) : null}
            </View>

            <View style={styles.divider} />

            <View style={styles.metaSection}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>System Type</Text>
                <Text style={styles.metaValue}>{resolvedSystemType}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Cancelled on</Text>
                <Text style={styles.metaValue}>{resolvedCancelledOn}</Text>
              </View>
            </View>
          </View>

          <View style={styles.whyCancelledCard}>
            <Text style={styles.cardHeading}>Why was this project cancelled?</Text>

            <View style={styles.innerReasonBox}>
              <Text style={styles.reasonTitle}>{resolvedCancelledBy}</Text>
              <Text style={styles.reasonText}>{resolvedReason}</Text>
            </View>
          </View>
        </View>
      )}

      {/* ==================================================================
          BOTTOM STICKY REPOST BUTTON
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) + 16 },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Repost the Requirements"
          accessibilityState={{ disabled: reposting, busy: reposting }}
          disabled={reposting}
          onPress={handleRepost}
          style={({ pressed }) => [
            styles.repostBtn,
            reposting && styles.pressed,
            pressed && !reposting && styles.pressed,
          ]}
        >
          {reposting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.repostBtnText}>Repost the Requirements</Text>
              <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.6} />
            </>
          )}
        </Pressable>
      </View>

      {/* More Options Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        onViewProjectDetails={() => setViewingDetails(true)}
        showDispute={false}
        showHomeIndicator={false}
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
    transform: [{ scale: 0.98 }],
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
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtn: {
    width: 36,
    height: 36,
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
    color: INK_DARK,
    textAlign: 'left',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    textAlign: 'left',
    includeFontPadding: false,
  },

  /* Fixed (Non-scrolling) Body Container */
  fixedBody: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },

  /* Hero Section */
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  badgeOuter: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(247, 181, 58, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  badgeInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(247, 181, 58, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    textAlign: 'center',
    color: INK_DARK,
    includeFontPadding: false,
  },
  heroSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    textAlign: 'center',
    color: MUTED_GRAY,
    maxWidth: 290,
    includeFontPadding: false,
  },

  /* Section-2 Summary Card */
  summaryCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 183,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    gap: 16,
    alignSelf: 'center',
    opacity: 1,
    justifyContent: 'center',
  },
  summaryHeader: {
    gap: 4,
  },
  projectMainTitle: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  projectMainSpecs: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER_COLOR,
    width: '100%',
  },
  metaSection: {
    gap: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontFamily: MANROPE_MEDIUM_FONT,
    fontWeight: MANROPE_MEDIUM_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  metaValue: {
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },

  /* Section-3 Frame (Why was this project cancelled?) */
  whyCancelledCard: {
    width: 342,
    maxWidth: '100%',
    height: 187,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 20,
    gap: 12,
    alignSelf: 'center',
    opacity: 1,
    justifyContent: 'center',
  },
  cardHeading: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  innerReasonBox: {
    width: 302,
    maxWidth: '100%',
    height: 113,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
    gap: 8,
    opacity: 1,
    justifyContent: 'center',
  },
  reasonTitle: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  reasonText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
    color: BODY_SLATE,
  },

  /* Bottom Sticky Bar */
  bottomBar: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  repostBtn: {
    width: '100%',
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
  repostBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

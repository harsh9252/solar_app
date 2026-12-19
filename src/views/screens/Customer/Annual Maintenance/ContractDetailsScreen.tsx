import React, { useState } from 'react';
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
  ArrowLeft,
  CheckSquare,
  ChevronRight,
  HelpCircle,
  MoreHorizontal,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RenewContractScreen from './RenewContractScreen';
import ScheduleVisitScreen from './ScheduleVisitScreen';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_DIVIDER = '#F0F0F0';
const BADGE_BG = '#E8F5E9';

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

export type ContractDetailsScreenProps = {
  contractId?: string;
  projectName?: string;
  planName?: string;
  statusBadge?: string;
  validity?: string;
  amcId?: string;
  visitsConsumed?: number;
  totalVisits?: number;
  vendorName?: string;
  cost?: string;
  coverage?: string;
  nextVisit?: string;
  onBack?: () => void;
  onMoreOptions?: () => void;
  onNeedHelp?: () => void;
  onScheduleVisit?: () => void;
  onRenewPlan?: () => void;
};

export default function ContractDetailsScreen({
  contractId = 'DSP-09397',
  projectName = 'Green Villa Rooftop',
  planName = 'Premium Plan',
  statusBadge = 'EXPIRED',
  validity = 'June 1, 2025 – May 31, 2026',
  amcId = 'AMC-2025-0042',
  visitsConsumed = 6,
  totalVisits = 6,
  vendorName = 'GreenTech Solution',
  cost = '₹18,000/year',
  coverage = 'AC, Deep Cleaning, Filters',
  nextVisit = 'Sep 15, 2025',
  onBack,
  onMoreOptions,
  onNeedHelp,
  onScheduleVisit,
  onRenewPlan,
}: ContractDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [viewingScheduleVisit, setViewingScheduleVisit] = useState(false);
  const [viewingRenewContract, setViewingRenewContract] = useState(false);
  const [moreSheetVisible, setMoreSheetVisible] = useState(false);

  const isExpired = statusBadge?.toUpperCase() === 'EXPIRED';

  if (viewingRenewContract) {
    return (
      <RenewContractScreen
        contractId={contractId}
        projectName={projectName}
        planName={planName}
        statusBadge={statusBadge}
        validity={validity}
        amcId={amcId}
        visitsConsumed={visitsConsumed}
        totalVisits={totalVisits}
        vendorName={vendorName}
        onBack={() => setViewingRenewContract(false)}
        onContinue={() => {
          setViewingRenewContract(false);
          onBack?.();
        }}
      />
    );
  }

  if (viewingScheduleVisit) {
    return (
      <ScheduleVisitScreen
        projectName={projectName}
        projectId={contractId || 'ZBE-99201'}
        onBack={() => setViewingScheduleVisit(false)}
        onExplore={() => {
          setViewingScheduleVisit(false);
          onBack?.();
        }}
      />
    );
  }

  const visitsList = [
    { visitNum: 'Visit 1', date: 'July 01, 2025' },
    { visitNum: 'Visit 2', date: 'July 20, 2025' },
    { visitNum: 'Visit 3', date: 'Aug 09, 2025' },
  ];

  const progressRatio = Math.min(visitsConsumed / Math.max(totalVisits, 1), 1);
  const progressPercent = `${Math.round(progressRatio * 100)}%`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top + 10,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back trigger layout */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backTrigger,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          {/* Title & Subtitle */}
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Contract Details</Text>
            <Text style={styles.headerSubtitle}>ID: {contractId}</Text>
          </View>

          {/* More options button (3 dots) */}
          <Pressable
            accessibilityLabel="More options"
            accessibilityRole="button"
            onPress={() => {
              setMoreSheetVisible(true);
              onMoreOptions?.();
            }}
            style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
          >
            <MoreHorizontal size={22} color={INK_DARK} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardsWrap}>
          {/* ==================================================================
              2. CONTRACT SUMMARY CARD (width: 342, height: 195, radius: 16px, padding: 16px)
             ================================================================== */}
          <View style={styles.summaryCard}>
            {/* Top Title & Status Badge Row */}
            <View style={styles.summaryTopRow}>
              <View style={styles.summaryTitleCol}>
                <Text style={styles.summaryProjectName}>{projectName}</Text>
                <Text style={styles.summaryPlanName}>{planName}</Text>
              </View>

              {/* Status Badge */}
              <View
                style={[
                  styles.statusBadge,
                  isExpired ? styles.expiredBadge : styles.activeBadge,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    isExpired ? styles.expiredBadgeText : styles.activeBadgeText,
                  ]}
                >
                  {statusBadge}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Details Row: Validity & Contract ID */}
            <View style={styles.summaryDetailsCol}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Validity</Text>
                <Text style={styles.summaryValue}>{validity}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Contract ID</Text>
                <Text style={styles.summaryValue}>{amcId}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Visits Consumed & Progress Bar */}
            <View style={styles.visitsSection}>
              <View style={styles.visitsHeaderRow}>
                <Text style={styles.summaryLabel}>Visits Consumed</Text>
                <Text style={styles.visitsRatioText}>
                  {visitsConsumed} / {totalVisits}
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: progressPercent as any },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* ==================================================================
              3. PLAN DETAILS CARD
             ================================================================== */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>Plan Details</Text>
            <View style={styles.divider} />

            <View style={styles.cardRowsList}>
              {/* Row 1: Vendor */}
              <View style={styles.cardRow}>
                <Text style={styles.cardRowLabel}>Vendor</Text>
                <Text style={styles.cardRowValue}>{vendorName}</Text>
              </View>

              <View style={styles.rowDivider} />

              {/* Row 2: Total Visits */}
              <View style={styles.cardRow}>
                <Text style={styles.cardRowLabel}>Total Visits</Text>
                <Text style={styles.cardRowValue}>{totalVisits} Visits / Year</Text>
              </View>

              <View style={styles.rowDivider} />

              {/* Row 3: Cost */}
              <View style={styles.cardRow}>
                <Text style={styles.cardRowLabel}>Cost</Text>
                <Text style={styles.cardRowValue}>{cost}</Text>
              </View>

              <View style={styles.rowDivider} />

              {/* Row 4: Coverage */}
              <View style={styles.cardRow}>
                <Text style={styles.cardRowLabel}>Coverage</Text>
                <Text style={styles.cardRowValue}>{coverage}</Text>
              </View>

              {!isExpired && (
                <>
                  <View style={styles.rowDivider} />
                  {/* Row 5: Next Visit */}
                  <View style={styles.cardRow}>
                    <Text style={styles.cardRowLabel}>Next Visit</Text>
                    <Text style={styles.cardRowValue}>{nextVisit}</Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* ==================================================================
              4. VENDOR'S VISIT CARD (Only for Active contracts)
             ================================================================== */}
          {!isExpired && (
            <View style={styles.card}>
              <Text style={styles.cardHeading}>Vendor’s Visit</Text>
              <View style={styles.divider} />

              <View style={styles.cardRowsList}>
                {visitsList.map((item, index) => {
                  const isLast = index === visitsList.length - 1;
                  return (
                    <React.Fragment key={item.visitNum}>
                      <View style={styles.visitRow}>
                        <Text style={styles.visitNumText}>{item.visitNum}</Text>

                        <View style={styles.visitDateWrap}>
                          <Text style={styles.visitDateText}>{item.date}</Text>
                          <View style={styles.visitCompletedBadge}>
                            <CheckSquare size={16} color={GREEN} strokeWidth={2.4} />
                          </View>
                        </View>
                      </View>

                      {!isLast && <View style={styles.rowDivider} />}
                    </React.Fragment>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* ==================================================================
          5. BOTTOM FIXED BUTTON (Renew Plan for Expired, Schedule Visit for Active)
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        {isExpired ? (
          <Pressable
            accessibilityLabel="Renew Plan"
            accessibilityRole="button"
            onPress={() => {
              setViewingRenewContract(true);
              onRenewPlan?.();
            }}
            style={({ pressed }) => [
              styles.renewBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.renewBtnText}>Renew Plan</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityLabel="Schedule Visit"
            accessibilityRole="button"
            onPress={() => {
              setViewingScheduleVisit(true);
              onScheduleVisit?.();
            }}
            style={({ pressed }) => [
              styles.scheduleBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.scheduleBtnText}>Schedule Visit</Text>
          </Pressable>
        )}
      </View>

      {/* ==================================================================
          6. MORE OPTIONS BOTTOM SHEET MODAL (Need Help)
         ================================================================== */}
      <Modal
        visible={moreSheetVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMoreSheetVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <Pressable
            style={styles.sheetBackdrop}
            accessibilityLabel="Close actions"
            onPress={() => setMoreSheetVisible(false)}
          />

          <View
            style={[
              styles.sheetContainer,
              { paddingBottom: Math.max(insets.bottom, 16) + 16 },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Need Help"
              onPress={() => {
                setMoreSheetVisible(false);
                onNeedHelp?.();
              }}
              style={({ pressed }) => [
                styles.sheetOptionRow,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={styles.sheetIconWrap}>
                <HelpCircle size={18} color="#141414" strokeWidth={2.2} />
              </View>
              <Text style={styles.sheetOptionTextNeedHelp}>Need Help</Text>
              <ChevronRight size={18} color="#3E3E3E" strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_DIVIDER,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    color: MUTED_GRAY,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  moreBtn: {
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    alignItems: 'center',
  },
  cardsWrap: {
    width: '100%',
    maxWidth: 342,
    gap: 16,
    alignItems: 'center',
  },

  /* ==================================================================
      2. CONTRACT SUMMARY CARD (width: 342, height: 195, radius: 16px, padding: 16px)
     ================================================================== */
  summaryCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 195,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 12,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    justifyContent: 'space-between',
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  summaryTitleCol: {
    gap: 3,
    flex: 1,
  },
  summaryProjectName: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  summaryPlanName: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  statusBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  activeBadge: {
    backgroundColor: BADGE_BG,
  },
  expiredBadge: {
    backgroundColor: '#FFF4E5',
  },
  statusBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.5,
  },
  activeBadgeText: {
    color: GREEN,
  },
  expiredBadgeText: {
    color: '#EAA018',
  },

  /* Summary details */
  summaryDetailsCol: {
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
  },
  summaryValue: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },

  /* Visits in Summary Card */
  visitsSection: {
    gap: 8,
  },
  visitsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  visitsRatioText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 4,
  },

  /* ==================================================================
      3. PLAN DETAILS CARD
     ================================================================== */
  card: {
    width: '100%',
    maxWidth: 342,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
    gap: 12,
  },
  cardHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER_LIGHT,
    marginVertical: 2,
  },
  cardRowsList: {
    gap: 10,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: BORDER_DIVIDER,
  },
  cardRowLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
  },
  cardRowValue: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },

  /* Vendor's Visit Rows */
  visitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  visitNumText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
  },
  visitDateWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  visitDateText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },
  visitCompletedBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Bottom Bar */
  bottomBar: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 0,
    paddingTop: 8,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  scheduleBtn: {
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
  scheduleBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  renewBtn: {
    width: '100%',
    maxWidth: 342,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  renewBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: GREEN,
  },

  /* Action Sheet Modal */
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  sheetContainer: {
    width: '100%',
    minHeight: 110,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 18,
    paddingHorizontal: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 16,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  sheetIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionTextNeedHelp: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
    color: INK_DARK,
  },
  rowPressed: {
    opacity: 0.7,
  },
});

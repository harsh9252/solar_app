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
  Check,
  ChevronRight,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  MoreHorizontal,
  Paperclip,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_DIVIDER = '#F0F0F0';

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

export type DisputeDetailsScreenProps = {
  title?: string;
  reasonHeading?: string;
  resolvedHeading?: string;
  showResolvedCard?: boolean;
  hideResolvedStep?: boolean;
  reviewStepActive?: boolean;
  reviewStepCompleted?: boolean;
  ctaLabel?: string;
  ctaVariant?: 'solid' | 'outline';
  onCtaPress?: () => void;
  disputeId?: string;
  filedDate?: string;
  projectName?: string;
  category?: string;
  vendorName?: string;
  disputeReason?: string;
  disputeDescription?: string;
  initialResolved?: boolean;
  resolvedDate?: string;
  resolutionNote?: string;
  onBack?: () => void;
  onMoreOptions?: () => void;
  onViewProjectDetails?: () => void;
  onResolveDispute?: () => void;
  onNeedHelp?: () => void;
};

export default function DisputeDetailsScreen({
  title = 'Dispute Details',
  reasonHeading = 'Dispute Reason',
  resolvedHeading = 'Dispute Resolved',
  showResolvedCard,
  hideResolvedStep = false,
  reviewStepActive = false,
  reviewStepCompleted = false,
  ctaLabel,
  ctaVariant = 'solid',
  onCtaPress,
  disputeId = 'DSP-09397',
  filedDate = '14 Oct 2026',
  projectName = 'Solar Roof - 5kW',
  category = 'Rooftop Solar',
  vendorName = 'GreenTech Solutions',
  disputeReason = 'Delayed Installation',
  disputeDescription = 'The installation was scheduled for 28 Sep but has not been completed. Vendor has not responded to follow-up messages.',
  initialResolved = false,
  resolvedDate = '13 Nov 2026',
  resolutionNote = 'Duis risus sapien, placerat eu maximus sed, gravida in mi. Nullam suscipit leo non enim imperdiet aliquam. Sed cursus, dui auctor tempus sagittis, ipsum leo sagittis velit, at fermentum velit orci in risus.',
  onBack,
  onMoreOptions,
  onViewProjectDetails,
  onResolveDispute,
  onNeedHelp,
}: DisputeDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [moreSheetVisible, setMoreSheetVisible] = useState(false);
  const [isResolved, setIsResolved] = useState(initialResolved);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER BLOCK (Light header with Back button & 3 dots)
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
          {/* Back trigger layout (width: 36, height: 36, radius: 20, bg: #F4F5F2) */}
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

          {/* Title Column */}
          <View style={styles.headerTitleCol}>
            {/* Dispute Details: Bricolage Grotesque, 700 Bold, 20px, #3E3E3E */}
            <Text style={styles.headerTitle}>{title}</Text>
            {/* ID: DSP-09397 • Filed: 14 Oct 2026: Manrope, 500 Medium, 12px, #787A76 */}
            <Text style={styles.headerSubtitle}>
              ID: {disputeId} • Filed: {filedDate}
            </Text>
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
          {
            paddingBottom: ctaLabel ? 12 : Math.max(insets.bottom, 16) + 12,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            2. PROJECT INFO CARD (width: 342, height: 171, border-radius: 20px)
           ================================================================== */}
        <View style={[styles.card, styles.projectCard]}>
          <Text style={styles.cardHeading}>Project Info</Text>
          <View style={styles.divider} />

          <View style={styles.infoRowList}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Project Name</Text>
              <Text style={styles.infoValueDark}>{projectName}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValueDark}>{category}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Vendor</Text>
              <Text style={styles.infoValueGreen}>{vendorName}</Text>
            </View>
          </View>
        </View>

        {/* ==================================================================
            DISPUTE RESOLVED CARD (shown when dispute is resolved)
           ================================================================== */}
        {(isResolved || showResolvedCard) && (
          <View style={[styles.card, styles.reasonCard]}>
            <Text style={styles.cardHeading}>{resolvedHeading}</Text>
            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Resolved On</Text>
              <Text style={styles.resolvedDateText}>{resolvedDate}</Text>
            </View>

            <View style={styles.resolutionNoteWrap}>
              <Text style={styles.infoLabel}>Resolution Note</Text>
              <Text style={styles.resolutionNoteBody}>{resolutionNote}</Text>
            </View>
          </View>
        )}

        {/* ==================================================================
            3. DISPUTE REASON CARD (width: 342, height: 169, border-radius: 20px)
           ================================================================== */}
        <View style={[styles.card, styles.reasonCard]}>
          <Text style={styles.cardHeading}>{reasonHeading}</Text>
          {/* Reason tag: Delayed Installation */}
          <Text style={styles.disputeReasonTag}>{disputeReason}</Text>
          <View style={styles.divider} />

          <Text style={styles.disputeDescriptionText}>
            {disputeDescription}
          </Text>
        </View>

        {/* ==================================================================
            4. EVIDENCE ATTACHED (2 file cards)
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Text style={styles.sectionHeading}>Evidence Attached</Text>

          <View style={styles.filesRow}>
            {/* File 1: invoice.pdf */}
            <View style={styles.fileCard}>
              <View style={styles.fileIconBox}>
                <Paperclip size={18} color={GREEN} strokeWidth={2.2} />
              </View>
              <View style={styles.fileInfoCol}>
                <Text style={styles.fileName} numberOfLines={1}>
                  invoice.pdf
                </Text>
                <Text style={styles.fileSize}>2.4 MB</Text>
              </View>
            </View>

            {/* File 2: site-photo.jpg */}
            <View style={styles.fileCard}>
              <View style={styles.fileIconBox}>
                <ImageIcon size={18} color={GREEN} strokeWidth={2.2} />
              </View>
              <View style={styles.fileInfoCol}>
                <Text style={styles.fileName} numberOfLines={1}>
                  site-photo.jpg
                </Text>
                <Text style={styles.fileSize}>1.8 MB</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ==================================================================
            5. RESOLUTION TIMELINE
           ================================================================== */}
        <View style={styles.sectionWrap}>
          <Text style={styles.sectionHeading}>Resolution Timeline</Text>

          <View style={styles.timelineContainer}>
            {/* Step 1: Dispute Filed (Completed) */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineIndicatorCol}>
                <View style={styles.timelineIconCompleted}>
                  <Check size={14} color="#FFFFFF" strokeWidth={3} />
                </View>
              </View>

              <View style={styles.timelineContentCol}>
                <Text style={styles.timelineTitle}>Dispute Filed</Text>
                <Text style={styles.timelineDate}>{filedDate}</Text>
              </View>
            </View>

            {/* Step 2: Under Review */}
            <View
              style={[
                styles.timelineItem,
                hideResolvedStep && styles.timelineItemLast,
              ]}
            >
              <View style={styles.timelineIndicatorCol}>
                {isResolved || reviewStepCompleted ? (
                  <View style={styles.timelineIconCompleted}>
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  </View>
                ) : reviewStepActive ? (
                  <View style={styles.timelineIconReview}>
                    <View style={styles.timelineIconReviewDot} />
                  </View>
                ) : (
                  <View style={styles.timelineIconPending} />
                )}
              </View>

              <View style={styles.timelineContentCol}>
                <Text style={styles.timelineTitle}>Under Review</Text>
                <Text style={styles.timelineDate}>15 Oct 2026</Text>
              </View>
            </View>

            {/* Step 3: Dispute Resolved */}
            {!hideResolvedStep ? (
              <View style={[styles.timelineItem, styles.timelineItemLast]}>
                <View style={styles.timelineIndicatorCol}>
                  {isResolved ? (
                    <View style={styles.timelineIconCompleted}>
                      <Check size={14} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={styles.timelineIconPending} />
                  )}
                </View>

                <View style={styles.timelineContentCol}>
                  <Text style={styles.timelineTitle}>Dispute Resolved</Text>
                  <Text style={styles.timelineDate}>
                    Expected to be resolved by 20 Oct 2026
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {ctaLabel ? (
        <View
          style={[
            styles.footerWrap,
            { paddingBottom: Math.max(insets.bottom, 16) + 12 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ctaLabel}
            onPress={onCtaPress}
            style={({ pressed }) => [
              styles.footerBtn,
              ctaVariant === 'outline' && styles.footerBtnOutline,
              pressed && styles.rowPressed,
            ]}
          >
            {ctaVariant === 'outline' ? (
              <View style={styles.footerArrowCircle}>
                <ChevronRight size={16} color={GREEN} strokeWidth={2.6} />
              </View>
            ) : null}
            <Text
              style={[
                styles.footerBtnText,
                ctaVariant === 'outline' && styles.footerBtnTextOutline,
              ]}
            >
              {ctaLabel}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* ==================================================================
          6. THREE-DOTS BOTTOM ACTION SHEET MODAL (width: 390, height: 183)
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
              isResolved && !onViewProjectDetails && styles.sheetContainerResolved,
              { paddingBottom: Math.max(insets.bottom, 16) + 12 },
            ]}
          >
            {/* Option 1: View Project Details (Vendor DLP) or Resolve Dispute (Customer) */}
            {onViewProjectDetails ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View Project Details"
                  onPress={() => {
                    setMoreSheetVisible(false);
                    onViewProjectDetails();
                  }}
                  style={({ pressed }) => [
                    styles.sheetOptionRow,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <View style={styles.sheetIconWrap}>
                    <FileText size={18} color="#141414" strokeWidth={2.2} />
                  </View>
                  <Text style={styles.sheetOptionTextNeedHelp}>View Project Details</Text>
                  <ChevronRight size={18} color="#3E3E3E" strokeWidth={2.2} />
                </Pressable>

                {/* Separator */}
                <View style={styles.sheetSeparator} />
              </>
            ) : !isResolved ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Resolve Dispute"
                  onPress={() => {
                    setIsResolved(true);
                    setMoreSheetVisible(false);
                    onResolveDispute?.();
                  }}
                  style={({ pressed }) => [
                    styles.sheetOptionRow,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <View style={styles.sheetIconWrap}>
                    <Check size={18} color="#141414" strokeWidth={2.4} />
                  </View>
                  <Text style={styles.sheetOptionTextNeedHelp}>Resolve Dispute</Text>
                  <ChevronRight size={18} color="#3E3E3E" strokeWidth={2.2} />
                </Pressable>

                {/* Separator */}
                <View style={styles.sheetSeparator} />
              </>
            ) : null}

            {/* Option 2: Need Help */}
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
    transform: [{ scale: 0.98 }],
  },

  footerWrap: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  footerBtn: {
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
  footerBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  footerBtnOutline: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: GREEN,
    shadowOpacity: 0,
    elevation: 0,
  },
  footerBtnTextOutline: {
    color: GREEN,
  },
  footerArrowCircle: {
    position: 'absolute',
    left: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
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
    lineHeight: 16,
    color: MUTED_GRAY,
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
    gap: 16,
  },

  /* Card Common */
  card: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 12,
  },
  projectCard: {
    gap: 16,
    minHeight: 171,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
  },
  reasonCard: {
    gap: 12,
    minHeight: 169,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER_DIVIDER,
    marginVertical: 2,
  },

  /* Project Info Row List */
  infoRowList: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
    color: MUTED_GRAY,
  },
  infoValueDark: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  infoValueGreen: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: '#007E3E',
  },
  resolvedDateText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  resolutionNoteWrap: {
    gap: 6,
    marginTop: 4,
  },
  resolutionNoteBody: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#3E3E3E',
  },

  /* Dispute Reason */
  disputeReasonTag: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    color: '#F7B53A',
  },
  disputeDescriptionText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#787A76',
  },

  /* Section Common */
  sectionWrap: {
    gap: 12,
  },
  sectionHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    color: INK_DARK,
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* Files Row */
  filesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  fileCard: {
    flex: 1,
    height: 59,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fileIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    padding: 6,
    backgroundColor: '#F4F8F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfoCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  fileName: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 16,
    color: INK_DARK,
  },
  fileSize: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11,
    lineHeight: 14,
    color: MUTED_GRAY,
  },

  /* Timeline */
  timelineContainer: {
    gap: 0,
    paddingLeft: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    minHeight: 52,
  },
  timelineItemLast: {
    minHeight: 0,
  },
  timelineIndicatorCol: {
    alignItems: 'center',
    width: 24,
  },
  timelineIconCompleted: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  timelineIconReview: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    borderColor: '#F7B53A',
    backgroundColor: '#FFF8EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineIconReviewDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F7B53A',
  },
  timelineIconPending: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  timelineContentCol: {
    flex: 1,
    paddingTop: 2,
    paddingBottom: 16,
    gap: 3,
  },
  timelineTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 14,
    color: INK_DARK,
  },
  timelineDate: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },

  /* ==================================================================
      6. BOTTOM ACTION SHEET MODAL STYLES (width: 390, height: 183, bg: #FFFFFF)
     ================================================================== */
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    width: '100%',
    minHeight: 183,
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
  sheetContainerResolved: {
    minHeight: 100,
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
  sheetOptionText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: INK_DARK,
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
  sheetSeparator: {
    height: 1,
    backgroundColor: BORDER_DIVIDER,
    width: '100%',
  },
  rowPressed: {
    opacity: 0.75,
  },
});

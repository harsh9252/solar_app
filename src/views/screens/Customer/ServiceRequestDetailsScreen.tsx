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
  HelpCircle,
  Image as ImageIcon,
  MoreHorizontal,
  Paperclip,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const TEXT_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const BORDER_DIVIDER = '#F0F0F0';
const AMBER_REASON = '#EAA018';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type ServiceRequestDetailsScreenProps = {
  requestId?: string;
  filedDate?: string;
  projectName?: string;
  category?: string;
  vendorName?: string;
  reason?: string;
  description?: string;
  isResolved?: boolean;
  resolvedDate?: string;
  resolutionNote?: string;
  onBack?: () => void;
  onMoreOptions?: () => void;
  onNeedHelp?: () => void;
};

export default function ServiceRequestDetailsScreen({
  requestId = 'DSP-09397',
  filedDate = '14 Oct 2026',
  projectName = 'Solar Roof - 5kW',
  category = 'Rooftop Solar',
  vendorName = 'GreenTech Solutions',
  reason = 'Not Working Properly',
  description = 'The installation was scheduled for 28 Sep but has not been completed. Vendor has not responded to follow-up messages.',
  isResolved = false,
  resolvedDate = '13 Nov 2026',
  resolutionNote = 'Duis risus sapien, placerat eu maximus sed, gravida in mi. Nullam suscipit leo non enim imperdiet aliquam. Sed cursus, dui auctor tempus sagittis, ipsum leo sagittis velit, at fermentum velit orci in risus.',
  onBack,
  onMoreOptions,
  onNeedHelp,
}: ServiceRequestDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [moreSheetVisible, setMoreSheetVisible] = useState(false);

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
          {/* Back trigger */}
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
            <Text style={styles.headerTitle}>Service Request Details</Text>
            <Text style={styles.headerSubtitle}>
              ID: {requestId} • Filed: {filedDate}
            </Text>
          </View>

          {/* 3 dots */}
          <Pressable
            accessibilityLabel="More options"
            accessibilityRole="button"
            onPress={() => {
              setMoreSheetVisible(true);
              onMoreOptions?.();
            }}
            style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
          >
            <MoreHorizontal size={22} color={TEXT_DARK} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentWrap}>
          {/* ==================================================================
              2. PROJECT INFO CARD
              layout: width: 342; height: 171; border-radius: 20px; padding: 20px; gap: 16px
              background: #FFFFFF; border: 1px solid #E5E5E5
             ================================================================== */}
          <View style={styles.projectInfoCard}>
            <Text style={styles.cardHeading}>Project Info</Text>
            <View style={styles.cardDivider} />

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
              SERVICE REQUEST RESOLVED CARD (shown when resolved)
             ================================================================== */}
          {isResolved && (
            <View style={styles.resolvedCard}>
              <Text style={styles.cardHeading}>Service Request Resolved</Text>
              <View style={styles.cardDivider} />

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Resolved On</Text>
                <Text style={styles.infoValueDark}>{resolvedDate}</Text>
              </View>

              <View style={styles.resolutionNoteWrap}>
                <Text style={styles.infoLabel}>Resolution Note</Text>
                <Text style={styles.resolutionNoteBody}>{resolutionNote}</Text>
              </View>
            </View>
          )}

          {/* ==================================================================
              3. SERVICE REQUEST REASON CARD
              layout: width: 342; height: 169; border-radius: 20px; padding: 20px; gap: 12px
              background: #FFFFFF; border: 1px solid #E5E5E5
             ================================================================== */}
          <View style={styles.reasonCard}>
            <Text style={styles.cardHeading}>Service Request Reason</Text>
            <Text style={styles.reasonTag}>{reason}</Text>
            <View style={styles.cardDivider} />

            <Text style={styles.descriptionText}>{description}</Text>
          </View>

          {/* ==================================================================
              4. EVIDENCE ATTACHED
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
              {/* Step 1: Request Raised (Completed) */}
              <View style={styles.timelineItem}>
                <View style={styles.timelineIndicatorCol}>
                  <View style={styles.timelineIconCompleted}>
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  </View>
                  <View style={styles.timelineLineActive} />
                </View>

                <View style={styles.timelineContentCol}>
                  <Text style={styles.timelineTitle}>Request Raised</Text>
                  <Text style={styles.timelineSubtitle}>14 Oct 2026</Text>
                </View>
              </View>

              {/* Step 2: Under Review */}
              <View style={styles.timelineItem}>
                <View style={styles.timelineIndicatorCol}>
                  {isResolved ? (
                    <View style={styles.timelineIconCompleted}>
                      <Check size={14} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={styles.timelineIconInProgressOuter}>
                      <View style={styles.timelineIconInProgressInner} />
                    </View>
                  )}
                  <View
                    style={
                      isResolved
                        ? styles.timelineLineActive
                        : styles.timelineLineInactive
                    }
                  />
                </View>

                <View style={styles.timelineContentCol}>
                  <Text style={styles.timelineTitle}>Under Review</Text>
                  <Text style={styles.timelineSubtitle}>15 Oct 2026</Text>
                </View>
              </View>

              {/* Step 3: Request Resolved */}
              <View style={styles.timelineItem}>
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
                  <Text style={styles.timelineTitle}>Request Resolved</Text>
                  <Text style={styles.timelineSubtitle}>
                    Expected to be resolved by 20 Oct 2026
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ==================================================================
          6. MORE OPTIONS SHEET MODAL (Need Help)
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
    color: TEXT_DARK,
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

  /* Scroll */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    alignItems: 'center',
  },
  contentWrap: {
    width: '100%',
    maxWidth: 342,
    gap: 16,
    alignItems: 'center',
  },

  /* ==================================================================
      2. PROJECT INFO CARD (width: 342, height: 171, border-radius: 20px)
     ================================================================== */
  projectInfoCard: {
    width: '100%',
    maxWidth: 342,
    height: 171,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  cardDivider: {
    height: 1,
    backgroundColor: BORDER_DIVIDER,
  },
  infoRowList: {
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
  },
  infoValueDark: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: INK_DARK,
  },
  infoValueGreen: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 17,
    color: GREEN,
  },
  resolvedCard: {
    width: '100%',
    maxWidth: 342,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  resolutionNoteWrap: {
    gap: 6,
    marginTop: 2,
  },
  resolutionNoteBody: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 19,
    color: MUTED_GRAY,
  },

  /* ==================================================================
      3. SERVICE REQUEST REASON CARD (width: 342, height: 169, border-radius: 20px)
     ================================================================== */
  reasonCard: {
    width: '100%',
    maxWidth: 342,
    minHeight: 169,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  reasonTag: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 18,
    color: AMBER_REASON,
    includeFontPadding: false,
  },
  descriptionText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 19,
    color: MUTED_GRAY,
  },

  /* ==================================================================
      4. EVIDENCE ATTACHED
     ================================================================== */
  sectionWrap: {
    width: '100%',
    maxWidth: 342,
    gap: 12,
  },
  sectionHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  filesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fileCard: {
    flex: 1,
    height: 64,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fileIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfoCol: {
    flex: 1,
    gap: 2,
    justifyContent: 'center',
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

  /* ==================================================================
      5. RESOLUTION TIMELINE
     ================================================================== */
  timelineContainer: {
    width: '100%',
    paddingLeft: 4,
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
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
  timelineIconInProgressOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFBEB',
  },
  timelineIconInProgressInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
  },
  timelineIconPending: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  timelineLineActive: {
    width: 2,
    height: 36,
    backgroundColor: GREEN,
    marginVertical: 3,
  },
  timelineLineInactive: {
    width: 2,
    height: 36,
    backgroundColor: '#E5E5E5',
    marginVertical: 3,
  },
  timelineContentCol: {
    flex: 1,
    gap: 2,
    paddingTop: 2,
    paddingBottom: 20,
  },
  timelineTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  timelineSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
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
    color: TEXT_DARK,
  },
  rowPressed: {
    opacity: 0.7,
  },
});

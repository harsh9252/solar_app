import React, { useState } from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreHorizontal,
  Camera,
  MessageSquare,
  FileText,
  RotateCw,
  ChevronRight,
  CheckCircle2,
  X,
  Share2,
  AlertCircle,
  Check,
  Shield,
  HelpCircle,
} from 'lucide-react-native';
import { ProjectItem } from './Ongoing';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const BG_GRAY = '#FAFAFA';
const CARD_BG = '#FFFFFF';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const BORDER_COLOR = '#EAEAEA';
const BUTTON_GRAY = '#F4F5F2';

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

const SOLAR_IMAGES = [
  'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=400&q=80',
];

const CUSTOMER_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80';

export type Milestone = {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  percentage: string;
  completed: boolean;
  date?: string;
  linkText?: string;
  linkAction?: 'viewDetail' | 'receiptAvailable';
  remainingBalance?: string;
};

const DEFAULT_MILESTONES: Milestone[] = [
  {
    id: 'm-1',
    title: 'Advance',
    subtitle: 'Due on completion of current stage',
    amount: '₹1,35,000',
    percentage: '50%',
    completed: false,
  },
  {
    id: 'm-2',
    title: 'Material Delivery',
    subtitle: 'Due on completion of current stage',
    amount: '₹1,08,000',
    percentage: '40%',
    completed: false,
  },
  {
    id: 'm-3',
    title: 'Installation Complete',
    subtitle: 'Due on completion of current stage',
    amount: '₹13,500',
    percentage: '5%',
    completed: false,
  },
  {
    id: 'm-4',
    title: 'Final approval',
    subtitle: 'Released after your OTP handover',
    amount: '₹13,500',
    percentage: '5%',
    completed: false,
  },
];

const COMPLETED_MILESTONES: Milestone[] = [
  {
    id: 'm-1',
    title: 'Advance',
    subtitle: '12 Aug • Receipt available',
    date: '12 Aug',
    linkText: 'Receipt available',
    linkAction: 'receiptAvailable',
    amount: '₹1,35,000',
    percentage: '50%',
    completed: true,
  },
  {
    id: 'm-2',
    title: 'Material Delivery',
    subtitle: '24 Aug • Receipt available',
    date: '24 Aug',
    linkText: 'Receipt available',
    linkAction: 'receiptAvailable',
    amount: '₹1,08,000',
    percentage: '40%',
    completed: true,
  },
  {
    id: 'm-3',
    title: 'Installation Complete',
    subtitle: '03 Sep • Receipt available',
    date: '03 Sep',
    linkText: 'Receipt available',
    linkAction: 'receiptAvailable',
    amount: '₹13,500',
    percentage: '5%',
    completed: true,
  },
  {
    id: 'm-4',
    title: 'Final approval',
    subtitle: '17 Sep • Receipt available',
    date: '17 Sep',
    linkText: 'Receipt available',
    linkAction: 'receiptAvailable',
    amount: '₹13,500',
    percentage: '5%',
    completed: true,
  },
];

function MiniReceiptThumbnail() {
  return (
    <View style={styles.miniReceiptBox}>
      <Text style={styles.miniReceiptTitle}>Receipt</Text>
      <View style={styles.miniReceiptHeadRow}>
        <Text style={styles.miniReceiptHeadText}>Description</Text>
        <Text style={styles.miniReceiptHeadText}>Amount</Text>
      </View>
      <View style={styles.miniReceiptBodyRow}>
        <Text style={styles.miniReceiptDesc} numberOfLines={2}>
          Hello Mrs. Christy Brecueil...
        </Text>
        <Text style={styles.miniReceiptAmount}>$2.5M</Text>
      </View>
      <View style={styles.miniReceiptDivider} />
      <View style={styles.miniReceiptSumLine}>
        <Text style={styles.miniReceiptSumLabel}>Subtotal:</Text>
        <Text style={styles.miniReceiptSumVal}>$2.5M</Text>
      </View>
      <View style={styles.miniReceiptSumLine}>
        <Text style={styles.miniReceiptTotalLabel}>Total:</Text>
        <Text style={styles.miniReceiptTotalVal}>$2.8M</Text>
      </View>
    </View>
  );
}

export type VendorProjectDetailsScreenProps = {
  project?: ProjectItem | null;
  milestones?: Milestone[];
  onBack?: () => void;
  onChat?: () => void;
  onUploadPhoto?: () => void;
  onViewProjectDetails?: () => void;
  onRaiseDispute?: () => void;
  onNeedHelp?: () => void;
  onUpdateMilestoneStatus?: () => void;
  onViewMilestoneDetail?: (milestone: Milestone) => void;
  onToggleMilestone?: (id: string) => void;
};

export default function VendorProjectDetailsScreen({
  project,
  milestones: propsMilestones,
  onBack,
  onChat,
  onUploadPhoto,
  onViewProjectDetails,
  onRaiseDispute,
  onNeedHelp,
  onUpdateMilestoneStatus,
  onViewMilestoneDetail,
  onToggleMilestone,
}: VendorProjectDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);
  const [localMilestones, setLocalMilestones] = useState<Milestone[]>(DEFAULT_MILESTONES);

  const isCompleted =
    project?.status === 'completed' ||
    (propsMilestones && propsMilestones.length > 0 && propsMilestones.every((m) => m.completed));

  const milestones = isCompleted ? COMPLETED_MILESTONES : (propsMilestones || localMilestones);

  const title = isCompleted ? 'Project Completed' : (project?.title || 'Solar Array - 10 kW');
  const subtitle = 'Rooftop Solar • ID: ZBE-99201';

  // Calculate dynamic progress based on completed milestones
  const completedPercent = isCompleted
    ? 100
    : milestones.reduce((acc, m) => {
        if (m.completed) {
          const num = parseInt(m.percentage.replace('%', ''), 10);
          return acc + (isNaN(num) ? 0 : num);
        }
        return acc;
      }, 0);
  const progressPercent = completedPercent;

  const toggleMilestone = (id: string) => {
    if (onToggleMilestone) {
      onToggleMilestone(id);
    } else {
      setLocalMilestones((prev) =>
        prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
      );
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back arrow, Title + Subtitle, Three dots menu)
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={styles.backButton}
            hitSlop={10}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title}
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Options"
          onPress={() => setMenuVisible(true)}
          style={styles.menuButton}
          hitSlop={10}
        >
          <MoreHorizontal size={22} color={TEXT_DARK} strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* ==================================================================
          2. SCROLL CONTENT
         ================================================================== */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 32, 40) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ----------------------------------------------------------------
            CARD 1: PROJECT STATUS
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeaderTitle}>PROJECT STATUS</Text>
            {isCompleted ? (
              <View style={styles.completedBadge}>
                <Text style={styles.completedBadgeText}>COMPLETED</Text>
              </View>
            ) : (
              <View style={styles.estBadge}>
                <Text style={styles.estBadgeText}>EST. COMPLETION: 24 OCT</Text>
              </View>
            )}
          </View>

          {/* Progress Bar & percentage */}
          <View style={[styles.progressRow, isCompleted && { marginBottom: 0 }]}>
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.max(progressPercent, 0)}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{progressPercent}% COMPLETED</Text>
          </View>

          {/* Action Buttons: Upload Photo & Chat (Hidden when completed) */}
          {!isCompleted && (
            <View style={styles.actionButtonsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Photo"
                onPress={onUploadPhoto}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                <Camera size={18} color={TEXT_DARK} strokeWidth={2} />
                <Text style={styles.actionBtnText}>Upload Photo</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chat"
                onPress={onChat}
                style={({ pressed }) => [
                  styles.actionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                <MessageSquare size={18} color={TEXT_DARK} strokeWidth={2} />
                <Text style={styles.actionBtnText}>Chat</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* ----------------------------------------------------------------
            CARD 2: MORE DETAILS (Only shown when completed)
           ---------------------------------------------------------------- */}
        {isCompleted && (
          <View style={styles.card}>
            <Text style={[styles.cardHeaderTitle, { textAlign: 'center', marginBottom: 6 }]}>
              MORE DETAILS
            </Text>

            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>System Type</Text>
                <Text style={styles.detailValue}>On-Grid Solar</Text>
              </View>
              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Project ID</Text>
                <Text style={styles.detailValue}>REQ-1024</Text>
              </View>
              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Project Duration</Text>
                <Text style={styles.detailValue}>24 Days</Text>
              </View>
              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Completed On</Text>
                <Text style={styles.detailValue}>14 Aug 2026</Text>
              </View>
              <View style={styles.detailDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Project Cost</Text>
                <Text style={styles.detailCostValue}>₹2,85,000</Text>
              </View>
            </View>
          </View>
        )}

        {/* ----------------------------------------------------------------
            CARD 3: MILESTONES & PAYMENTS (or MANAGE PAYMENTS)
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={[styles.cardHeaderTitle, isCompleted && { flex: 1, textAlign: 'center' }]}>
              {isCompleted ? 'MILESTONES & PAYMENTS' : 'MANAGE PAYMENTS'}
            </Text>
            {!isCompleted && (
              <View style={styles.valueBadge}>
                <Text style={styles.valueBadgeText}>PROJECT VALUE: ₹2,70,000</Text>
              </View>
            )}
          </View>

          {/* Milestones List */}
          <View style={styles.milestonesList}>
            {milestones.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.milestoneItemWrap,
                  index !== milestones.length - 1 && styles.milestoneBorder,
                ]}
              >
                <Pressable
                  onPress={() => toggleMilestone(item.id)}
                  style={styles.milestoneItem}
                >
                  {/* Left check circle */}
                  <View style={styles.checkCircleContainer}>
                    {item.completed ? (
                      <View style={styles.checkedCircle}>
                        <Check size={13} color="#FFFFFF" strokeWidth={3.2} />
                      </View>
                    ) : (
                      <View style={styles.uncheckedCircle} />
                    )}
                  </View>

                  {/* Middle details */}
                  <View style={styles.milestoneInfoCol}>
                    <Text style={styles.milestoneTitle}>{item.title}</Text>
                    {item.date && item.linkText ? (
                      <View style={styles.subtitleRow}>
                        <Text style={styles.milestoneSubtitle}>{item.date} • </Text>
                        <Pressable
                          onPress={() => {
                            if (onViewMilestoneDetail) {
                              onViewMilestoneDetail(item);
                            } else {
                              onUpdateMilestoneStatus?.();
                            }
                          }}
                          hitSlop={4}
                        >
                          <Text
                            style={[
                              styles.linkText,
                              item.linkText === 'View Detail'
                                ? styles.linkTextGreen
                                : styles.linkTextMuted,
                            ]}
                          >
                            {item.linkText}
                          </Text>
                        </Pressable>
                      </View>
                    ) : (
                      <Text style={styles.milestoneSubtitle}>{item.subtitle}</Text>
                    )}
                  </View>

                  {/* Right amounts */}
                  <View style={styles.milestoneAmountCol}>
                    <Text style={styles.milestoneAmount}>{item.amount}</Text>
                    <Text style={styles.milestonePercent}>{item.percentage}</Text>
                  </View>
                </Pressable>

                {/* Red Balance Remaining Banner (Shown when advance is not fully completed) */}
                {item.remainingBalance ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Balance remaining ${item.remainingBalance}`}
                    onPress={() => onUpdateMilestoneStatus?.()}
                    style={({ pressed }) => [
                      styles.balanceRemainingBanner,
                      pressed && styles.balanceBannerPressed,
                    ]}
                  >
                    <Text style={styles.balanceRemainingText}>
                      BALANCE REMAINING: {item.remainingBalance}
                    </Text>
                    <ChevronRight size={14} color="#E53935" strokeWidth={2.4} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>

          {/* Update Milestone Status Button (only when !isCompleted) */}
          {!isCompleted && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Update Milestone Status"
              onPress={onUpdateMilestoneStatus}
              style={({ pressed }) => [
                styles.updateMilestoneBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <View style={styles.updateMilestoneLeft}>
                <RotateCw size={16} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.updateMilestoneText}>
                  Update Milestone Status
                </Text>
              </View>
              <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          )}
        </View>

        {/* ----------------------------------------------------------------
            CARD 4: DOCUMENTS & IMAGES
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            DOCUMENTS & IMAGES
          </Text>

          {/* Thumbnails row */}
          <View style={styles.imageGalleryRow}>
            {milestones.filter((m) => m.completed).length === 1 ? (
              <>
                <MiniReceiptThumbnail />
                <MiniReceiptThumbnail />
              </>
            ) : (
              <>
                <Image
                  source={{ uri: SOLAR_IMAGES[0] }}
                  style={styles.galleryImage}
                  resizeMode="cover"
                />
                <Image
                  source={{ uri: SOLAR_IMAGES[1] }}
                  style={styles.galleryImage}
                  resizeMode="cover"
                />
              </>
            )}
            <View style={styles.moreImagesBox}>
              <FileText size={20} color={GREEN} strokeWidth={2} />
              <Text style={styles.moreImagesText}>+4 More</Text>
            </View>
          </View>

          {/* Full-width Upload Photo Button (only when !isCompleted) */}
          {!isCompleted && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Upload Photo"
              onPress={onUploadPhoto}
              style={({ pressed }) => [
                styles.uploadPhotoFullBtn,
                pressed && styles.actionBtnPressed,
              ]}
            >
              <Camera size={18} color={TEXT_DARK} strokeWidth={2} />
              <Text style={styles.actionBtnText}>Upload Photo</Text>
            </Pressable>
          )}
        </View>

        {/* ----------------------------------------------------------------
            CARD 5: DEFECT LIABILITY PERIOD (Only shown when isCompleted)
           ---------------------------------------------------------------- */}
        {isCompleted && (
          <View style={styles.card}>
            <Text style={styles.cardHeaderTitle}>DEFECT LIABILITY PERIOD</Text>
            <Text style={styles.dlpDescription}>
              Post-installation support for workmanship-related issues during the warranty period.
            </Text>

            <View style={styles.dlpBox}>
              <View style={styles.dlpBoxTopRow}>
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>ACTIVE</Text>
                </View>
                <Text style={styles.dlpDurationText}>1 Year</Text>
              </View>

              <View style={styles.dlpBoxBottomRow}>
                <View style={styles.dlpCol}>
                  <Text style={styles.dlpLabel}>Valid Until</Text>
                  <Text style={styles.dlpValue}>14 Aug 2027</Text>
                </View>
                <View style={[styles.dlpCol, { alignItems: 'flex-end' }]}>
                  <Text style={styles.dlpLabel}>Days Remaining</Text>
                  <Text style={styles.dlpValue}>365 days</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* ----------------------------------------------------------------
            CARD 4: MORE ABOUT CUSTOMER
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            MORE ABOUT CUSTOMER
          </Text>

          {/* Customer Row */}
          <View style={styles.customerRow}>
            <Image
              source={{ uri: CUSTOMER_AVATAR }}
              style={styles.customerAvatar}
              resizeMode="cover"
            />
            <View style={styles.customerInfoCol}>
              <Text style={styles.customerName}>Akash Sangwan</Text>
              <Text style={styles.customerMemberSince}>Member Since 2018</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* View Project Details Button */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View Project Details"
            onPress={onViewProjectDetails}
            style={({ pressed }) => [
              styles.viewDetailsBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <Text style={styles.viewDetailsBtnText}>View Project Details</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* ==================================================================
          OPTIONS MENU MODAL (Three dots) - Frame: width 390, height 252
         ================================================================== */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <Pressable
            style={styles.modalMenuCard}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 1. View Project Details */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View Project Details"
              style={styles.modalMenuItem}
              onPress={() => {
                setMenuVisible(false);
                onViewProjectDetails?.();
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <FileText size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>View Project Details</Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>

            {/* 2. Raise a Dispute */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Raise a Dispute"
              style={styles.modalMenuItem}
              onPress={() => {
                setMenuVisible(false);
                onRaiseDispute?.();
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <Shield size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>Raise a Dispute</Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>

            {/* 3. Need Help */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Need Help"
              style={[styles.modalMenuItem, styles.modalMenuItemLast]}
              onPress={() => {
                setMenuVisible(false);
                if (onNeedHelp) {
                  onNeedHelp();
                } else {
                  onChat?.();
                }
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <HelpCircle size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>Need Help</Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG_GRAY,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    lineHeight: 20,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ScrollView */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },

  /* Cards */
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECEC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 12,
    color: '#787A76',
    letterSpacing: 0.5,
    includeFontPadding: false,
  },

  /* Badges */
  estBadge: {
    minWidth: 146,
    height: 24,
    opacity: 1,
    backgroundColor: '#FFF8EA',
    paddingTop: 5,
    paddingRight: 8,
    paddingBottom: 5,
    paddingLeft: 8,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'Manrope',
    lineHeight: 10,
    color: '#D97706',
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  valueBadge: {
    minWidth: 160,
    height: 22,
    opacity: 1,
    gap: 10,
    backgroundColor: '#007E3E1A',
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 8,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 10,
    color: '#007E3E',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  completedBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'Manrope',
    lineHeight: 10,
    color: GREEN,
    letterSpacing: 0,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },

  /* More Details */
  detailsList: {
    marginTop: 14,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  detailLabel: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
    color: '#787A76',
  },
  detailValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 14,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    color: '#141414',
    includeFontPadding: false,
  },
  detailCostValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    color: GREEN,
    includeFontPadding: false,
  },
  detailDivider: {
    height: 1,
    backgroundColor: '#F5F5F5',
  },

  /* Defect Liability Period */
  dlpDescription: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '400',
    color: '#787A76',
    marginTop: 6,
    lineHeight: 18,
    marginBottom: 14,
  },
  dlpBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  dlpBoxTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activeBadge: {
    backgroundColor: GREEN_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadgeText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
  },
  dlpDurationText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    color: '#141414',
  },
  dlpBoxBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dlpCol: {
    gap: 4,
  },
  dlpLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    color: '#787A76',
  },
  dlpValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 15,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    color: '#141414',
    includeFontPadding: false,
  },

  /* Progress Row */
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#EFEFEF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
  },

  /* Action Buttons */
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: BUTTON_GRAY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnPressed: {
    opacity: 0.8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },

  /* Milestones */
  milestonesList: {
    marginBottom: 16,
  },
  milestoneItemWrap: {
    paddingVertical: 8,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  milestoneBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    textDecorationLine: 'underline',
  },
  linkTextGreen: {
    color: GREEN,
  },
  linkTextMuted: {
    color: TEXT_MUTED,
  },
  balanceRemainingBanner: {
    backgroundColor: '#FEECEC',
    height: 32,
    borderRadius: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginTop: 8,
    marginBottom: 2,
  },
  balanceBannerPressed: {
    opacity: 0.85,
  },
  balanceRemainingText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#E53935',
    letterSpacing: 0.2,
  },
  checkCircleContainer: {
    marginRight: 12,
  },
  checkedCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uncheckedCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: '#D1D5DB',
  },
  milestoneInfoCol: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestoneSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },
  milestoneAmountCol: {
    alignItems: 'flex-end',
  },
  milestoneAmount: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestonePercent: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    marginTop: 2,
  },

  /* Update Milestone Status Button */
  updateMilestoneBtn: {
    width: 306,
    maxWidth: '100%',
    height: 36,
    alignSelf: 'center',
    opacity: 1,
    borderRadius: 100,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  updateMilestoneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  updateMilestoneText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  btnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },

  /* Documents & Images */
  imageGalleryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  galleryImage: {
    flex: 1,
    height: 84,
    borderRadius: 14,
    backgroundColor: '#F0F0F0',
  },
  moreImagesBox: {
    flex: 1,
    height: 84,
    borderRadius: 14,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreImagesText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    marginTop: 4,
  },
  miniReceiptBox: {
    flex: 1,
    height: 84,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECECEC',
    padding: 6,
    justifyContent: 'space-between',
  },
  miniReceiptTitle: {
    fontSize: 9,
    fontWeight: '800',
    fontFamily: 'Manrope',
    color: '#141414',
  },
  miniReceiptHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniReceiptHeadText: {
    fontSize: 6,
    fontWeight: '700',
    color: '#8E8E8E',
  },
  miniReceiptBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  miniReceiptDesc: {
    flex: 1,
    fontSize: 5.5,
    color: '#555555',
    lineHeight: 7,
  },
  miniReceiptAmount: {
    fontSize: 6,
    fontWeight: '700',
    color: '#141414',
  },
  miniReceiptDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 1,
  },
  miniReceiptSumLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniReceiptSumLabel: {
    fontSize: 5.5,
    color: '#666666',
  },
  miniReceiptSumVal: {
    fontSize: 5.5,
    fontWeight: '700',
    color: '#141414',
  },
  miniReceiptTotalLabel: {
    fontSize: 6,
    fontWeight: '800',
    color: '#0066CC',
  },
  miniReceiptTotalVal: {
    fontSize: 6,
    fontWeight: '800',
    color: '#0066CC',
  },
  uploadPhotoFullBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: BUTTON_GRAY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  /* Customer Card */
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E0E0E0',
  },
  customerInfoCol: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  customerMemberSince: {
    fontSize: 12.5,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 14,
  },
  viewDetailsBtn: {
    width: 306,
    maxWidth: '100%',
    height: 36,
    alignSelf: 'center',
    borderRadius: 100,
    backgroundColor: '#007E3E',
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  viewDetailsBtnText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Modal Menu (Frame: width 390, height 252) */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalMenuCard: {
    width: '100%',
    minHeight: 275,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
    paddingTop: 14,
    paddingBottom: 42,
    paddingHorizontal: 20,
    justifyContent: 'space-evenly',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  modalMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  modalMenuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalMenuItemText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#141414',
    includeFontPadding: false,
  },
});

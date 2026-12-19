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
  RotateCw,
  ChevronRight,
  Check,
  Calendar,
  FileText,
  MapPin,
  Zap,
  LayoutGrid,
  Home,
  Shield,
  HelpCircle,
} from 'lucide-react-native';
import VendorAMCVisitDetailsScreen from './VendorAMCVisitDetailsScreen';
import { ProjectItem } from './Ongoing';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const CARD_BG = '#FFFFFF';
const BG_GRAY = '#FAFAFA';
const BORDER_COLOR = '#ECECEC';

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

const CUSTOMER_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80';

export type VisitItem = {
  id: string;
  title: string;
  subtitle: string;
  statusBadge?: string;
  completed: boolean;
  linkText?: string;
};

export const INITIAL_AMC_VISITS: VisitItem[] = [
  {
    id: 'v-1',
    title: '1st VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-2',
    title: '2nd VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-3',
    title: '3rd VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-4',
    title: '4th VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-5',
    title: '5th VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-6',
    title: '6th VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
];

export const SCHEDULED_AMC_VISITS: VisitItem[] = [
  {
    id: 'v-1',
    title: '1st VISIT',
    subtitle: '12 Aug • View Details',
    statusBadge: 'Client Scheduled',
    completed: true,
    linkText: 'View Details',
  },
  {
    id: 'v-2',
    title: '2nd VISIT',
    subtitle: '26 Sep',
    statusBadge: 'You Scheduled',
    completed: false,
  },
  {
    id: 'v-3',
    title: '3rd VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-4',
    title: '4th VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-5',
    title: '5th VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
  {
    id: 'v-6',
    title: '6th VISIT',
    subtitle: 'Yet to be scheduled',
    completed: false,
  },
];

export const DEFAULT_VISITS: VisitItem[] = INITIAL_AMC_VISITS;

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

export type VendorAMCProjectDetailsScreenProps = {
  project?: ProjectItem | null;
  visits?: VisitItem[];
  onToggleVisit?: (id: string) => void;
  onScheduleVisit?: () => void;
  onBack?: () => void;
  onChat?: () => void;
  onUploadPhoto?: () => void;
  onUpdateVisitStatus?: () => void;
  onViewProjectDetails?: () => void;
  onRaiseDispute?: () => void;
  onNeedHelp?: () => void;
};

export default function VendorAMCProjectDetailsScreen({
  project,
  visits: propVisits,
  onToggleVisit,
  onScheduleVisit,
  onBack,
  onChat,
  onUploadPhoto,
  onUpdateVisitStatus,
  onViewProjectDetails,
  onRaiseDispute,
  onNeedHelp,
}: VendorAMCProjectDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);
  const [viewingFirstVisitDetails, setViewingFirstVisitDetails] = useState(false);
  const [internalVisits, setInternalVisits] = useState<VisitItem[]>(DEFAULT_VISITS);

  const visits = propVisits || internalVisits;
  const isFirstVisitScheduled = visits.find((v) => v.id === 'v-1')?.completed ?? false;

  const title = project?.title || 'Solar Array - 10 kW';
  const subtitle = 'Rooftop Solar • AMC-2025-0042';

  const toggleVisit = (id: string) => {
    if (onToggleVisit) {
      onToggleVisit(id);
    } else {
      setInternalVisits((prev) =>
        prev.map((v) => (v.id === id ? { ...v, completed: !v.completed } : v))
      );
    }
  };

  if (viewingFirstVisitDetails) {
    return (
      <VendorAMCVisitDetailsScreen
        onBack={() => setViewingFirstVisitDetails(false)}
      />
    );
  }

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
            CARD 1: PAYMENT STATUS
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          {(() => {
            const completedCount = visits.filter((v) => v.completed).length;
            const totalCount = visits.length;
            const progressPct =
              totalCount > 0
                ? Math.round((completedCount / totalCount) * 100)
                : 0;
            const isAllCompleted = totalCount > 0 && completedCount === totalCount;
            return (
              <>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardHeaderTitle}>PAYMENT STATUS</Text>
                  <View
                    style={[
                      styles.activeBadge,
                      isAllCompleted && styles.completedBadgeSolid,
                    ]}
                  >
                    <Text
                      style={[
                        styles.activeBadgeText,
                        isAllCompleted && styles.completedBadgeTextWhite,
                      ]}
                    >
                      {isAllCompleted ? 'COMPLETED' : 'ACTIVE'}
                    </Text>
                  </View>
                </View>

                {/* Progress Row: Track & X/Y RECEIVED */}
                <View style={styles.progressRow}>
                  <View style={styles.progressBarTrack}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${progressPct}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {completedCount}/{totalCount} RECEIVED
                  </Text>
                </View>
              </>
            );
          })()}

          {/* Big Monthly Amount */}
          <Text style={styles.monthlyAmountText}>₹4,000/mo</Text>

          {/* Chips / Pills Row */}
          <View style={styles.chipsWrapRow}>
            <View style={styles.chipRowInline}>
              <View style={styles.chipPill}>
                <Text style={styles.chipPillText}>
                  Full Payment (12 mo): <Text style={styles.chipBold}>₹24,000</Text>
                </Text>
              </View>
              <View style={styles.chipPill}>
                <Text style={styles.chipPillText}>
                  Total Visit per Year: <Text style={styles.chipBold}>6</Text>
                </Text>
              </View>
            </View>
            <View style={styles.chipPill}>
              <Text style={styles.chipPillText}>
                Coverage: <Text style={styles.chipBold}>AC, Deep Cleaning, Filters</Text>
              </Text>
            </View>
          </View>

          {/* Action Buttons: Upload Photo & Chat */}
          <View style={styles.cardDivider} />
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
              <Camera size={17} color="#2B2B2B" strokeWidth={1.9} />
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
              <MessageSquare size={17} color="#2B2B2B" strokeWidth={1.9} />
              <Text style={styles.actionBtnText}>Chat</Text>
            </Pressable>
          </View>
        </View>

        {/* ----------------------------------------------------------------
            CARD 2: VISIT STATUS
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            VISIT STATUS
          </Text>

          {/* Visits List */}
          <View style={styles.visitsList}>
            {visits.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.visitItemWrap,
                  index !== visits.length - 1 && styles.visitBorder,
                ]}
              >
                <Pressable
                  onPress={() => {
                    // A visit can only be opened once every visit before it is completed.
                    const isUnlocked = visits
                      .slice(0, index)
                      .every((v) => v.completed);
                    if (!isUnlocked) {
                      return;
                    }
                    if (item.id === 'v-1' && !item.completed && onScheduleVisit) {
                      onScheduleVisit();
                    } else if (item.id === 'v-1' && item.completed) {
                      setViewingFirstVisitDetails(true);
                    } else if (item.id === 'v-2' && onUpdateVisitStatus) {
                      onUpdateVisitStatus();
                    } else {
                      toggleVisit(item.id);
                    }
                  }}
                  style={styles.visitItem}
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
                  <View style={styles.visitInfoCol}>
                    <Text style={styles.visitTitle}>{item.title}</Text>
                    {item.linkText ? (
                      <View style={styles.subtitleRow}>
                        <Text style={styles.visitSubtitle}>12 Aug • </Text>
                        <Text style={styles.linkTextGreen}>View Details</Text>
                      </View>
                    ) : (
                      <Text style={styles.visitSubtitle}>{item.subtitle}</Text>
                    )}
                  </View>

                  {/* Right Status Badge / Label */}
                  {item.statusBadge ? (
                    <Text style={styles.statusBadgeText}>
                      {item.statusBadge}
                    </Text>
                  ) : null}
                </Pressable>
              </View>
            ))}
          </View>

          {/* Schedule Your First Visit / Update Visit Status Button */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isFirstVisitScheduled ? 'Update Visit Status' : 'Schedule Your First Visit'}
            onPress={isFirstVisitScheduled ? onUpdateVisitStatus : (onScheduleVisit || onUpdateVisitStatus)}
            style={({ pressed }) => [
              styles.updateVisitBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <View style={styles.updateVisitLeft}>
              <RotateCw size={13} color="#FFFFFF" strokeWidth={2.2} />
              <Text style={styles.updateVisitText}>
                {isFirstVisitScheduled ? 'Update Visit Status' : 'Schedule Your First Visit'}
              </Text>
            </View>
            <ChevronRight size={14} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* ----------------------------------------------------------------
            CARD 3: CONTRACT DURATION
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            CONTRACT DURATION
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <Calendar size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.contractTitle}>12 Months</Text>
              <Text style={styles.contractSubtitle}>June 1, 2025 – May 31, 2026</Text>
            </View>
          </View>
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
            <MiniReceiptThumbnail />
            <MiniReceiptThumbnail />
            <View style={styles.moreImagesBox}>
              <FileText size={20} color={GREEN} strokeWidth={2} />
              <Text style={styles.moreImagesText}>+4 More</Text>
            </View>
          </View>

          {/* Full-width Upload Photo Button */}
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
        </View>

        {/* ----------------------------------------------------------------
            CARD 5: POSTED BY
           ---------------------------------------------------------------- */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            POSTED BY
          </Text>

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
        </View>

        {/* ================================================================
            SECTION: MORE INFORMATION
           ================================================================ */}
        <Text style={styles.sectionHeading}>MORE INFORMATION</Text>

        {/* CARD 6: LOCATION */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            LOCATION
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <MapPin size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.infoTitle}>Cape Town, Western Cape</Text>
              <Text style={styles.infoSubtitle}>Atlantic Seaboard Region</Text>
            </View>
          </View>
        </View>

        {/* CARD 7: SYSTEM SIZE */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            SYSTEM SIZE
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <Zap size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.infoTitle}>3 kWp System Capacity</Text>
              <Text style={styles.infoSubtitle}>
                Suitable for medium-sized homes
              </Text>
            </View>
          </View>
        </View>

        {/* CARD 8: SPECIFICATIONS */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
            SPECIFICATIONS
          </Text>

          {/* Item 1: Solar Panels */}
          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <LayoutGrid size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.infoTitle}>Solar Panels</Text>
              <Text style={styles.infoSubtitle}>
                Generate clean electricity from sunlight
              </Text>
            </View>
          </View>

          <View style={styles.specDivider} />

          {/* Item 2: Residential Property */}
          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <Home size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.infoTitle}>Residential Property</Text>
              <Text style={styles.infoSubtitle}>
                Single family household setup
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ==================================================================
          OPTIONS MENU MODAL (Three dots)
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
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardHeaderTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 13,
    color: '#8A8A8A',
    letterSpacing: 0.5,
    includeFontPadding: false,
  },

  /* Badges */
  activeBadge: {
    backgroundColor: '#E9F6EE',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 100,
  },
  completedBadgeSolid: {
    backgroundColor: GREEN,
  },
  completedBadgeTextWhite: {
    color: '#FFFFFF',
  },
  activeBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    fontFamily: 'Manrope',
    lineHeight: 11,
    color: GREEN,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },

  /* Progress Row */
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  progressBarTrack: {
    width: 218,
    maxWidth: '100%',
    flexShrink: 1,
    height: 8,
    opacity: 1,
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
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    includeFontPadding: false,
  },

  /* Monthly Amount */
  monthlyAmountText: {
    fontSize: 32,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: '#2B2B2B',
    includeFontPadding: false,
    marginBottom: 14,
  },

  /* Chips wrap row */
  chipsWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chipRowInline: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
    width: '100%',
  },
  chipPill: {
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chipPillFlex: {
    flexShrink: 1,
    flexGrow: 1,
    flexBasis: 0,
  },
  chipPillText: {
    fontSize: 11.5,
    fontWeight: '500',
    fontFamily: 'Manrope',
    lineHeight: 14,
    color: '#4A4A4A',
    includeFontPadding: false,
  },
  chipBold: {
    fontWeight: '700',
    color: '#2B2B2B',
  },

  /* Action Buttons */
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 14,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F2F2F2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnPressed: {
    opacity: 0.8,
  },
  actionBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 16,
    color: '#2B2B2B',
    includeFontPadding: false,
  },

  /* Visits List */
  visitsList: {
    marginBottom: 16,
  },
  visitItemWrap: {
    paddingVertical: 12,
  },
  visitBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  visitItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  visitInfoCol: {
    flex: 1,
    gap: 2,
  },
  visitTitle: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  visitSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    lineHeight: 16.8,
    letterSpacing: 0,
    color: TEXT_MUTED,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkTextGreen: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    lineHeight: 16.8,
    letterSpacing: 0,
    textDecorationLine: 'underline',
    color: GREEN,
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
  },

  /* Update Visit Button (Layout: width 306, height 32, #007E3E, radius 100px, padding 12px) */
  updateVisitBtn: {
    width: 306,
    height: 32,
    maxWidth: '100%',
    alignSelf: 'center',
    borderRadius: 100,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginTop: 8,
  },
  btnPressed: {
    opacity: 0.9,
  },
  updateVisitLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  updateVisitText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Generic Info Row */
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  contractTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: 0,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  contractSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 15,
    letterSpacing: 0,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  infoSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
  },
  specDivider: {
    height: 1,
    backgroundColor: '#F5F5F5',
    marginVertical: 12,
  },

  /* Documents & Images */
  imageGalleryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  miniReceiptBox: {
    flex: 1,
    height: 96,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 8,
    justifyContent: 'space-between',
  },
  miniReceiptTitle: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#141414',
  },
  miniReceiptHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniReceiptHeadText: {
    fontSize: 8,
    color: '#9E9E9E',
    fontFamily: 'Manrope',
  },
  miniReceiptBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  miniReceiptDesc: {
    fontSize: 8,
    color: '#616161',
    flex: 1,
    fontFamily: 'Manrope',
  },
  miniReceiptAmount: {
    fontSize: 8,
    fontWeight: '700',
    color: '#141414',
    fontFamily: 'Manrope',
  },
  miniReceiptDivider: {
    height: 0.5,
    backgroundColor: '#E0E0E0',
  },
  miniReceiptSumLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniReceiptSumLabel: {
    fontSize: 7.5,
    color: '#757575',
    fontFamily: 'Manrope',
  },
  miniReceiptSumVal: {
    fontSize: 7.5,
    fontWeight: '600',
    color: '#141414',
    fontFamily: 'Manrope',
  },
  miniReceiptTotalLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: '#141414',
    fontFamily: 'Manrope',
  },
  miniReceiptTotalVal: {
    fontSize: 8,
    fontWeight: '700',
    color: GREEN,
    fontFamily: 'Manrope',
  },
  moreImagesBox: {
    width: 80,
    height: 96,
    borderRadius: 12,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  moreImagesText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
  },
  uploadPhotoFullBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F4F5F2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  /* Customer Row */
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
    gap: 2,
  },
  customerName: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  customerMemberSince: {
    fontSize: 12.5,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
  },

  /* Section Heading */
  sectionHeading: {
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    lineHeight: 16,
    color: '#3E3E3E',
    marginTop: 6,
    marginBottom: -4,
    letterSpacing: 1,
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    includeFontPadding: false,
  },

  /* Modal Menu */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalMenuCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
    paddingTop: 14,
    paddingBottom: 42,
    paddingHorizontal: 20,
    width: '100%',
    minHeight: 275,
    justifyContent: 'space-evenly',
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 16,
  },
  modalMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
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
    color: '#141414',
    includeFontPadding: false,
  },
});

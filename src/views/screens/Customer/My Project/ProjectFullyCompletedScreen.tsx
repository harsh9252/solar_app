import React, { useState } from 'react';
import {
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
  ArrowRight,
  Check,
  FileText,
  Image as ImageIcon,
  Lock,
  MoreHorizontal,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  onViewVendorProfile?: () => void;
  onRaiseServiceRequest?: () => void;
};

export default function ProjectFullyCompletedScreen({
  onBack,
  projectTitle = 'Rooftop Solar',
  projectId = 'ZBE-99201',
  onViewVendorProfile,
  onRaiseServiceRequest,
}: ProjectFullyCompletedScreenProps) {
  const insets = useSafeAreaInsets();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingPhotosDocs, setViewingPhotosDocs] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);
  const [viewingRateVendor, setViewingRateVendor] = useState(false);
  const [viewingDLPRequest, setViewingDLPRequest] = useState(false);
  const [userRating, setUserRating] = useState<number>(0);

  if (viewingDLPRequest) {
    return (
      <RaiseDLPServiceRequestScreen
        onBack={() => setViewingDLPRequest(false)}
        projectTitle={projectTitle}
        projectId={projectId}
      />
    );
  }

  if (viewingRateVendor) {
    return (
      <RateVendorScreen
        onBack={() => setViewingRateVendor(false)}
        initialRating={userRating || 4}
        vendorName="SolarTech Solutions"
        vendorCategory="Residential Solar Panel Installation"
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
        projectTitle={projectTitle}
        projectId={projectId}
      />
    );
  }

  if (viewingDetails) {
    return (
      <ProjectDetailsScreen
        onBack={() => setViewingDetails(false)}
        title="Project Details"
        subtitle={`${projectTitle} • ID: ${projectId}`}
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
        projectTitle={projectTitle}
        projectId={projectId}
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
          <Text style={styles.headerSubtitle}>
            {projectTitle} • ID: {projectId}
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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 40 },
        ]}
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
            Your residential solar installation has been successfully configured, certified, and handed over.
          </Text>

          {/* Photos & Docs / HOTO Documents Button */}
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewingPhotosDocs(true)}
            style={({ pressed }) => [
              styles.photosDocsBtn,
              pressed && styles.pressed,
            ]}
          >
            <ImageIcon size={18} color="#141414" />
            <Text style={styles.photosDocsText}>
              Photos & Docs/HOTO Documents
            </Text>
          </Pressable>
        </View>

        {/* ==================================================================
            2. PROJECT OVERVIEW CARD
           ================================================================== */}
        <View style={styles.card}>
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewTitle}>Residential Solar Installation</Text>
            <Text style={styles.overviewSubtitle}>5 kW • Chandigarh</Text>
          </View>

          <View style={styles.specDivider} />

          <View style={styles.specsTable}>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>System Type</Text>
              <Text style={styles.specValue}>On-Grid Solar</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Project ID</Text>
              <Text style={styles.specValue}>REQ-1024</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Project Duration</Text>
              <Text style={styles.specValue}>24 Days</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Completed On</Text>
              <Text style={styles.specValue}>14 Aug 2026</Text>
            </View>
            <View style={[styles.specRow, styles.specRowLast]}>
              <Text style={styles.specLabelTotal}>Total Project Cost</Text>
              <Text style={styles.specValueTotal}>₹2,85,000</Text>
            </View>
          </View>
        </View>

        {/* ==================================================================
            3. MILESTONES & PAYMENTS
           ================================================================== */}
        <View style={styles.milestonesSection}>
          <Text style={styles.sectionHeading}>Milestones & Payments</Text>

          <View style={styles.milestonesList}>
            {/* Advance */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneCheckIcon}>
                <Check size={14} color="#FFFFFF" strokeWidth={3} />
              </View>
              <View style={styles.milestoneDetails}>
                <Text style={styles.milestoneTitle}>Advance</Text>
                <Text style={styles.milestoneSubtitle}>
                  Paid 12 Aug • Receipt available
                </Text>
              </View>
              <View style={styles.milestoneAmounts}>
                <Text style={styles.milestoneAmountText}>₹1,35,000</Text>
                <Text style={styles.milestonePercentText}>50%</Text>
              </View>
            </View>

            {/* Material delivery */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneCheckIcon}>
                <Check size={14} color="#FFFFFF" strokeWidth={3} />
              </View>
              <View style={styles.milestoneDetails}>
                <Text style={styles.milestoneTitle}>Material delivery</Text>
                <Text style={styles.milestoneSubtitle}>
                  Paid 12 Aug • Receipt available
                </Text>
              </View>
              <View style={styles.milestoneAmounts}>
                <Text style={styles.milestoneAmountText}>₹1,08,000</Text>
                <Text style={styles.milestonePercentText}>40%</Text>
              </View>
            </View>

            {/* Installation complete */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneCheckIcon}>
                <Check size={14} color="#FFFFFF" strokeWidth={3} />
              </View>
              <View style={styles.milestoneDetails}>
                <Text style={styles.milestoneTitle}>Installation complete</Text>
                <Text style={styles.milestoneSubtitle}>
                  Paid 12 Aug • Receipt available
                </Text>
              </View>
              <View style={styles.milestoneAmounts}>
                <Text style={styles.milestoneAmountText}>₹13,500</Text>
                <Text style={styles.milestonePercentText}>5%</Text>
              </View>
            </View>

            {/* Final approval */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneCheckIcon}>
                <Check size={14} color="#FFFFFF" strokeWidth={3} />
              </View>
              <View style={styles.milestoneDetails}>
                <Text style={styles.milestoneTitle}>Final approval</Text>
                <Text style={styles.milestoneSubtitle}>
                  Paid 12 Aug • Receipt available
                </Text>
              </View>
              <View style={styles.milestoneAmounts}>
                <Text style={styles.milestoneAmountText}>₹13,500</Text>
                <Text style={styles.milestonePercentText}>5%</Text>
              </View>
            </View>
          </View>
        </View>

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

          {/* Active Period Info Box */}
          <View style={styles.defectPeriodBox}>
            <View style={styles.defectPeriodTopRow}>
              <View style={styles.activePill}>
                <Text style={styles.activePillText}>ACTIVE</Text>
              </View>
              <Text style={styles.periodDurationText}>1 Year</Text>
            </View>

            <View style={styles.defectPeriodBottomRow}>
              <View style={styles.defectPeriodCol}>
                <Text style={styles.defectPeriodLabel}>Valid Until</Text>
                <Text style={styles.defectPeriodValue}>14 Aug 2027</Text>
              </View>
              <View style={[styles.defectPeriodCol, styles.defectPeriodColRight]}>
                <Text style={styles.defectPeriodLabel}>Days Remaining</Text>
                <Text style={styles.defectPeriodValue}>365 days</Text>
              </View>
            </View>
          </View>

          {/* Raise Service Request Row */}
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (onRaiseServiceRequest) {
                onRaiseServiceRequest();
              } else {
                setViewingDLPRequest(true);
              }
            }}
            style={({ pressed }) => [
              styles.serviceRequestRow,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.serviceRequestIconBox}>
              <FileText size={18} color="#141414" strokeWidth={2} />
            </View>
            <View style={styles.serviceRequestInfo}>
              <Text style={styles.serviceRequestTitle}>Raise Service Request</Text>
              <Text style={styles.serviceRequestSub}>
                Report installation or workmanship issues
              </Text>
            </View>
            <ArrowRight size={18} color="#141414" strokeWidth={2} />
          </Pressable>
        </View>

        {/* ==================================================================
            5. INSTALLED BY VENDOR CARD & FEEDBACK
           ================================================================== */}
        <View style={styles.installedBySection}>
          <Text style={styles.installedByHeading}>INSTALLED BY</Text>

          <View style={styles.card}>
            {/* Vendor Profile Info */}
            <View style={styles.vendorRow}>
              <View style={styles.vendorAvatar}>
                <Text style={styles.vendorAvatarText}>ST</Text>
              </View>
              <View style={styles.vendorInfo}>
                <Text style={styles.vendorName}>SolarTech Solutions</Text>
                <View style={styles.vendorRatingRow}>
                  <Text style={styles.vendorStarText}>★ 4.8</Text>
                  <Text style={styles.vendorDot}>•</Text>
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedBadgeText}>Verified Vendor</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* View Vendor Profile Button */}
            <Pressable
              accessibilityRole="button"
              onPress={onViewVendorProfile}
              style={({ pressed }) => [
                styles.viewVendorBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.viewVendorBtnText}>View Vendor Profile</Text>
            </Pressable>

            <View style={styles.specDivider} />

            {/* Experience Rating */}
            <View style={styles.feedbackSection}>
              <Text style={styles.feedbackHeading}>HOW WAS YOUR EXPERIENCE?</Text>
              <Text style={styles.feedbackSub}>
                Your feedback helps us improve the solar marketplace.
              </Text>

              {/* Star Rating Row */}
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((starIndex) => {
                  const filled = userRating >= starIndex;
                  return (
                    <Pressable
                      key={starIndex}
                      accessibilityRole="button"
                      accessibilityLabel={`Rate ${starIndex} stars`}
                      onPress={() => {
                        setUserRating(starIndex);
                        setViewingRateVendor(true);
                      }}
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
            </View>
          </View>
        </View>
      </ScrollView>

      {/* More Options Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        onViewProjectDetails={() => setViewingDetails(true)}
        showDispute={false}
        onNeedHelp={() => setMoreMenuOpen(false)}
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
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  starTouch: {
    padding: 2,
  },
});

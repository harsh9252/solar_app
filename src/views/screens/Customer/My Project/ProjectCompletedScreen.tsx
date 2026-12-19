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
  AlertCircle,
  ArrowLeft,
  Check,
  Disc,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Star,
} from 'lucide-react-native';
import { Svg, Circle, Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ProjectMoreSheet from './ProjectMoreSheet';
import PhotosAndDocumentsScreen from './PhotosAndDocumentsScreen';
import ProjectDetailsScreen from './ProjectDetailsScreen';
import RaiseDisputeScreen from './RaiseDisputeScreen';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';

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

export type ProjectCompletedScreenProps = {
  onBack?: () => void;
  onPayNow?: () => void;
  onPhotosDocs?: () => void;
  onChat?: () => void;
  onShare?: () => void;
  onDownload?: () => void;
  onViewVendorProfile?: () => void;
  onRaiseDispute?: () => void;
  onCancelProject?: () => void;
  onNeedHelp?: () => void;
  onViewProjectDetails?: () => void;
  projectTitle?: string;
  projectId?: string;
  progressPercent?: number;
};

export default function ProjectCompletedScreen({
  onBack,
  onPayNow,
  onPhotosDocs,
  onChat,
  onShare,
  onDownload,
  onViewVendorProfile,
  onRaiseDispute,
  onCancelProject,
  onNeedHelp,
  onViewProjectDetails,
  projectTitle = 'Rooftop Solar',
  projectId = 'ZBE-99201',
  progressPercent = 65,
}: ProjectCompletedScreenProps) {
  const insets = useSafeAreaInsets();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingPhotosDocs, setViewingPhotosDocs] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);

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
        onCancelProject={onCancelProject}
        onRaiseDispute={onRaiseDispute}
        onNeedHelp={onNeedHelp}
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

  // Circular progress calculation
  const size = 110;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * progressPercent) / 100;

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
          <Text style={styles.headerTitle}>
            Project Completed • {progressPercent}%
          </Text>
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
          <MoreHorizontal size={20} color="#141414" strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 36 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Progress & Details Section */}
        <View style={styles.progressSection}>
          {/* Circular Progress Gauge */}
          <View style={styles.circleWrap}>
            <Svg width={size} height={size}>
              {/* Background Track */}
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="#E8F5E9"
                strokeWidth={strokeWidth}
                fill="none"
              />
              {/* Green Progress Arc */}
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={GREEN}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            </Svg>
            <View style={styles.circleInner}>
              <Text style={styles.circlePercent}>{progressPercent}%</Text>
              <Text style={styles.circleLabel}>COMPLETE</Text>
            </View>
          </View>

          {/* Right Status Text */}
          <View style={styles.statusInfoWrap}>
            <Text style={styles.statusMainHeading}>
              Installation in{'\n'}progress
            </Text>
            <Text style={styles.estDateText}>
              Est. completion: <Text style={styles.estDateBold}>24 Oct</Text>
            </Text>
          </View>
        </View>

        {/* Action Buttons Row: Photos & Docs + Chat */}
        <View style={styles.topActionsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setViewingPhotosDocs(true);
              onPhotosDocs?.();
            }}
            style={({ pressed }) => [
              styles.secondaryActionBtn,
              pressed && styles.pressed,
            ]}
          >
            <ImageIcon size={18} color="#141414" strokeWidth={2} />
            <Text style={styles.secondaryActionText}>Photos & Docs</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onChat}
            style={({ pressed }) => [
              styles.secondaryActionBtn,
              pressed && styles.pressed,
            ]}
          >
            <MessageSquare size={18} color="#141414" strokeWidth={2} />
            <Text style={styles.secondaryActionText}>Chat</Text>
          </Pressable>
        </View>

        {/* Primary Action Row: Pay Now + Download Button */}
        <View style={styles.payNowRow}>
          <Pressable
            accessibilityRole="button"
            onPress={onPayNow}
            style={({ pressed }) => [
              styles.payNowBtn,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.payNowGradientWrap} pointerEvents="none">
              <Svg width="100%" height="100%">
                <Defs>
                  <RadialGradient
                    id="payNowRadial"
                    cx="50%"
                    cy="50%"
                    rx="50%"
                    ry="50%"
                    fx="50%"
                    fy="50%"
                    gradientUnits="userSpaceOnUse"
                  >
                    <Stop offset="0%" stopColor="#FFE2AB" stopOpacity="1" />
                    <Stop offset="100%" stopColor="#F7B53A" stopOpacity="1" />
                  </RadialGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  rx={42}
                  fill="url(#payNowRadial)"
                />
              </Svg>
            </View>
            <FileText size={16} color="#141414" strokeWidth={2.2} />
            <Text style={styles.payNowBtnText}>Pay Now</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Download project files"
            onPress={onDownload || onShare}
            style={({ pressed }) => [
              styles.downloadBtn,
              pressed && styles.pressed,
            ]}
          >
            <Download size={18} color="#141414" strokeWidth={2} />
          </Pressable>
        </View>

        {/* Amber Escrow Disclaimer Banner */}
        <View style={styles.warningBanner}>
          <View style={styles.warningIconBox}>
            <AlertCircle size={18} color="#E59819" strokeWidth={2.2} />
          </View>
          <Text style={styles.warningText}>
            Payments route through ZBE first and release to the vendor per milestone
            — <Text style={styles.warningBold}>never pay outside the app.</Text>
          </Text>
        </View>

        {/* Milestones & Payments Section */}
        <View style={styles.milestonesSection}>
          <Text style={styles.milestonesTitle}>Milestones & Payments</Text>

          {/* 1. Advance (Completed) */}
          <View style={styles.milestoneItem}>
            <View style={styles.milestoneIconCompleted}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
            </View>
            <View style={styles.milestoneTextCol}>
              <Text style={styles.milestoneItemTitle}>Advance</Text>
              <Text style={styles.milestoneItemSubGreen}>
                Paid 12 Aug • Receipt available
              </Text>
            </View>
            <View style={styles.milestoneAmountRow}>
              <Text style={styles.milestoneAmountText}>₹1,35,000</Text>
              <Text style={styles.milestonePercentText}>50%</Text>
            </View>
          </View>

          {/* 2. Material delivery (Completed) */}
          <View style={styles.milestoneItem}>
            <View style={styles.milestoneIconCompleted}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
            </View>
            <View style={styles.milestoneTextCol}>
              <Text style={styles.milestoneItemTitle}>Material delivery</Text>
              <Text style={styles.milestoneItemSubGreen}>
                Paid 12 Aug • Receipt available
              </Text>
            </View>
            <View style={styles.milestoneAmountRow}>
              <Text style={styles.milestoneAmountText}>₹1,08,000</Text>
              <Text style={styles.milestonePercentText}>40%</Text>
            </View>
          </View>

          {/* 3. Installation Complete (Due / In Progress) */}
          <View style={styles.milestoneItem}>
            <View style={styles.milestoneIconCurrent}>
              <Disc size={18} color="#E59819" strokeWidth={2.4} />
            </View>
            <View style={styles.milestoneTextCol}>
              <Text style={styles.milestoneItemTitle}>Installation Complete</Text>
              <Text style={styles.milestoneItemSubMuted}>
                Due on completion of current stage
              </Text>
            </View>
            <View style={styles.milestoneAmountRow}>
              <Text style={styles.milestoneAmountText}>₹13,500</Text>
              <Text style={styles.milestonePercentText}>5%</Text>
            </View>
          </View>

          {/* 4. Final approval (Upcoming) */}
          <View style={styles.milestoneItem}>
            <View style={styles.milestoneIconUpcoming} />
            <View style={styles.milestoneTextCol}>
              <Text style={styles.milestoneItemTitle}>Final approval</Text>
              <Text style={styles.milestoneItemSubMuted}>
                Released after your OTP handover
              </Text>
            </View>
            <View style={styles.milestoneAmountRow}>
              <Text style={styles.milestoneAmountText}>₹13,500</Text>
              <Text style={styles.milestonePercentText}>5%</Text>
            </View>
          </View>
        </View>

        {/* Completion Handover OTP Card */}
        <View style={styles.otpCard}>
          <View style={styles.otpHeaderRow}>
            <Lock size={15} color={GREEN} strokeWidth={2.4} />
            <Text style={styles.otpBadgeTitle}>COMPLETION HANDOVER OTP</Text>
          </View>

          <Text style={styles.otpHeadline}>
            Share this OTP with your vendor to mark the project as complete
          </Text>

          <Text style={styles.otpDescription}>
            Inspect the installation first. Share this 4-digit code only when
            completely satisfied with the setup.
          </Text>

          {/* 4 Digit Boxes: 8 1 7 3 */}
          <View style={styles.otpBoxesRow}>
            {['8', '1', '7', '3'].map((digit, index) => (
              <View key={index} style={styles.otpDigitBox}>
                <Text style={styles.otpDigitText}>{digit}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Installed By Card */}
        <View style={styles.vendorCard}>
          <Text style={styles.vendorCardHeading}>INSTALLED BY</Text>

          <View style={styles.vendorRow}>
            {/* ST Monogram */}
            <View style={styles.vendorMonogramBox}>
              <Text style={styles.vendorMonogramText}>ST</Text>
            </View>

            {/* Vendor Details */}
            <View style={styles.vendorInfoCol}>
              <Text style={styles.vendorNameText}>SolarTech Solutions</Text>
              <View style={styles.vendorMetaRow}>
                <Star size={13} color="#F7B53A" fill="#F7B53A" />
                <Text style={styles.vendorRatingText}>4.8</Text>
                <Text style={styles.vendorBulletText}>•</Text>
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
              styles.viewProfileBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.viewProfileBtnText}>View Vendor Profile</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* More Options Bottom Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        onViewProjectDetails={() => {
          setViewingDetails(true);
          onViewProjectDetails?.();
        }}
        onRaiseDispute={() => {
          setViewingDispute(true);
          onRaiseDispute?.();
        }}
        onCancelProject={onCancelProject}
        onNeedHelp={onNeedHelp}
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: '#3E3E3E',
    textAlign: 'center',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'center',
    includeFontPadding: false,
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },

  /* Progress Section */
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 20,
    marginBottom: 16,
  },
  circleWrap: {
    width: 110,
    height: 110,
    opacity: 1,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleInner: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlePercent: {
    fontFamily: 'Outfit',
    fontSize: 32,
    fontWeight: '700',
    color: '#111612',
    lineHeight: 32,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  circleLabel: {
    fontFamily: 'Inter',
    fontSize: 9,
    fontWeight: '600',
    lineHeight: 9,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: '#565D58',
    includeFontPadding: false,
  },
  statusInfoWrap: {
    flex: 1,
    gap: 6,
  },
  statusMainHeading: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  estDateText: {
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 19.6,
    letterSpacing: 0,
    color: MUTED,
  },
  estDateBold: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 19.6,
    color: '#3E3E3E',
  },

  /* Action Buttons Row */
  topActionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  secondaryActionBtn: {
    flex: 1,
    height: 43,
    borderRadius: 30,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E5E0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    opacity: 1,
  },
  secondaryActionText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    color: INK,
  },

  /* Pay Now Row */
  payNowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 18,
  },
  payNowBtn: {
    flex: 1,
    height: 43,
    borderRadius: 42,
    backgroundColor: '#F7B53A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 12,
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#EAA018',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6.5,
    elevation: 4,
  },
  payNowGradientWrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    borderRadius: 42,
    overflow: 'hidden',
  },
  payNowBtnText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: INK,
  },
  downloadBtn: {
    width: 43,
    height: 43,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E6E5E0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Warning Banner */
  warningBanner: {
    width: '100%',
    minHeight: 66,
    backgroundColor: '#F7B53A1A',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5E5',
    paddingTop: 16,
    paddingRight: 24,
    paddingBottom: 16,
    paddingLeft: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    opacity: 1,
  },
  warningIconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningText: {
    flex: 1,
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16.8,
    letterSpacing: 0,
    color: '#3E3E3E',
  },
  warningBold: {
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16.8,
    letterSpacing: 0,
    color: '#3E3E3E',
  },

  /* Milestones Section */
  milestonesSection: {
    paddingHorizontal: 16,
    gap: 16,
  },
  milestonesTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: -0.3,
    color: '#3E3E3E',
    marginBottom: 4,
    includeFontPadding: false,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  milestoneIconCompleted: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneIconCurrent: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneIconUpcoming: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  milestoneTextCol: {
    flex: 1,
    gap: 2,
  },
  milestoneItemTitle: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: -0.28,
    color: INK,
  },
  milestoneItemSubGreen: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: 0,
    color: GREEN,
  },
  milestoneItemSubMuted: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
    letterSpacing: 0,
    color: '#787A76',
  },
  milestoneAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  milestoneAmountText: {
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
  },
  milestonePercentText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: '#565D58',
  },

  /* Handover OTP Card */
  otpCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 24,
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  otpHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  otpBadgeTitle: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
    letterSpacing: 0.5,
  },
  otpHeadline: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 16,
    fontWeight: '700',
    color: INK,
    lineHeight: 22,
  },
  otpDescription: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#787A76',
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  otpDigitBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 2,
  },
  otpDigitText: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 26,
    fontWeight: '700',
    color: INK,
  },

  /* Installed By Card */
  vendorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  vendorCardHeading: {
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
  vendorMonogramBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorMonogramText: {
    fontFamily: 'Bricolage Grotesque',
    fontSize: 18,
    fontWeight: '800',
    color: GREEN,
  },
  vendorInfoCol: {
    flex: 1,
    gap: 4,
  },
  vendorNameText: {
    fontFamily: BRICOLAGE_EXTRABOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  vendorMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vendorRatingText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: INK,
  },
  vendorBulletText: {
    color: MUTED,
    fontSize: 12,
  },
  verifiedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedBadgeText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '600',
    color: GREEN,
  },
  viewProfileBtn: {
    height: 46,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewProfileBtnText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: GREEN,
  },
});

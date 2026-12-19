import React from 'react';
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
  Calendar,
  Home,
  MapPin,
  MoreHorizontal,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';
const PAGE = 20;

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

export type RecommendationScreenProps = {
  onBack?: () => void;
  onMore?: () => void;
  headerTitle?: string;
  projectMeta?: string;
};

interface StepItem {
  id: string;
  title: string;
  date: string;
  description: string;
  status: 'completed' | 'active' | 'pending';
}

const TIMELINE_STEPS: StepItem[] = [
  {
    id: '1',
    title: 'Requirement\nSubmitted',
    date: '12 Oct, 10:30 AM',
    description: 'Your system installation requirement was captured successfully.',
    status: 'completed',
  },
  {
    id: '2',
    title: 'Admin\nReview',
    date: '12 Oct, 02:15 PM',
    description: 'Average energy bill calculations completed by specialists.',
    status: 'completed',
  },
  {
    id: '3',
    title: 'Capacity\nRecommended',
    date: '13 Oct, 09:00 AM',
    description: 'Ideal system capacity optimized at 5 kW for residential structure.',
    status: 'pending',
  },
];

interface CheckItem {
  id: string;
  icon: typeof Calendar;
  title: string;
  description: string;
}

const REASSESSMENT_CHECKS: CheckItem[] = [
  {
    id: '1',
    icon: Calendar,
    title: 'Monthly Consumption',
    description:
      'Analyzing average kWh usage across submitted 6-month statements.',
  },
  {
    id: '2',
    icon: Home,
    title: 'Property Assessment',
    description:
      'Checking shadow-free rooftop space and structural parameters.',
  },
  {
    id: '3',
    icon: MapPin,
    title: 'Location Analysis',
    description:
      'Calculating average peak sun hours specific to Chandigarh grid.',
  },
  {
    id: '4',
    icon: Zap,
    title: 'Solar Potential',
    description:
      'Estimating total system offset to guarantee maximum net-metering benefit.',
  },
];

export default function RecommendationScreen({
  onBack,
  onMore,
  headerTitle = 'Under Review',
  projectMeta = 'Rooftop Solar • ID: ZBE-99201',
}: RecommendationScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.navWrap, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <ArrowLeft size={18} color="#3E3E3E" strokeWidth={2} />
            </Pressable>
            <View style={styles.headerTitles}>
              <Text style={styles.headerMainTitle}>{headerTitle}</Text>
              <Text style={styles.headerSubtitle}>{projectMeta}</Text>
            </View>
          </View>

          <Pressable
            accessibilityLabel="More options"
            accessibilityRole="button"
            hitSlop={10}
            onPress={onMore}
            style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
          >
            <MoreHorizontal size={20} color="#3E3E3E" strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Subtitle */}
        <Text style={styles.heading}>Request Under Review</Text>
        <Text style={styles.headingDesc}>
          Our solar experts are actively reviewing your energy requirements and
          rooftop parameters to calculate the ideal system capacity.
        </Text>

        {/* Timeline Stepper Card */}
        <View style={styles.stepperCard}>
          {TIMELINE_STEPS.map((step, index) => {
            const isLast = index === TIMELINE_STEPS.length - 1;
            const isDone = step.status === 'completed';

            return (
              <View key={step.id} style={styles.stepRow}>
                {/* Node & Connecting Line */}
                <View style={styles.timelineTrack}>
                  <View
                    style={[
                      styles.stepDot,
                      isDone ? styles.stepDotDone : styles.stepDotPending,
                    ]}
                  />
                  {!isLast ? (
                    <View
                      style={[
                        styles.stepLine,
                        isDone ? styles.stepLineDone : styles.stepLinePending,
                      ]}
                    />
                  ) : null}
                </View>

                {/* Step Details */}
                <View style={[styles.stepContent, isLast && styles.stepContentLast]}>
                  <View style={styles.stepHeader}>
                    <Text
                      style={[
                        styles.stepTitle,
                        !isDone && styles.stepTitlePending,
                      ]}
                    >
                      {step.title}
                    </Text>
                    <Text style={styles.stepDate}>{step.date}</Text>
                  </View>
                  <Text style={styles.stepDesc}>{step.description}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Reassessment Checks Title */}
        <Text style={styles.sectionHeader}>REASSESSMENT CHECKS</Text>

        {/* Reassessment Checks List */}
        <View style={styles.checksList}>
          {REASSESSMENT_CHECKS.map((check, index) => {
            const Icon = check.icon;
            const isLast = index === REASSESSMENT_CHECKS.length - 1;

            return (
              <React.Fragment key={check.id}>
                <View style={styles.checkRow}>
                  <View style={styles.checkIconBox}>
                    <Icon size={17} color={GREEN} strokeWidth={2} />
                  </View>
                  <View style={styles.checkCopy}>
                    <Text style={styles.checkTitle}>{check.title}</Text>
                    <Text style={styles.checkDesc}>{check.description}</Text>
                  </View>
                </View>
                {!isLast ? <View style={styles.checkDivider} /> : null}
              </React.Fragment>
            );
          })}
        </View>
      </ScrollView>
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
  },

  /* Header */
  navWrap: {
    width: '100%',
    backgroundColor: '#FFFFFF',
  },
  header: {
    width: '100%',
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 16,
    paddingBottom: 12,
    paddingLeft: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    opacity: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F5F2',
  },
  headerTitles: {
    flex: 1,
    gap: 2,
  },
  headerMainTitle: {
    color: INK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 22,
    includeFontPadding: false,
  },
  headerSubtitle: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 15,
  },
  moreButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: PAGE,
    paddingTop: 18,
  },

  heading: {
    color: INK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    includeFontPadding: false,
    marginBottom: 8,
  },
  headingDesc: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 20,
  },

  /* Stepper Card */
  stepperCard: {
    backgroundColor: '#F5F4F0',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 24,
  },
  stepRow: {
    flexDirection: 'row',
  },
  timelineTrack: {
    width: 20,
    alignItems: 'center',
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  stepDotDone: {
    backgroundColor: GREEN,
  },
  stepDotPending: {
    backgroundColor: '#8C8C8C',
  },
  stepLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  stepLineDone: {
    backgroundColor: GREEN,
  },
  stepLinePending: {
    backgroundColor: '#A0A0A0',
  },
  stepContent: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 20,
  },
  stepContentLast: {
    paddingBottom: 0,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 6,
  },
  stepTitle: {
    color: INK,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
    flex: 1,
  },
  stepTitlePending: {
    color: '#3E3E3E',
  },
  stepDate: {
    color: '#8C8C8C',
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '400',
  },
  stepDesc: {
    color: '#707070',
    fontFamily: 'Manrope',
    fontSize: 12,
    lineHeight: 16,
  },

  /* Reassessment Checks */
  sectionHeader: {
    color: '#3E3E3E',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0.5,
    includeFontPadding: false,
    marginBottom: 14,
  },
  checksList: {
    gap: 12,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    marginTop: 3,
    backgroundColor: '#EAF6EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCopy: {
    flex: 1,
    gap: 6,
  },
  checkTitle: {
    color: '#3E3E3E',
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  checkDesc: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 12,
    lineHeight: 16,
  },
  checkDivider: {
    height: 1,
    backgroundColor: '#F2F2F2',
    marginVertical: 4,
  },
});

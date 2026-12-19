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
import { ArrowLeft, Check, ChevronRight, Clock } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DisputeDetailsScreen from '../Customer/DisputeDetailsScreen';
import DlpSubmitApprovalScreen from './DlpSubmitApprovalScreen';

const GREEN = '#007E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const GOLD = '#F7B53A';
const GOLD_TINT = '#FFF1D6';
const GREEN_TINT = '#E8F5E9';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | '800' | undefined>({
  ios: '700',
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

// Resolved badge gradient (#77C34B -> #469319) via react-native-svg
function ResolvedGradient() {
  return (
    <View style={styles.resolvedGradient} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="dlpResolvedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="19.78%" stopColor="#77C34B" />
            <Stop offset="62.66%" stopColor="#469319" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dlpResolvedGrad)" />
      </Svg>
    </View>
  );
}

type DlpTab = 'new' | 'progress' | 'resolved';

type DlpRequest = {
  id: string;
  title: string;
  projectId: string;
  issue: string;
  status: DlpTab;
  timeLeft?: string;
  reviewedAt?: string;
};

const DLP_REQUESTS: DlpRequest[] = [
  {
    id: 'dlp-new-1',
    title: 'Solar Array - 10 kW',
    projectId: 'ZBE-99201',
    issue: 'Inverter Charging Issue',
    status: 'new',
    timeLeft: '12:32 Hr Left',
  },
  {
    id: 'dlp-new-2',
    title: 'Solar Array - 10 kW',
    projectId: 'ZBE-99201',
    issue: 'Inverter Charging Issue',
    status: 'new',
    timeLeft: '12:32 Hr Left',
  },
  {
    id: 'dlp-progress-1',
    title: 'Solar Array - 10 kW',
    projectId: 'ZBE-99201',
    issue: 'Inverter Charging Issue',
    status: 'progress',
    reviewedAt: 'Reviewed Today',
  },
  {
    id: 'dlp-resolved-1',
    title: 'Solar Array - 10 kW',
    projectId: 'ZBE-99201',
    issue: 'Inverter Charging Issue',
    status: 'resolved',
  },
];

const TABS: { key: DlpTab; label: string; width: number }[] = [
  { key: 'new', label: 'New', width: 74 },
  { key: 'progress', label: 'In Progress', width: 107 },
  { key: 'resolved', label: 'Resolved', width: 99 },
];

export type VendorDlpRequestsScreenProps = {
  onBack?: () => void;
  onGoHome?: () => void;
  onViewDetails?: (request: { id: string; title: string }) => void;
  onViewProjectDetails?: () => void;
  onNeedHelp?: () => void;
};

export default function VendorDlpRequestsScreen({
  onBack,
  onGoHome,
  onViewDetails,
  onViewProjectDetails,
  onNeedHelp,
}: VendorDlpRequestsScreenProps) {
  const insets = useSafeAreaInsets();
  const [requestsList, setRequestsList] = useState<DlpRequest[]>(DLP_REQUESTS);
  const [activeTab, setActiveTab] = useState<DlpTab>('new');
  const [selectedRequest, setSelectedRequest] = useState<DlpRequest | null>(null);
  const [justReviewed, setJustReviewed] = useState(false);
  const [showSubmitApproval, setShowSubmitApproval] = useState(false);

  if (selectedRequest && showSubmitApproval) {
    return (
      <DlpSubmitApprovalScreen
        onBack={() => setShowSubmitApproval(false)}
        onNo={() => setShowSubmitApproval(false)}
        onSubmit={() => {
          const updated: DlpRequest = {
            ...selectedRequest,
            status: 'resolved',
            timeLeft: undefined,
            reviewedAt: undefined,
          };
          setRequestsList((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          setShowSubmitApproval(false);
          setSelectedRequest(null);
          if (onGoHome) {
            onGoHome();
          } else {
            setActiveTab('resolved');
          }
        }}
      />
    );
  }

  if (selectedRequest) {
    const isNew = selectedRequest.status === 'new';
    const isProgress = selectedRequest.status === 'progress';
    const isResolved = selectedRequest.status === 'resolved';
    return (
      <DisputeDetailsScreen
        title="Service Request Details"
        reasonHeading="Service Request Reason"
        resolvedHeading="Service Request Resolved"
        showResolvedCard={isResolved || justReviewed}
        hideResolvedStep={true}
        reviewStepActive={justReviewed && !isResolved}
        reviewStepCompleted={isProgress && !justReviewed}
        ctaLabel={
          isNew ? 'Request Reviewed' : isProgress ? 'DLP Resolving' : undefined
        }
        ctaVariant={isNew ? 'solid' : 'outline'}
        onCtaPress={() => {
          if (isNew) {
            const updated: DlpRequest = {
              ...selectedRequest,
              status: 'progress',
              timeLeft: undefined,
              reviewedAt: 'Reviewed Today',
            };
            setRequestsList((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item)),
            );
            setJustReviewed(true);
            setSelectedRequest(updated);
          } else {
            setShowSubmitApproval(true);
          }
        }}
        projectName="Solar Roof - 5kW"
        disputeReason="Delayed Installation"
        initialResolved={isResolved}
        onViewProjectDetails={onViewProjectDetails}
        onNeedHelp={onNeedHelp}
        onBack={() => {
          setJustReviewed(false);
          setSelectedRequest(null);
        }}
      />
    );
  }

  const requests = requestsList.filter((item) => item.status === activeTab);
  const countFor = (tab: DlpTab) =>
    requestsList.filter((item) => item.status === tab).length;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK — same as every other vendor screen
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 38 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>All DLP Requests</Text>
      </View>

      {/* ==================================================================
          2. STATUS TABS — height 32, radius 100, padding 8/14
         ================================================================== */}
      <View style={styles.tabsRow}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={`${tab.label} (${countFor(tab.key)})`}
              accessibilityState={{ selected: isActive }}
              onPress={() => setActiveTab(tab.key)}
              style={({ pressed }) => [
                styles.tabBtn,
                { width: tab.width },
                isActive ? styles.tabBtnActive : styles.tabBtnInactive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={isActive ? styles.tabTextActive : styles.tabTextInactive}
                numberOfLines={1}
              >
                {tab.label} ({countFor(tab.key)})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ==================================================================
          3. DLP REQUEST CARDS — same card treatment as the rest of the app
         ================================================================== */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {requests.map((request) => (
          <View key={request.id} style={styles.card}>
            <View style={styles.cardTopRow}>
              {request.status === 'new' ? (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>NEW REQUEST</Text>
                </View>
              ) : request.status === 'progress' ? (
                <View style={styles.reviewBadge}>
                  <Text style={styles.reviewBadgeText}>UNDER REVIEW</Text>
                </View>
              ) : (
                <View style={styles.resolvedBadge}>
                  <ResolvedGradient />
                  <Text style={styles.resolvedBadgeText}>RESOLVED</Text>
                </View>
              )}

              {request.timeLeft ? (
                <View style={styles.timeLeftBadge}>
                  <Clock size={11} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.timeLeftText}>{request.timeLeft}</Text>
                </View>
              ) : null}

              {request.reviewedAt ? (
                <View style={styles.reviewedBadge}>
                  <Check size={11} color={GREEN} strokeWidth={2.6} />
                  <Text style={styles.reviewedText}>{request.reviewedAt}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.cardTitleCol}>
              <Text style={styles.cardTitle}>{request.title}</Text>
              <Text style={styles.cardMeta}>
                ID: {request.projectId} • {request.issue}
              </Text>
            </View>

            <View style={styles.cardDivider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View details for ${request.title}`}
              onPress={() => {
                setJustReviewed(false);
                setSelectedRequest(request);
                onViewDetails?.({ id: request.id, title: request.title });
              }}
              style={({ pressed }) => [
                styles.viewDetailsBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.viewDetailsText}>View Details</Text>
              <ChevronRight size={14} color="#FFFFFF" strokeWidth={2.6} />
            </Pressable>
          </View>
        ))}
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
    opacity: 0.9,
  },

  /* ---------- Header ---------- */
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },

  /* ---------- Tabs ---------- */
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  tabBtn: {
    height: 32,
    borderRadius: 100,
    paddingTop: 8,
    paddingRight: 10,
    paddingBottom: 8,
    paddingLeft: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  tabBtnInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  tabTextActive: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  tabTextInactive: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },

  /* ---------- Cards ---------- */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 12,
    paddingTop: 4,
  },
  card: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    padding: 14,
    gap: 10,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newBadge: {
    width: 87,
    height: 24,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 14,
    backgroundColor: GREEN_TINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: GREEN,
    includeFontPadding: false,
  },
  reviewBadge: {
    width: 91,
    height: 24,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 14,
    backgroundColor: '#FFF8EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: '#B27A12',
    includeFontPadding: false,
  },
  resolvedBadge: {
    width: 68,
    height: 24,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 14,
    backgroundColor: '#469319',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  resolvedGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 14,
    overflow: 'hidden',
  },
  resolvedBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  timeLeftBadge: {
    width: 107,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 6,
    backgroundColor: GOLD,
  },
  timeLeftText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  reviewedBadge: {
    minWidth: 127,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 6,
    backgroundColor: '#3E3E3E0F',
  },
  reviewedText: {
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  cardTitleCol: {
    gap: 6,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  cardMeta: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  cardDivider: {
    width: '100%',
    height: 0.4,
    backgroundColor: '#E5E5E5',
  },
  viewDetailsBtn: {
    width: '100%',
    height: 32,
    borderRadius: 100,
    paddingTop: 8,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewDetailsText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
});

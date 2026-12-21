import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft, Plus, Sun } from 'lucide-react-native';
import Svg, { Defs, RadialGradient, Stop, Rect, Line } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getDlpRecords, raiseDlpRequest } from '../../../api/dlp';
import { ApiError } from '../../../api/errors';
import { useSettings } from '../../../controllers/SettingsContext';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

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

export interface DefectLiabilityItem {
  id: string;
  title: string;
  subtitle: string;
  status?: 'request_raised' | 'closed';
  daysLeft?: number;
  daysLeftText?: string;
  isExpired?: boolean;
}

export interface DefectLiabilityPeriodScreenProps {
  onBack?: () => void;
  onRaiseRequest?: (projectCode: string) => void;
  onSelectItem?: (item: DefectLiabilityItem) => void;
};

export default function DefectLiabilityPeriodScreen({
  onBack,
  onRaiseRequest,
  onSelectItem,
}: DefectLiabilityPeriodScreenProps) {
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const dlp_vendor_response_hours = settings?.dlp_vendor_response_hours;
  const [records, setRecords] = useState<DefectLiabilityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [raiseRaising, setRaising] = useState(false);
  const [viewingRaiseRequest, setViewingRaiseRequest] = useState(false);

  // Fetch DLP records on mount
  useEffect(() => {
    async function fetchRecords() {
      setLoading(true);
      setError(null);
      try {
        const result = await getDlpRecords();
        if (result.success && result.records) {
          const mapped = result.records.map((record) => {
            const daysLeft = record.daysLeft ?? 0;
            const isExpired = daysLeft <= 0;
            let daysLeftText = '';
            if (isExpired) {
              daysLeftText = 'DLP expired';
            } else if (daysLeft > 0) {
              const months = Math.ceil(daysLeft / 30);
              daysLeftText = `${months} month${months > 1 ? 's' : ''} left`;
            }
            return {
              id: record.id,
              title: record.projectCode || 'Unknown Project',
              subtitle: record.projectCode || 'Unknown project',
              status: (record.status === 'resolved' ? 'closed' : 'request_raised') as 'request_raised' | 'closed',
              daysLeft,
              daysLeftText,
              isExpired,
            };
          });
          setRecords(mapped);
        }
      } catch (err: any) {
        console.error('Failed to fetch DLP records:', err);
        setError(err.message || 'Failed to load DLP records');
      } finally {
        setLoading(false);
      }
    }
    fetchRecords();
  }, []);

  const handleRaiseRequest = async (projectCode: string) => {
    setRaising(true);
    setError(null);
    try {
      const result = await raiseDlpRequest({
        projectCode,
        description: 'Defect Liability Period service request',
        attachments: [],
        photos: [],
        files: [],
      });

      if (result.success) {
        setRaising(false);
        onRaiseRequest?.(projectCode);
      } else if (result.error?.code === '409') {
        setError('DLP expired - project outside 12 month window. Raise button disabled.');
        setRaising(false);
      } else {
        setError(result.error?.message || 'Failed to raise DLP request');
        setRaising(false);
      }
    } catch (err: any) {
      console.error('Raise DLP request error:', err);
      setError(err.message || 'Failed to raise DLP request. Please try again.');
      setRaising(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 198, padding-bottom: 20px)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: insets.top },
        ]}
      >
        <View style={styles.headerContentRow}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButtonBox, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          <Text style={styles.headerTitle}>Defect Liability Period</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#007E3E" />
      ) : records.length > 0 ? (
        <View style={styles.recordsContainer}>
          {/* Filter Tabs */}
          <View style={styles.tabsRow}>
            <Pressable
              accessibilityLabel="Request Raised"
              accessibilityRole="tab"
              accessibilityState={{ selected: true }}
              onPress={() => {}}
              style={({ pressed }) => [styles.filterTab, styles.filterTabActive, pressed && styles.pressed]}
            >
              <Text style={styles.filterTabTextActive}>Request Raised</Text>
            </Pressable>

            <Pressable
              accessibilityLabel="Closed"
              accessibilityRole="tab"
              accessibilityState={{ selected: false }}
              onPress={() => {}}
              style={({ pressed }) => [styles.filterTab, styles.filterTabInactive, pressed && styles.pressed]}
            >
              <Text style={styles.filterTabTextInactive}>Closed</Text>
            </Pressable>
          </View>

          {/* Records List */}
          <View style={styles.recordsList}>
            {records.map((item) => {
              const isExpired = item.isExpired;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title}, ${item.subtitle}`}
                  onPress={() => onSelectItem?.(item)}
                  style={({ pressed }) => [
                    styles.cardOuter,
                    pressed && styles.pressed,
                  ]}
                >
                  {/* Left Accent Strip */}
                  <View style={styles.leftAccentStrip} />

                  {/* Card Inner */}
                  <View style={styles.cardInner}>
                    <View style={styles.iconBox}>
                      <Sun size={24} color={GREEN} strokeWidth={2.2} />
                    </View>

                    <View style={styles.cardTextCol}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardSubtitle}>
                        {item.daysLeftText || 'No days left info'}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No DLP records found. Completed projects will appear here.
          </Text>
        </View>
      )}

      {/* Raise Request Button (always visible at bottom) */}
      <View
        style={[
          styles.raiseRequestWrap,
          { marginTop: 20, marginBottom: insets.bottom + 20 },
        ]}
      >
        <Pressable
          accessibilityLabel="Raise Service Request"
          accessibilityRole="button"
          onPress={() => setViewingRaiseRequest(true)}
          style={({ pressed }) => [styles.raiseRequestBtn, pressed && styles.pressed]}
        >
          {/* Radial Gradient Background */}
          <View
            style={[StyleSheet.absoluteFill, styles.radialGradWrap]}
            pointerEvents="none"
          >
            <Svg width="100%" height="100%">
              <Defs>
                <RadialGradient
                  id="goldRadialDlp"
                  cx="50%" cy="50%" r="50%" fx="50%" fy="50%"
                >
                  <Stop offset="0%" stopColor="#FFE2AB" stopOpacity={1} />
                  <Stop offset="100%" stopColor="#F7B53A" stopOpacity={1} />
                </RadialGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#goldRadialDlp)" />
            </Svg>
          </View>

          {/* Inner Content */}
          <View style={styles.raiseRequestContent}>
            <Plus size={18} color="#1F2937" strokeWidth={2.6} />
            <Text style={styles.raiseRequestText}>
              {records.length > 0 ? 'Raise Service Request' : 'No completed projects'}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Raise Request Sheet (when shown) */}
      {viewingRaiseRequest && (
        <View style={styles.raiseSheet}>
          <Pressable style={styles.raiseSheetOverlay} onPress={() => setViewingRaiseRequest(false)} />
          <View style={styles.raiseSheetContainer}>
            <View style={styles.raiseSheetHeader}>
              <Text style={styles.raiseSheetTitle}>Raise Service Request</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={() => setViewingRaiseRequest(false)}
                style={styles.raiseSheetCloseBtn}
              >
                <XIcon size={18} color="#787A76" />
              </Pressable>
            </View>

            <View style={styles.raiseSheetBody}>
              <Text style={styles.raiseSheetSub}>
                Raise a service request for the selected project within the DLP window (12 months).
              </Text>
              <Text style={styles.raiseSheetNote}>
                * Request must be raised within 12 months of project completion
              </Text>
            </View>

            <View style={styles.raiseSheetFooter}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Raise Request"
                onPress={() => {
                  // Find the project code from records - simplified for now
                  const projectCode = records[0]?.title || 'ZBE-NNNNN';
                  handleRaiseRequest(projectCode);
                  setViewingRaiseRequest(false);
                }}
                style={styles.raiseSheetRaiseBtn}
              >
                <Text style={styles.raiseSheetRaiseBtnText}>Raise Request</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

// Helper X icon component
function XIcon({ size = 18, color = '#787A76' }: { size?: number; color?: string }) {
  return (
    <View style={styles.xIconContainer}>
      <Pressable accessibilityRole="button" onPress={() => {}} style={styles.xIconButton}>
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1={18} y1={6} x2={6} y2={18} stroke={color} strokeWidth={2} />
          <Line x1={6} y1={6} x2={18} y2={18} stroke={color} strokeWidth={2} />
        </Svg>
      </Pressable>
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
    height: 165,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 18,
    justifyContent: 'flex-end',
    gap: 14,
    opacity: 1,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Records Container */
  recordsContainer: {
    marginTop: 16,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  filterTab: {
    width: 138,
    height: 35,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  filterTabActive: {
    backgroundColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  filterTabInactive: {
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
  },
  filterTabTextActive: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  filterTabTextInactive: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    color: MUTED_GRAY,
  },

  /* Records List */
  recordsList: {
    gap: 12,
    paddingHorizontal: 20,
  },
  cardOuter: {
    width: '100%',
    maxWidth: 336,
    height: 92,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    position: 'relative',
  },
  leftAccentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: GREEN,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  cardInner: {
    flex: 1,
    padding: 20,
    paddingLeft: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextCol: {
    flex: 1,
    gap: 3,
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 17,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },

  /* Empty State */
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
    textAlign: 'center',
  },

  /* Raise Request Wrap */
  raiseRequestWrap: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  raiseRequestBtn: {
    width: '100%',
    maxWidth: 342,
    height: 42,
    borderRadius: 42,
    paddingVertical: 7,
    paddingHorizontal: 16,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 1,
  },
  radialGradWrap: {
    borderRadius: 42,
    overflow: 'hidden',
  },
  raiseRequestContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  raiseRequestText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: '#1F2937',
  },

  /* Raise Request Sheet */
  raiseSheet: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  raiseSheetOverlay: {
    ...StyleSheet.absoluteFill,
  },
  raiseSheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  raiseSheetHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_LIGHT,
  },
  raiseSheetTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 24,
    color: INK_DARK,
  },
  raiseSheetCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  raiseSheetBody: {
    padding: 20,
  },
  raiseSheetSub: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
    marginBottom: 12,
  },
  raiseSheetNote: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
    marginBottom: 20,
  },
  raiseSheetFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: BORDER_LIGHT,
  },
  raiseSheetRaiseBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  raiseSheetRaiseBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    color: '#FFFFFF',
  },
  xIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  xIconButton: {
    padding: 4,
  },
});

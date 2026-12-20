import React, { useState, useEffect } from 'react';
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
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMyAmcRequirements } from '../../../../api/amc';
import { ApiError } from '../../../../api/errors';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'BricolageGrotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type MaintenanceTab = 'pending' | 'active' | 'expired';

export interface MaintenanceContractItem {
  id: string;
  title: string;
  subtitle?: string;
  planName: string;
  validity: string;
  nextVisit: string;
  visitsConsumed: number;
  totalVisits: number;
  status: MaintenanceTab;
  bidsCount?: number;
  bidsText?: string;
  badgeText?: string;
  price?: string;
  iconType?: 'battery' | 'solar';
}

export type MaintenanceExpiredProps = {
  onBack?: () => void;
  onPostNewContract?: () => void;
  onSelectContract?: (contract: MaintenanceContractItem) => void;
};

export default function MaintenanceExpiredScreen({
  onBack,
  onPostNewContract,
  onSelectContract,
}: MaintenanceExpiredProps) {
  const insets = useSafeAreaInsets();
  const [requirements, setRequirements] = useState<MaintenanceContractItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch requirements on mount
  useEffect(() => {
    async function fetchRequirements() {
      setLoading(true);
      setError(null);
      try {
        const result = await getMyAmcRequirements();
        if (result.success && result.requirements) {
          // Filter for expired status
          const expired = result.requirements.filter(
            (req) => req.status === 'expired'
          );
          setRequirements(expired);
        }
      } catch (err: any) {
        console.error('Failed to fetch AMC requirements:', err);
        setError(err.message || 'Failed to load AMC requirements');
      } finally {
        setLoading(false);
      }
    }
    fetchRequirements();
  }, []);

  if (loading) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#007E3E" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */
      <View style={styles.headerBlock}>
        <View style={styles.headerContentRow}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButtonBox, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          <Text style={styles.headerTitle}>Expired Contracts</Text>
        </View>
      </View>

      {/* ==================================================================
          2. REQUIREMENTS LIST
         ================================================================== */
      {requirements.length > 0 ? (
        <View style={styles.requirementsList}>
          {requirements.map((req) => (
            <View key={req.id} style={styles.requirementItem}>
              <View style={styles.requirementTopRow}>
                <View style={styles.requirementIcon}>
                  {req.iconType === 'battery' ? (
                    <Svg
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#153B73"
                      strokeWidth={2}
                    >
                      <Path
                        d="M6 5H4C3.44772 5 3 5.44772 3 6V18C3 18.5523 3.44772 19 4 19H6"
                        stroke="#153B73"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                      <Path
                        d="M18 5H20C20.5523 5 21 5.44772 21 6V18C21 18.5523 20.5523 19 20 19H18"
                        stroke="#153B73"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                      <Path
                        d="M13 6.5L8.5 13.5H13.5L11 18"
                        stroke="#153B73"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  ) : (
                    <Svg
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#153B73"
                      strokeWidth={2}
                    >
                      <Path
                        d="M6 5H4C3.44772 5 3 5.44772 3 6V18C3 18.5523 3.44772 19 4 19H6"
                        stroke="#153B73"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                      <Path
                        d="M18 5H20C20.5523 5 21 5.44772 21 6V18C21 18.5523 20.5523 19 20 19H18"
                        stroke="#153B73"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                      <Path
                        d="M13 6.5L8.5 13.5H13.5L11 18"
                        stroke="#153B73"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  )}
                </View>

                <View style={styles.requirementDetails}>
                  <Text style={styles.requirementTitle}>{req.title}</Text>
                  <Text style={styles.requirementSubtitle}>
                    {req.subtitle || req.planName}
                  </Text>
                </View>
              </View>

              <View style={styles.requirementBottomRow}>
                <View style={requirementsConsumedStyle}>
                  <Text style={requirementsConsumedLabel}>
                    Visits Consumed
                  </Text>
                  <Text style={requirementsConsumedValue}>
                    {req.visitsConsumed}/{req.totalVisits}
                  </Text>
                </View>

                <View style={requirementsProgressStyle}>
                  <Text style={requirementsProgressText}>
                    {Math.round(
                      (req.visitsConsumed / Math.max(req.totalVisits, 1)) * 100
                    )}%
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No expired AMC contracts found
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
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
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  requirementsList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  requirementItem: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  requirementIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E8EBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  requirementTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: INK_DARK,
  },
  requirementSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  requirementsConsumedStyle: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  requirementsConsumedLabel: {
    fontFamily: 'Manrope',
    fontSize: 10,
    color: MUTED_GRAY,
  },
  requirementsConsumedValue: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: GREEN,
  },
  progressStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  requirementsProgressText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  emptyState: {
    padding: 40,
    textAlign: 'center',
    color: MUTED_GRAY,
  },
  emptyText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
  },
});

import React, { useState, useEffect } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Check, Clock, FileText } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getAssignedAmcContracts, vendorScheduleVisit, vendorCompleteVisit } from '../../../../api/amc';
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

type VendorAMCProjectDetailsProps = {
  onBack?: () => void;
  onScheduleVisit?: () => void;
  onCompleteVisit?: () => void;
};

export default function VendorAMCProjectDetailsScreen({
  onBack,
  onScheduleVisit,
  onCompleteVisit,
}: VendorAMCProjectDetailsProps) {
  const insets = useSafeAreaInsets();
  const [assignedContracts, setAssignedContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedContract, setSelectedContract] = useState<any | null>(null);
  const [viewingSchedule, setViewingSchedule] = useState(false);
  const [viewingComplete, setViewingComplete] = useState(false);

  // Fetch assigned contracts on mount
  useEffect(() => {
    async function fetchContracts() {
      setLoading(true);
      setError(null);
      try {
        const result = await getAssignedAmcContracts();
        if (result.success && result.contracts) {
          setAssignedContracts(result.contracts);
        }
      } catch (err: any) {
        console.error('Failed to fetch assigned AMC contracts:', err);
        setError(err.message || 'Failed to load assigned contracts');
      } finally {
        setLoading(false);
      }
    }
    fetchContracts();
  }, []);

  const handleScheduleVisit = (contract: any) => {
    setSelectedContract(contract);
    setViewingSchedule(true);
  };

  const handleCompleteVisit = (contract: any) => {
    setSelectedContract(contract);
    setViewingComplete(true);
  };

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
         ================================================================== */}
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

          <Text style={styles.headerTitle}>My AMC Contracts</Text>
        </View>
      </View>

      {!loading && assignedContracts.length > 0 ? (
        <View style={styles.contractsList}>
          {assignedContracts.map((contract) => (
            <View key={contract.id} style={styles.contractItem}>
              <View style={styles.contractTopRow}>
                <View style={styles.contractStatusBadge}>
                  {contract.status === 'active' ? (
                    <Text style={styles.statusActive}>ACTIVE</Text>
                  ) : (
                    <Text style={styles.statusExpired}>EXPIRED</Text>
                  )}
                </View>

                <View style={styles.contractTitleCol}>
                  <Text style={styles.contractTitle}>{contract.title}</Text>
                  <Text style={styles.contractSubtitle}>
                    {contract.planName} • {contract.projectCode}
                  </Text>
                </View>
              </View>

              <View style={styles.contractDetails}>
                <Text style={styles.contractMeta}>
                  Monthly: ₹{contract.monthlyPrice} • Total: ₹{contract.totalAmount}
                </Text>
                <Text style={styles.contractMeta}>
                  Visits: {contract.visitsConsumed}/{contract.totalVisits}
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No assigned AMC contracts
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={[styles.actionButtons, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          accessibilityLabel="Schedule Visit"
          accessibilityRole="button"
          onPress={() => onScheduleVisit?.()}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={styles.btnText}>Schedule Visit</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Complete Visit"
          accessibilityRole="button"
          onPress={() => onCompleteVisit?.()}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={styles.btnText}>Complete Visit</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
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
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  contractsList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  contractItem: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contractStatusBadge: {
    width: 80,
    height: 24,
    paddingTop: 6,
    paddingBottom: 6,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusActive: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  statusExpired: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  contractTitleCol: {
    flex: 1,
  },
  contractTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: INK_DARK,
  },
  contractSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  contractDetails: {
    flexDirection: 'column',
    gap: 4,
  },
  contractMeta: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  actionButtons: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  btn: {
    width: '100%',
    height: 44,
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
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

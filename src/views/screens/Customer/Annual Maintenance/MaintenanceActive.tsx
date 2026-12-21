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
import { ArrowLeft, Plus, SolarPanel, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getAmcConfig, getAmcPlans, getMyAmcRequirements, getMySubscriptions } from '../../../../api/amc';
import { ApiError } from '../../../../api/errors';
import { useSettings } from '../../../../controllers/SettingsContext';
import ContractDetailsScreen from './ContractDetailsScreen';
import MaintenancePending from './MaintenancePending';
import MaintenanceExpiredScreen from './MaintenanceExpiredScreen';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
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

export interface AmcConfig {
  mode: 'bidding' | 'plans' | 'both';
  plans: {
    id: string;
    name: string;
    visits: number;
    price: string;
    features: string[];
  }[];
}

export interface AmcSubscription {
  id: string;
  projectCode: string;
  planName: string;
  status: 'active' | 'expired' | 'cancelled';
  monthlyPrice: number;
  totalAmount: number;
  visitsConsumed: number;
  totalVisits: number;
  nextVisit: string;
  visitsRemaining: number;
}

export type MaintenanceActiveProps = {
  onBack?: () => void;
  onPostNewContract?: () => void;
  onSelectContract?: (contract: MaintenanceContractItem) => void;
};

export default function MaintenanceActive({
  onBack,
  onPostNewContract,
  onSelectContract,
}: MaintenanceActiveProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<MaintenanceTab>('active');
  const [selectedContract, setSelectedContract] = useState<MaintenanceContractItem | null>(null);
  const [viewingPostContract, setViewingPostContract] = useState(false);
  const [viewingSubscriptions, setViewingSubscriptions] = useState(false);
  const [subscriptions, setSubscriptions] = useState<AmcSubscription[]>([]);
  const [amcConfig, setAmcConfig] = useState<AmcConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [loadingRequirements, setLoadingRequirements] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch AMC config on mount
  useEffect(() => {
    async function fetchConfig() {
      setLoadingConfig(true);
      setError(null);
      try {
        const result = await getAmcConfig();
        if (result.success && result.config) {
          setAmcConfig(result.config);
        }
      } catch (err: any) {
        console.error('Failed to fetch AMC config:', err);
        setError(err.message || 'Failed to load AMC config');
      } finally {
        setLoadingConfig(false);
      }
    }
    fetchConfig();
  }, []);

  // Fetch plans on mount
  useEffect(() => {
    async function fetchPlans() {
      setLoadingRequirements(true);
      setError(null);
      try {
        const result = await getAmcPlans();
        if (result.success && result.plans) {
          // Store plans for subscription selection
        }
      } catch (err: any) {
        console.error('Failed to fetch AMC plans:', err);
        setError(err.message || 'Failed to load AMC plans');
      } finally {
        setLoadingRequirements(false);
      }
    }
    fetchPlans();
  }, []);

  // Fetch my requirements on mount
  useEffect(() => {
    async function fetchRequirements() {
      setLoadingRequirements(true);
      setError(null);
      try {
        const result = await getMyAmcRequirements();
        if (result.success && result.requirements) {
          // Handle requirements display
        }
      } catch (err: any) {
        console.error('Failed to fetch AMC requirements:', err);
        setError(err.message || 'Failed to load AMC requirements');
      } finally {
        setLoadingRequirements(false);
      }
    }
    fetchRequirements();
  }, []);

  // Fetch my subscriptions on mount
  useEffect(() => {
    async function fetchSubscriptions() {
      setViewingSubscriptions(true);
      setError(null);
      try {
        const result = await getMySubscriptions();
        if (result.success && result.subscriptions) {
          setSubscriptions(result.subscriptions);
        }
      } catch (err: any) {
        console.error('Failed to fetch subscriptions:', err);
        setError(err.message || 'Failed to load subscriptions');
      } finally {
        setViewingSubscriptions(false);
      }
    }
    fetchSubscriptions();
  }, []);

  const handleRaiseRequest = async (projectCode: string) => {
    // Navigate to raise AMC requirement form
    onPostNewContract?.();
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (width: 390, height: 222, background: #111111)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: insets.top },
        ]}
      >
        {/* Top Header Navigation Row */}
        <View style={styles.headerContentRow}>
          {/* Back trigger box: width: 34, height: 34, radius: 34px, bg: #FFFFFF14 */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButtonBox, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          {/* Title: Annual Maintenance Contract */}
          <Text style={styles.headerTitle}>
            Annual Maintenance{'\n'}Contract
          </Text>
        </View>
      </View>

      {/* ==================================================================
          2. CONFIGURATION ROW (mode-aware: bidding / plans / both)
         ================================================================== */}
      {amcConfig ? (
        <View style={styles.configRow}>
          <Text style={styles.configLabel}>AMC Mode: {amcConfig.mode.toUpperCase()}</Text>
        </View>
      ) : (
        <View style={styles.configRowLoading}>
          <ActivityIndicator size="small" color="#007E3E" />
        </View>
      )}

      {/* ==================================================================
          3. FILTER TABS (Pending, Active, Expired)
         ================================================================== */}
      <View style={styles.filterTabsRow}>
        {/* Pending Tab */}
        <Pressable
          accessibilityLabel="Pending contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'pending' }}
          onPress={() => setActiveTab('pending')}
          style={({ pressed }) => [styles.filterTab, activeTab === 'pending' ? styles.filterTabActive : styles.filterTabInactive, pressed && styles.pressed]}
        >
          <Text style={styles.filterTabText}>{activeTab === 'pending' ? 'Pending' : 'Pending'}</Text>
        </Pressable>

        {/* Active Tab */}
        <Pressable
          accessibilityLabel="Active contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'active' }}
          onPress={() => setActiveTab('active')}
          style={({ pressed }) => [styles.filterTab, activeTab === 'active' ? styles.filterTabActive : styles.filterTabInactive, pressed && styles.pressed]}
        >
          <Text style={styles.filterTabText}>{activeTab === 'active' ? 'Active' : 'Active'}</Text>
        </Pressable>

        {/* Expired Tab */}
        <Pressable
          accessibilityLabel="Expired contracts"
          accessibilityRole="tab"
          accessibilityState={{ selected: false }}
          onPress={() => setActiveTab('expired')}
          style={({ pressed }) => [styles.filterTab, styles.filterTabInactive, pressed && styles.pressed]}
        >
          <Text style={styles.filterTabText}>{activeTab === 'expired' ? 'Expired' : 'Expired'}</Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. CONTENT AREA
         ================================================================== */}
      <View style={styles.contentArea}>
        {/* Loading state */}
        {loadingConfig && <ActivityIndicator size="large" color="#007E3E" />}

        {/* Contracts List */}
        {selectedContract ? (
          <ContractDetailsScreen
            projectName="Solar Roof - 5kW"
            planName={selectedContract?.planName || 'Premium Plan'}
            statusBadge={selectedContract?.status.toUpperCase()}
            validity={selectedContract?.validity || 'June 1, 2025 – May 31, 2026'}
            amcId="AMC-2025-0042"
            visitsConsumed={selectedContract?.visitsConsumed || 0}
            totalVisits={selectedContract?.totalVisits || 6}
            onBack={() => setSelectedContract(null)}
          />
        ) : (
          <View style={styles.contractsList}>
            {/* Tab content would be rendered here based on activeTab */}
            {/* For now, show placeholder text */}
            <Text style={styles.placeholderText}>
              Select a tab to view contracts
            </Text>
          </View>
        )}

        {/* Subscriptions Section */}
        {subscriptions.length > 0 ? (
          <View style={styles.subscriptionsSection}>
            <Text style={styles.subscriptionsHeading}>My Subscriptions</Text>
            <View style={styles.subscriptionsList}>
              {subscriptions.map((sub) => (
                <View key={sub.id} style={styles.subscriptionItem}>
                  <Text style={styles.subscriptionPlan}>{sub.planName}</Text>
                  <Text style={styles.subscriptionStatus}>{sub.status}</Text>
                  <Text style={styles.subscriptionVisits}>
                    Visits: {sub.visitsConsumed}/{sub.totalVisits}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.noSubscriptions}>
            <Text style={styles.noSubscriptionsText}>
              No active subscriptions
            </Text>
          </View>
        )}

        {/* Raise Request Button */}
        <View style={[styles.raiseRequestBtn, { marginBottom: insets.bottom + 20 }]}>
          <Pressable
            accessibilityLabel="Raise AMC Requirement"
            accessibilityRole="button"
            onPress={() => handleRaiseRequest('ZBE-NNNNN')}
            style={({ pressed }) => [styles.raiseBtn, pressed && styles.pressed]}
          >
            <Text style={styles.raiseBtnText}>
              Raise AMC Requirement
            </Text>
          </Pressable>
        </View>
      </View>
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
    height: 187,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
    gap: 16,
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
    flex: 1,
  },

  /* Config Row */
  configRow: {
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 16,
  },
  configLabel: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '500',
    color: GREEN,
  },
  configRowLoading: {
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Filter Tabs */
  filterTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  filterTab: {
    minWidth: 76,
    height: 35,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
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
    minWidth: 85,
    height: 35,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  filterTabText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 17,
  },
  filterTabTextActive: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  filterTabTextInactive: {
    fontWeight: '500',
    color: MUTED_GRAY,
  },

  /* Contracts List */
  contractsList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  placeholderText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
    textAlign: 'center',
    marginTop: 40,
  },

  /* Subscriptions Section */
  subscriptionsSection: {
    marginHorizontal: 20,
    marginVertical: 12,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  subscriptionsHeading: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: INK_DARK,
    marginBottom: 8,
  },
  subscriptionsList: {
    gap: 8,
  },
  subscriptionItem: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subscriptionPlan: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: INK_DARK,
  },
  subscriptionStatus: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '500',
    color: GREEN,
  },
  subscriptionVisits: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED_GRAY,
  },

  /* Raise Request Button */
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
    marginHorizontal: 20,
    marginBottom: 20,
    opacity: 1,
  },
  contentArea: {
    flex: 1,
  },
  noSubscriptions: {
    marginHorizontal: 20,
    marginVertical: 12,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    alignItems: 'center',
  },
  noSubscriptionsText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED_GRAY,
  },
  raiseBtn: {
    width: '100%',
    height: 42,
    borderRadius: 42,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raiseBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
});

import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  getOpportunities,
  saveOpportunity,
  unsaveOpportunity,
  type VendorOpportunity,
} from '../../../../api/bids';
import { SOLUTION_TYPE_LABELS } from '../../../../api/requirements';
import { usePaged } from '../../../../hooks/usePaged';
import { useVendorStatus } from '../../../../hooks/useVendorStatus';
import PagedList from '../../../components/common/PagedList';
import StatusBanner from '../../../components/common/StatusBanner';

const GREEN = '#007E3E';

type OpportunityFeedScreenProps = {
  onBack?: () => void;
  onNavigateToProject?: (requirementId: string) => void;
};

export default function OpportunityFeedScreen({
  onBack,
  onNavigateToProject,
}: OpportunityFeedScreenProps) {
  const vendorStatus = useVendorStatus();
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const fetcher = useCallback(
    (page: number, limit: number, signal: AbortSignal) =>
      getOpportunities({}, page, limit, signal),
    [],
  );

  const paged = usePaged(fetcher, {
    limit: 20,
    enabled: vendorStatus.canAccessOpportunities,
  });

  const handleSaveToggle = async (item: VendorOpportunity) => {
    const current = savedOverrides[item.id] ?? item.saved;
    const next = !current;
    setSavedOverrides(prev => ({ ...prev, [item.id]: next }));
    setActionError(null);
    try {
      if (next) {
        await saveOpportunity(item.requirementId);
      } else {
        await unsaveOpportunity(item.requirementId);
      }
    } catch (err) {
      setSavedOverrides(prev => ({ ...prev, [item.id]: current }));
      setActionError(
        err instanceof Error ? err.message : 'Unable to update saved status.',
      );
    }
  };

  if (vendorStatus.loading) {
    return (
      <View style={[styles.root, styles.center]}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={GREEN} />
      </View>
    );
  }

  if (!vendorStatus.canAccessOpportunities) {
    return (
      <View style={[styles.root, styles.center, { padding: 24 }]}>
        <StatusBar barStyle="dark-content" />
        <StatusBanner
          message={
            vendorStatus.bannerMessage ||
            'Complete KYC approval to view eligible opportunities.'
          }
          variant={vendorStatus.bannerVariant}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        {onBack ? (
          <Pressable onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        ) : null}
        <Text style={styles.headerTitle}>Opportunities</Text>
      </View>

      <PagedList
        data={paged.items}
        keyExtractor={item => item.id}
        loading={paged.loading}
        refreshing={paged.refreshing}
        loadingMore={paged.loadingMore}
        hasMore={paged.hasMore}
        error={paged.error}
        onRefresh={paged.refresh}
        onRetry={paged.refresh}
        onLoadMore={paged.loadMore}
        emptyText="No eligible opportunities found."
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          actionError ? (
            <StatusBanner
              message={actionError}
              variant="error"
              onDismiss={() => setActionError(null)}
            />
          ) : null
        }
        renderItem={({ item }) => {
          const isSaved = savedOverrides[item.id] ?? item.saved;
          return (
            <Pressable
              onPress={() => onNavigateToProject?.(item.requirementId)}
              style={styles.card}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.title}>{item.title}</Text>
                <Pressable
                  onPress={() => handleSaveToggle(item)}
                  style={styles.saveBtn}
                  accessibilityLabel={
                    isSaved ? 'Unsave opportunity' : 'Save opportunity'
                  }
                >
                  <Text style={styles.saveBtnText}>
                    {isSaved ? 'Saved' : 'Save'}
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.meta}>
                {item.city}, {item.state} • {item.propertyType}
              </Text>
              {item.capacityKnown && item.capacityKw ? (
                <Text style={styles.meta}>Capacity: {item.capacityKw} kW</Text>
              ) : null}
              <Text style={styles.meta}>
                {item.solutionTypes
                  .map(st => SOLUTION_TYPE_LABELS[st] || st)
                  .join(', ')}
              </Text>
              <Text style={styles.bidsText}>{item.bidsCount} bids received</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFAFA' },
  center: { justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: { padding: 6 },
  backText: { fontSize: 14, fontWeight: '600', color: GREEN },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#141414' },
  listContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 16,
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 16, fontWeight: '700', color: '#141414', flex: 1 },
  saveBtn: { padding: 6 },
  saveBtnText: { fontSize: 12, fontWeight: '600', color: GREEN },
  meta: { fontSize: 13, color: '#787A76' },
  bidsText: { fontSize: 12, fontWeight: '600', color: GREEN, marginTop: 4 },
});

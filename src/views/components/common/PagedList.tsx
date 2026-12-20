import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  FlatListProps,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import StatusBanner from './StatusBanner';

export interface PagedListProps<T>
  extends Omit<
    FlatListProps<T>,
    'refreshing' | 'onRefresh' | 'onEndReached' | 'ListEmptyComponent'
  > {
  loading?: boolean;
  refreshing?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  error?: Error | string | null;
  emptyText?: string;
  emptyComponent?: React.ReactElement | null;
  onRefresh?: () => void;
  onRetry?: () => void;
  onLoadMore?: () => void;
}

/**
 * Smallest-possible paginated FlatList wrapper with loading, empty,
 * error (with Retry), pull-to-refresh, and infinite-scroll footer.
 */
export default function PagedList<T>({
  data,
  loading = false,
  refreshing = false,
  loadingMore = false,
  hasMore = false,
  error = null,
  emptyText = 'Nothing to show yet.',
  emptyComponent,
  onRefresh,
  onRetry,
  onLoadMore,
  contentContainerStyle,
  ...rest
}: PagedListProps<T>) {
  const errorMessage =
    typeof error === 'string' ? error : error ? error.message : null;

  const itemCount = data?.length ?? 0;

  if (loading && itemCount === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (errorMessage && itemCount === 0) {
    return (
      <View style={styles.errorContainer}>
        <StatusBanner
          message={errorMessage}
          variant="error"
          onRetry={onRetry ?? onRefresh}
        />
      </View>
    );
  }

  const handleEndReached = () => {
    if (hasMore && !loading && !refreshing && !loadingMore) {
      onLoadMore?.();
    }
  };

  return (
    <FlatList
      {...rest}
      data={data}
      contentContainerStyle={[
        itemCount === 0 ? styles.emptyContainer : undefined,
        contentContainerStyle,
      ]}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        ) : undefined
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={
        <>
          {errorMessage ? (
            <StatusBanner
              message={errorMessage}
              variant="error"
              onRetry={onRetry ?? onRefresh}
              style={styles.inlineError}
            />
          ) : null}
          {rest.ListHeaderComponent}
        </>
      }
      ListEmptyComponent={
        emptyComponent !== undefined ? (
          emptyComponent
        ) : (
          <View style={styles.center}>
            <Text style={styles.emptyText}>{emptyText}</Text>
          </View>
        )
      }
      ListFooterComponent={
        loadingMore ? (
          <View style={styles.footer}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        ) : (
          rest.ListFooterComponent
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  errorContainer: {
    padding: 16,
  },
  inlineError: {
    marginBottom: 12,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});

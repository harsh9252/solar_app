import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { X } from 'lucide-react-native';
import { Colors } from '../../../theme/colors';

export type BannerVariant = 'error' | 'success' | 'info' | 'warning';

export interface StatusBannerProps {
  message: string | null | undefined;
  variant?: BannerVariant;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
  BannerVariant,
  { bg: string; border: string; text: string }
> = {
  error: { bg: '#FEF2F2', border: '#FECACA', text: '#B91C1C' },
  success: { bg: '#ECFDF5', border: '#A7F3D0', text: Colors.primary },
  warning: { bg: '#FFFBEB', border: '#FDE68A', text: '#B45309' },
  info: { bg: '#F0F9FF', border: '#BAE6FD', text: '#0369A1' },
};

/**
 * Smallest-possible inline status/error banner with optional Retry and Dismiss actions.
 */
export default function StatusBanner({
  message,
  variant = 'error',
  onRetry,
  retryLabel = 'Retry',
  onDismiss,
  style,
}: StatusBannerProps) {
  if (!message) return null;

  const palette = VARIANT_STYLES[variant];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
      accessibilityRole="alert"
    >
      <Text style={[styles.message, { color: palette.text }]}>{message}</Text>

      <View style={styles.actions}>
        {onRetry ? (
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel={retryLabel}
            style={[styles.retryBtn, { borderColor: palette.border }]}
            hitSlop={6}
          >
            <Text style={[styles.retryText, { color: palette.text }]}>
              {retryLabel}
            </Text>
          </Pressable>
        ) : null}

        {onDismiss ? (
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            hitSlop={8}
            style={styles.dismissBtn}
          >
            <X size={16} color={palette.text} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  retryBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: Colors.white,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dismissBtn: {
    padding: 2,
  },
});

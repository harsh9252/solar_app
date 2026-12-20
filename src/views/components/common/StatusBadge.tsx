import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { getStatusStyle } from '../../../utils/statusMap';

export interface StatusBadgeProps {
  status?: string | null;
  label?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * Shared StatusBadge pill mapped through statusMap.ts.
 */
export default function StatusBadge({
  status,
  label,
  style,
  textStyle,
}: StatusBadgeProps) {
  const badge = getStatusStyle(status);
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: badge.backgroundColor },
        style,
      ]}
    >
      <Text style={[styles.text, { color: badge.color }, textStyle]}>
        {label || badge.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  text: {
    fontFamily: 'Manrope',
    fontSize: 10.5,
    fontWeight: '700',
    lineHeight: 13,
  },
});

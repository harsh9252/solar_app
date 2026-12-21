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
import { ArrowLeft, Check, Clock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'BricolageGrotesque',
  default: 'BricolageGrotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type VendorAMCUpdateVisitStatusProps = {
  onBack?: () => void;
  onUpdateStatus?: (status: 'in_progress' | 'resolved') => void;
  visitStatus?: 'in_progress' | 'resolved';
};

export default function VendorAMCUpdateVisitStatusScreen({
  onBack,
  onUpdateStatus,
  visitStatus,
}: VendorAMCUpdateVisitStatusProps) {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<'in_progress' | 'resolved'>(visitStatus || 'in_progress');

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

          <Text style={styles.headerTitle}>Update Visit Status</Text>
        </View>
      </View>

      {/* ==================================================================
          2. STATUS SELECTION
         ================================================================== */}
      <View style={styles.formSection}>
        <Text style={styles.formTitle}>Update Visit Status</Text>
        <Text style={styles.formSubtext}>
          Select the current status of the AMC visit
        </Text>

        {/* In Progress Status */}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: status === 'in_progress' }}
          style={styles.statusOption}
          onPress={() => setStatus('in_progress')}
        >
          <View style={styles.statusCircleInProgress}>
            <Check size={16} color="#FFFFFF" strokeWidth={2} />
          </View>
          <View>
            <Text style={styles.statusText}>In Progress</Text>
            <Text style={styles.statusSubtext}>
              Visit is currently in progress
            </Text>
          </View>
        </Pressable>

        {/* Resolved Status */}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: status === 'resolved' }}
          style={styles.statusOption}
          onPress={() => setStatus('resolved')}
        >
          <View style={styles.statusCircleResolved}>
            <Check size={16} color="#FFFFFF" strokeWidth={2} />
          </View>
          <View>
            <Text style={styles.statusText}>Resolved</Text>
            <Text style={styles.statusSubtext}>
              Visit has been resolved
            </Text>
          </View>
        </Pressable>
      </View>

      {/* ==================================================================
          3. ACTION BUTTON
         ================================================================== */}
      <View style={[styles.actionBar, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          accessibilityLabel="Update Status"
          accessibilityRole="button"
          onPress={() => onUpdateStatus?.(status)}
          style={({ pressed }) => [styles.updateBtn, pressed && styles.updateBtnPressed]}
        >
          <Text style={styles.updateBtnText}>Update Status</Text>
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
  formSection: {
    padding: 20,
    gap: 16,
  },
  formTitle: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK_DARK,
    marginBottom: 12,
  },
  formSubtext: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED_GRAY,
    marginBottom: 8,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 8,
  },
  statusCircleInProgress: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCircleResolved: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#C8E6C9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: INK_DARK,
  },
  statusSubtext: {
    fontFamily: 'Manrope',
    fontSize: 10,
    color: MUTED_GRAY,
  },
  actionBar: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 8,
  },
  updateBtn: {
    width: '100%',
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  updateBtnPressed: {
    opacity: 0.85,
  },
  pressed: {
    opacity: 0.7,
  },
  updateBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
});

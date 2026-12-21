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
import { ArrowLeft, Check, Clock, FileText, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getAmcSubscriptionDetail } from '../../../../api/amc';
import { ApiError } from '../../../../api/errors';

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

export type ContractDetailsScreenProps = {
  projectName?: string;
  planName?: string;
  statusBadge?: string;
  validity?: string;
  amcId?: string;
  visitsConsumed?: number;
  totalVisits?: number;
  onBack?: () => void;
};

export default function ContractDetailsScreen({
  projectName = 'Green Villa Rooftop',
  planName = 'Premium Plan',
  statusBadge = 'ACTIVE',
  validity = 'June 1, 2025 – May 31, 2026',
  amcId = 'AMC-2025-0042',
  visitsConsumed = 0,
  totalVisits = 6,
  onBack,
}: ContractDetailsScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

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

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Contract Details</Text>
            <Text style={styles.headerSubtitle}>AMC ID: {amcId}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            2. CONTRACT CARD
           ================================================================== */}
        <View style={styles.contractCard}>
          <View style={styles.cardTopRow}>
            <View style={styles.sunIconBox}>
              <Sun size={24} color={GREEN} strokeWidth={2.2} />
            </View>

            <View style={styles.titleCol}>
              <Text style={styles.cardTitle}>{projectName}</Text>
              <Text style={styles.cardSubtitle}>{planName}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* ==================================================================
              3. DETAILS ROWS
             ================================================================== */}
          <View style={styles.detailsRows}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>AMC ID</Text>
              <Text style={styles.detailValue}>{amcId}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Validity</Text>
              <Text style={styles.detailValue}>{validity}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Visits Consumed</Text>
              <Text style={styles.detailValue}>{visitsConsumed}/{totalVisits}</Text>
            </View>
          </View>
        </View>

        {/* ==================================================================
            4. SUBSCRIPTION STATUS
           ================================================================== */}
        <View style={styles.statusSection}>
          <Text style={styles.statusLabel}>Status</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>{statusBadge}</Text>
          </View>
        </View>
      </ScrollView>

      {/* ==================================================================
          5. FOOTER WITH BACK BUTTON
         ================================================================== */}
      <View style={styles.footer}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      </View>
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
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 24,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: '#FFFFFF',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },

  contractCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    gap: 16,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  detailValue: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK_DARK,
  },

  statusSection: {
    marginTop: 20,
  },
  statusLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  statusBadge: {
    backgroundColor: GREEN,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#FFFFFF',
  },

  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: BORDER_LIGHT,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#1E7D32',
    marginLeft: 8,
  },
  pressed: {
    opacity: 0.85,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sunIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: INK_DARK,
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED_GRAY,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER_LIGHT,
  },
  detailsRows: {
    gap: 8,
  },
});

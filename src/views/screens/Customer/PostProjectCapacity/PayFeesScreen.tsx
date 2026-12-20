import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  FileText,
  Home,
  MapPin,
  Pencil,
  SolarPanel,
  StickyNote,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../../../../controllers/SettingsContext';
import { formatINR } from '../../../../utils/format';
import StatusBanner from '../../../components/common/StatusBanner';
import {
  POST_REQUIREMENT_HEADER_TOP,
  POST_REQUIREMENT_HEADING,
  PostRequirementBackButton,
} from './postRequirementShared';

const GREEN = '#007E3E';
const GREEN_SOFT = '#E8F5E9';
const INK = '#141414';
const MUTED = '#9A9A9A';
const PAGE = 20;

export type DocumentItem = {
  name: string;
  size?: string;
};

export type PayFeesScreenProps = {
  onBack?: () => void;
  onPayNow?: () => void;
  onEditLocation?: () => void;
  onEditSpecifications?: () => void;
  onEditDocuments?: () => void;
  loading?: boolean;
  error?: string | null;
  onDismissError?: () => void;
  submitLabel?: string;
  locationTitle?: string;
  locationSubtitle?: string;
  systemTitle?: string;
  systemSubtitle?: string;
  propertyTitle?: string;
  propertySubtitle?: string;
  documents?: DocumentItem[];
  notes?: string;
  amount?: string | number;
};

function Card({
  label,
  onEdit,
  children,
}: {
  label: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardLabel}>{label}</Text>
        <Pressable
          accessibilityLabel={`Edit ${label.toLowerCase()}`}
          accessibilityRole="button"
          hitSlop={8}
          onPress={onEdit}
          style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
        >
          <Pencil size={12} color={GREEN} strokeWidth={2.2} />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      </View>
      {children}
    </View>
  );
}

function DetailRow({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof Home;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}>
        <Icon size={18} color={GREEN} strokeWidth={2} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export default function PayFeesScreen({
  onBack,
  onPayNow,
  onEditLocation,
  onEditSpecifications,
  onEditDocuments,
  loading = false,
  error = null,
  onDismissError,
  submitLabel = 'Pay Now',
  locationTitle = '',
  locationSubtitle = '',
  systemTitle = 'Solar Panels',
  systemSubtitle = 'Selected solar solution',
  propertyTitle = 'Residential Property',
  propertySubtitle = 'Property category',
  documents = [],
  notes = '',
  amount,
}: PayFeesScreenProps) {
  const insets = useSafeAreaInsets();
  const { capacity_estimation_fee } = useSettings();
  const resolvedFee = amount ?? capacity_estimation_fee;
  const displayAmount =
    resolvedFee !== null && resolvedFee !== undefined
      ? formatINR(resolvedFee)
      : '—';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + POST_REQUIREMENT_HEADER_TOP },
        ]}
      >
        <PostRequirementBackButton onPress={onBack} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <StatusBanner
            message={error}
            variant="error"
            onDismiss={onDismissError}
          />
        ) : null}

        <Text style={styles.heading}>
          Review your project{'\n'}requirements & pay fees
        </Text>

        {resolvedFee !== null && resolvedFee !== undefined ? (
          <StatusBanner
            message={`${formatINR(resolvedFee)} will be charged for capacity estimation (fee status: pending).`}
            variant="info"
          />
        ) : null}

        {/* Location Card */}
        <Card label="LOCATION" onEdit={onEditLocation}>
          <DetailRow
            icon={MapPin}
            title={locationTitle || 'Location not selected'}
            subtitle={locationSubtitle || undefined}
          />
        </Card>

        {/* Specifications Card */}
        <Card label="SPECIFICATIONS" onEdit={onEditSpecifications}>
          <DetailRow
            icon={SolarPanel}
            title={systemTitle}
            subtitle={systemSubtitle}
          />
          <View style={styles.divider} />
          <DetailRow
            icon={Home}
            title={propertyTitle}
            subtitle={propertySubtitle}
          />
        </Card>

        {/* Documents Card */}
        <Card label="DOCUMENTS" onEdit={onEditDocuments}>
          {documents.length === 0 ? (
            <DetailRow
              icon={FileText}
              title="No documents uploaded"
              subtitle="Tap Edit to upload photos & electricity bills"
            />
          ) : (
            documents.map((doc, index) => (
              <DetailRow
                key={`${doc.name}-${index}`}
                icon={FileText}
                title={doc.name}
                subtitle={doc.size || 'Attached'}
              />
            ))
          )}

          {notes ? (
            <>
              <View style={styles.divider} />
              <View style={styles.row}>
                <View style={styles.iconBox}>
                  <StickyNote size={18} color={GREEN} strokeWidth={2} />
                </View>
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>Additional notes</Text>
                  <Text style={styles.notesBody}>{notes}</Text>
                </View>
              </View>
            </>
          ) : null}
        </Card>
      </ScrollView>

      {/* Bottom Payment Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <View style={styles.amountWrap}>
          <Text style={styles.amountLabel}>Total amount</Text>
          <Text style={styles.amountValue}>{displayAmount}</Text>
        </View>
        <Pressable
          accessibilityLabel={submitLabel}
          accessibilityRole="button"
          accessibilityState={{ disabled: loading, busy: loading }}
          disabled={loading}
          onPress={onPayNow}
          style={({ pressed }) => [
            styles.payButton,
            loading && styles.payButtonDisabled,
            pressed && !loading && styles.pressed,
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.payText}>{submitLabel}</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  pressed: { opacity: 0.85 },

  header: {
    paddingHorizontal: PAGE,
    paddingBottom: 8,
  },

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: PAGE,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 14,
  },

  heading: {
    ...POST_REQUIREMENT_HEADING,
    marginBottom: 6,
  },

  card: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
    gap: 12,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  cardLabel: {
    color: '#8C8C8C',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  edit: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
  },

  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    padding: 10,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GREEN_SOFT,
  },
  rowCopy: { flex: 1, gap: 3, paddingTop: 1 },
  rowTitle: {
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
    includeFontPadding: false,
  },
  rowSubtitle: {
    color: MUTED,
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '400',
    lineHeight: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F2F2',
    marginVertical: 4,
  },
  notesBody: {
    color: '#707070',
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '400',
    lineHeight: 17,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAGE,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F2F2F2',
  },
  amountWrap: {
    gap: 2,
  },
  amountLabel: {
    color: '#8C8C8C',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
  },
  amountValue: {
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  payButton: {
    width: 194,
    height: 48,
    borderRadius: 100,
    paddingVertical: 8,
    paddingHorizontal: 24,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  payButtonDisabled: {
    opacity: 0.65,
  },
  payText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

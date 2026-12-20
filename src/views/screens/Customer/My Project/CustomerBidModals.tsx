import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Download,
  FileText,
  Star,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CustomerBidItem,
  getCustomerBidErrorMessage,
  VendorOpportunityFile,
} from '../../../../api/bids';
import { downloadFile } from '../../../../api/files';
import { Colors } from '../../../../theme/colors';
import AuthImage from '../../../components/common/AuthImage';

const GREEN = Colors.primary;
const DARK_TEXT = '#3E3E3E';
const MUTED = '#787A76';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

function isImageFile(doc: VendorOpportunityFile): boolean {
  if (doc.mimeType?.startsWith('image/') || doc.type?.startsWith('image/')) {
    return true;
  }
  const lower = doc.name.toLowerCase();
  return (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp')
  );
}

function formatWarrantyDetail(bid: CustomerBidItem): string {
  if (bid.warranty && typeof bid.warranty === 'object') {
    const parts: string[] = [];
    if (bid.warranty.panel) parts.push(`Panel: ${bid.warranty.panel}`);
    if (bid.warranty.inverter) parts.push(`Inverter: ${bid.warranty.inverter}`);
    if (bid.warranty.workmanship) {
      parts.push(`Workmanship: ${bid.warranty.workmanship}`);
    }
    if (parts.length > 0) return parts.join(' • ');
  }
  return bid.warrantyLabel || '—';
}

/* ============================================================================
 * 1. Bid Detail & Documents Modal
 * ============================================================================ */

export interface BidDetailModalProps {
  visible: boolean;
  bid: CustomerBidItem | null;
  canFinalize?: boolean;
  onClose: () => void;
  onViewVendorProfile?: (bid: CustomerBidItem) => void;
  onFinalize?: (bid: CustomerBidItem) => void;
}

export function BidDetailModal({
  visible,
  bid,
  canFinalize = true,
  onClose,
  onViewVendorProfile,
  onFinalize,
}: BidDetailModalProps) {
  const insets = useSafeAreaInsets();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  if (!bid) return null;

  const handleDownload = async (doc: VendorOpportunityFile) => {
    if (downloadingId || !doc.url) return;
    setDownloadingId(doc.id);
    try {
      await downloadFile(doc.url, doc.name, { share: true });
    } catch (err) {
      Alert.alert('Download failed', getCustomerBidErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.sheetHeader}>
            <View style={styles.headerMeta}>
              <Text style={styles.sheetTitle}>{bid.vendorName}</Text>
              <Text style={styles.sheetSubtitle}>
                {bid.formattedPrice || 'Bid Details'}
                {bid.formattedSubsidy ? ` · ${bid.formattedSubsidy}` : ''}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close bid details"
              accessibilityRole="button"
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
            >
              <X size={18} color={DARK_TEXT} strokeWidth={2.2} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetBody}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.detailCard}>
              <Text style={styles.sectionLabel}>SPECIFICATIONS & TERMS</Text>
              <DetailRow label="Total Price" value={bid.formattedPrice || '—'} />
              {bid.panelBrand ? (
                <DetailRow label="Panel" value={bid.panelBrand} />
              ) : null}
              {bid.inverterBrand ? (
                <DetailRow label="Inverter" value={bid.inverterBrand} />
              ) : null}
              {bid.cableBrand ? (
                <DetailRow label="Cable" value={bid.cableBrand} />
              ) : null}
              {bid.batteryBrand ? (
                <DetailRow label="Battery" value={bid.batteryBrand} />
              ) : null}
              <DetailRow label="Warranty" value={formatWarrantyDetail(bid)} />
              <DetailRow
                label="Install Timeline"
                value={bid.installTimeLabel || '—'}
              />
              {bid.paymentTerms ? (
                <DetailRow label="Payment Terms" value={bid.paymentTerms} />
              ) : null}
              {bid.financingAssist !== null ? (
                <DetailRow
                  label="Financing / EMI"
                  value={bid.financingAssist ? 'Available' : 'Not included'}
                />
              ) : null}
              {bid.specs ? (
                <View style={styles.notesBlock}>
                  <Text style={styles.detailLabel}>Technical Notes</Text>
                  <Text style={styles.notesText}>{bid.specs}</Text>
                </View>
              ) : null}
            </View>

            {bid.items.length > 0 ? (
              <View style={styles.detailCard}>
                <Text style={styles.sectionLabel}>INCLUDED COMPONENTS</Text>
                {bid.items.map((item, idx) => (
                  <Text key={`item-${idx}`} style={styles.bulletText}>
                    •{' '}
                    {typeof item === 'string'
                      ? item
                      : String(
                          (item as Record<string, unknown>).name ??
                            (item as Record<string, unknown>).label ??
                            JSON.stringify(item),
                        )}
                  </Text>
                ))}
              </View>
            ) : null}

            <View style={styles.detailCard}>
              <Text style={styles.sectionLabel}>PROPOSAL DOCUMENTS</Text>
              {bid.documents.length === 0 ? (
                <Text style={styles.mutedText}>No documents attached.</Text>
              ) : (
                bid.documents.map(doc => (
                  <View key={doc.id} style={styles.docRow}>
                    {isImageFile(doc) ? (
                      <AuthImage
                        source={{ uri: doc.url }}
                        style={styles.docThumb}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.docIconBox}>
                        <FileText size={16} color={GREEN} strokeWidth={2} />
                      </View>
                    )}
                    <Text numberOfLines={1} style={styles.docName}>
                      {doc.name}
                    </Text>
                    <Pressable
                      accessibilityLabel={`Download ${doc.name}`}
                      accessibilityRole="button"
                      disabled={downloadingId === doc.id}
                      onPress={() => handleDownload(doc)}
                      style={styles.downloadBtn}
                    >
                      {downloadingId === doc.id ? (
                        <ActivityIndicator size="small" color={GREEN} />
                      ) : (
                        <Download size={16} color={GREEN} strokeWidth={2.2} />
                      )}
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          </ScrollView>

          <View style={styles.sheetFooter}>
            {onViewVendorProfile ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View Vendor Profile"
                onPress={() => {
                  onClose();
                  onViewVendorProfile(bid);
                }}
                style={styles.outlineBtn}
              >
                <Text style={styles.outlineBtnText}>Vendor Profile</Text>
              </Pressable>
            ) : null}

            {onFinalize && canFinalize ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Finalize Vendor"
                onPress={() => {
                  onClose();
                  onFinalize(bid);
                }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Finalize Vendor</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

/* ============================================================================
 * 2. Request Info Modal (POST /bids/:id/request-info)
 * ============================================================================ */

export interface RequestInfoModalProps {
  visible: boolean;
  bid: CustomerBidItem | null;
  sending?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit: (message: string) => Promise<boolean> | void;
}

export function RequestInfoModal({
  visible,
  bid,
  sending = false,
  error = null,
  onClose,
  onSubmit,
}: RequestInfoModalProps) {
  const [message, setMessage] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setMessage('');
      setLocalError(null);
    }
  }, [visible, bid?.id]);

  const handleSend = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      setLocalError('Please enter your question for the vendor.');
      return;
    }
    setLocalError(null);
    await onSubmit(trimmed);
  };

  const displayError = localError || error;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={sending ? undefined : onClose}
    >
      <View style={styles.centerBackdrop}>
        <View style={styles.dialogCard}>
          <View style={styles.dialogHeader}>
            <Text style={styles.dialogTitle}>
              Ask {bid?.vendorName || 'Vendor'}
            </Text>
            <Pressable
              accessibilityLabel="Close question dialog"
              accessibilityRole="button"
              disabled={sending}
              onPress={onClose}
              hitSlop={8}
            >
              <X size={18} color={DARK_TEXT} strokeWidth={2.2} />
            </Pressable>
          </View>

          <Text style={styles.dialogSubtitle}>
            Send a clarification request about equipment, warranty, or timeline.
          </Text>

          <TextInput
            accessibilityLabel="Question message"
            value={message}
            onChangeText={text => {
              setMessage(text);
              if (localError) setLocalError(null);
            }}
            placeholder="e.g. Does this include net metering liaison and earthing?"
            placeholderTextColor={MUTED}
            multiline
            numberOfLines={4}
            editable={!sending}
            style={styles.textArea}
            textAlignVertical="top"
          />

          {displayError ? (
            <Text style={styles.errorText}>{displayError}</Text>
          ) : null}

          <View style={styles.dialogActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel question"
              disabled={sending}
              onPress={onClose}
              style={styles.dialogCancelBtn}
            >
              <Text style={styles.dialogCancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send Question"
              accessibilityState={{ disabled: sending, busy: sending }}
              disabled={sending}
              onPress={handleSend}
              style={[styles.dialogSubmitBtn, sending && styles.disabled]}
            >
              {sending ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text style={styles.dialogSubmitText}>Send Question</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ============================================================================
 * 3. Side-by-Side Compare Modal (2-3 Bids)
 * ============================================================================ */

export interface CompareBidsModalProps {
  visible: boolean;
  bids: CustomerBidItem[];
  canFinalize?: boolean;
  onClose: () => void;
  onFinalize?: (bid: CustomerBidItem) => void;
}

export function CompareBidsModal({
  visible,
  bids,
  canFinalize = true,
  onClose,
  onFinalize,
}: CompareBidsModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.sheetHeader}>
            <View style={styles.headerMeta}>
              <Text style={styles.sheetTitle}>
                Compare Bids ({bids.length})
              </Text>
              <Text style={styles.sheetSubtitle}>
                Side-by-side comparison of selected verified bids
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close comparison"
              accessibilityRole="button"
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
            >
              <X size={18} color={DARK_TEXT} strokeWidth={2.2} />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.compareScroll}
          >
            {bids.map(bid => (
              <View key={bid.id} style={styles.compareCol}>
                <View style={styles.compareVendorHead}>
                  <View style={styles.compareMonogram}>
                    <Text style={styles.compareMonogramText}>
                      {bid.monogram}
                    </Text>
                  </View>
                  <Text numberOfLines={2} style={styles.compareVendorName}>
                    {bid.vendorName}
                  </Text>
                </View>

                <CompareField
                  label="Price"
                  value={bid.formattedPrice || '—'}
                  highlight
                />
                <CompareField
                  label="Panel Brand"
                  value={bid.panelBrand || '—'}
                />
                <CompareField
                  label="Inverter Brand"
                  value={bid.inverterBrand || '—'}
                />
                <CompareField
                  label="Cable Brand"
                  value={bid.cableBrand || '—'}
                />
                {bid.batteryBrand ? (
                  <CompareField label="Battery" value={bid.batteryBrand} />
                ) : null}
                <CompareField
                  label="Warranty"
                  value={bid.warrantyLabel || '—'}
                />
                <CompareField
                  label="Timeline"
                  value={bid.installTimeLabel || '—'}
                />
                <View style={styles.compareField}>
                  <Text style={styles.compareLabel}>Rating</Text>
                  <View style={styles.compareRatingRow}>
                    <Star size={12} color="#F7B53A" fill="#F7B53A" />
                    <Text style={styles.compareValue}>
                      {bid.rating !== null ? bid.rating : '—'}
                    </Text>
                  </View>
                </View>
                <CompareField
                  label="Completed Projects"
                  value={
                    bid.completedProjects !== null
                      ? String(bid.completedProjects)
                      : '—'
                  }
                />

                {onFinalize && canFinalize ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Finalize ${bid.vendorName}`}
                    onPress={() => {
                      onClose();
                      onFinalize(bid);
                    }}
                    style={styles.compareFinalizeBtn}
                  >
                    <Text style={styles.compareFinalizeText}>Finalize</Text>
                  </Pressable>
                ) : null}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function CompareField({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.compareField}>
      <Text style={styles.compareLabel}>{label}</Text>
      <Text style={[styles.compareValue, highlight && styles.comparePrice]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '86%',
    paddingTop: 18,
    paddingHorizontal: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 12,
  },
  headerMeta: {
    flex: 1,
    gap: 2,
  },
  sheetTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 18,
    fontWeight: '700',
    color: DARK_TEXT,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: MUTED,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetBody: {
    gap: 12,
    paddingBottom: 12,
  },
  detailCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 14,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: MUTED,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: MUTED,
    flex: 1,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: DARK_TEXT,
    flex: 1.4,
    textAlign: 'right',
  },
  notesBlock: {
    marginTop: 4,
    gap: 4,
  },
  notesText: {
    fontSize: 13,
    lineHeight: 18,
    color: DARK_TEXT,
  },
  bulletText: {
    fontSize: 13,
    color: DARK_TEXT,
    lineHeight: 18,
  },
  mutedText: {
    fontSize: 13,
    color: MUTED,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 8,
  },
  docThumb: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  docIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: DARK_TEXT,
  },
  downloadBtn: {
    padding: 6,
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
  },
  outlineBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: {
    color: GREEN,
    fontSize: 14,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  centerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: DARK_TEXT,
  },
  dialogSubtitle: {
    fontSize: 13,
    color: MUTED,
    lineHeight: 18,
  },
  textArea: {
    minHeight: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FAFAFA',
    padding: 12,
    fontSize: 14,
    color: DARK_TEXT,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  dialogCancelBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: DARK_TEXT,
  },
  dialogSubmitBtn: {
    minWidth: 126,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogSubmitText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  disabled: {
    opacity: 0.65,
  },
  compareScroll: {
    gap: 12,
    paddingBottom: 12,
  },
  compareCol: {
    width: 196,
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 14,
    gap: 10,
  },
  compareVendorHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  compareMonogram: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#007E3E1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareMonogramText: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '700',
  },
  compareVendorName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: DARK_TEXT,
  },
  compareField: {
    gap: 2,
  },
  compareLabel: {
    fontSize: 11,
    color: MUTED,
  },
  compareValue: {
    fontSize: 13,
    fontWeight: '600',
    color: DARK_TEXT,
  },
  comparePrice: {
    fontSize: 16,
    fontWeight: '800',
    color: GREEN,
  },
  compareRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compareFinalizeBtn: {
    marginTop: 4,
    height: 36,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareFinalizeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
});

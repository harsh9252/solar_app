import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  confirmVendorSettlement,
  downloadInvoicePdf,
  getInvoices,
  getMyPayments,
  getPaymentErrorMessage,
  getVendorSummary,
  InvoiceItem,
  PaymentHistoryEntry,
  VendorSettlementItem,
  VendorSummary,
} from '../../../api/payments';
import { useApi } from '../../../hooks/useApi';
import { formatDate } from '../../../utils/format';
import { newKey } from '../../../utils/idempotency';
import StatusBadge from '../../components/common/StatusBadge';
import StatusBanner from '../../components/common/StatusBanner';

const GREEN = '#007E3E';
const INK_SOFT = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';
const CHIP_BG = '#3E3E3E0F';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

type FilterKey = 'month' | 'quarter' | 'all';

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'Last 3 Months' },
  { key: 'all', label: 'All Transactions' },
];

function matchesDateFilter(dateStr: string | null, filter: FilterKey): boolean {
  if (filter === 'all' || !dateStr) return true;
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return true;
  const now = new Date();
  const monthsDiff =
    (now.getFullYear() - dt.getFullYear()) * 12 +
    (now.getMonth() - dt.getMonth());
  if (filter === 'month') return monthsDiff <= 0;
  if (filter === 'quarter') return monthsDiff <= 2;
  return true;
}

export type VendorMyRevenueScreenProps = {
  onBack?: () => void;
};

export default function VendorMyRevenueScreen({ onBack }: VendorMyRevenueScreenProps) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const settlementKeysRef = useRef<Record<string, string>>({});

  const {
    data: summary,
    loading: summaryLoading,
    refreshing: summaryRefreshing,
    error: summaryError,
    refresh: refreshSummary,
  } = useApi<VendorSummary>(signal => getVendorSummary(signal), { deps: [] });

  const {
    data: paymentsPage,
    loading: paymentsLoading,
    error: paymentsError,
    refresh: refreshPayments,
  } = useApi(signal => getMyPayments({ limit: 50 }, signal), { deps: [] });

  const {
    data: invoicesPage,
    loading: invoicesLoading,
    refresh: refreshInvoices,
  } = useApi(signal => getInvoices({ limit: 30 }, signal), { deps: [] });

  const handleRefresh = useCallback(async () => {
    await Promise.all([refreshSummary(), refreshPayments(), refreshInvoices()]);
  }, [refreshSummary, refreshPayments, refreshInvoices]);

  const transactions: PaymentHistoryEntry[] = useMemo(() => {
    const items = paymentsPage?.items ?? [];
    return items.filter(txn => matchesDateFilter(txn.date, filter));
  }, [paymentsPage?.items, filter]);

  const settlements: VendorSettlementItem[] = summary?.settlementList ?? [];
  const invoices: InvoiceItem[] = invoicesPage?.items ?? [];

  const handleConfirmSettlement = async (settlement: VendorSettlementItem) => {
    if (confirmingId) return;
    setConfirmingId(settlement.id);
    setActionError(null);
    setActionSuccess(null);

    const key = settlementKeysRef.current[settlement.id] || newKey();
    settlementKeysRef.current[settlement.id] = key;

    try {
      const res = await confirmVendorSettlement(settlement.id, key);
      delete settlementKeysRef.current[settlement.id];
      setActionSuccess(
        res.message || 'Settlement receipt confirmed successfully.',
      );
      await handleRefresh();
    } catch (err) {
      setActionError(getPaymentErrorMessage(err));
    } finally {
      setConfirmingId(null);
    }
  };

  const handleDownloadInvoice = async (inv: InvoiceItem) => {
    if (downloadingInvoiceId) return;
    setDownloadingInvoiceId(inv.id);
    setActionError(null);
    try {
      await downloadInvoicePdf(inv.id, {
        invoiceNumber: inv.number,
        pdfUrl: inv.pdfUrl,
        share: true,
      });
    } catch (err) {
      const msg = getPaymentErrorMessage(err);
      setActionError(msg);
      Alert.alert('Invoice download failed', msg);
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const activeFilterLabel =
    FILTER_OPTIONS.find(o => o.key === filter)?.label.toUpperCase() ||
    'ALL TRANSACTIONS';

  const initialLoading =
    (summaryLoading && !summary) || (paymentsLoading && !paymentsPage);
  const topError = summaryError || paymentsError;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK — same as every other vendor screen
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 38 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.headerTitle}>My Revenue</Text>
      </View>

      {initialLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : topError && !summary && !paymentsPage ? (
        <View style={styles.centerState}>
          <StatusBanner
            message={getPaymentErrorMessage(topError)}
            variant="error"
            onRetry={handleRefresh}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 28 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={summaryRefreshing}
              onRefresh={handleRefresh}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {actionSuccess ? (
            <StatusBanner
              message={actionSuccess}
              variant="success"
              onDismiss={() => setActionSuccess(null)}
              style={styles.bannerWrap}
            />
          ) : null}

          {actionError ? (
            <StatusBanner
              message={actionError}
              variant="error"
              onDismiss={() => setActionError(null)}
              style={styles.bannerWrap}
            />
          ) : null}

          {topError ? (
            <StatusBanner
              message={getPaymentErrorMessage(topError)}
              variant="error"
              onRetry={handleRefresh}
              style={styles.bannerWrap}
            />
          ) : null}

          {/* ================================================================
              2. REVENUE BALANCE CARD — Pending vs Available + Fees Deducted
             ================================================================ */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceTopRow}>
              <View style={styles.balanceLabelRow}>
                <Wallet size={14} color={INK_SOFT} strokeWidth={2} />
                <Text style={styles.balanceLabel}>Available Balance</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Filter transactions"
                onPress={() => setFilterOpen(prev => !prev)}
                style={styles.monthChip}
              >
                <Text style={styles.monthChipText}>{activeFilterLabel}</Text>
                <ChevronDown size={11} color={INK_SOFT} strokeWidth={2.4} />
              </Pressable>
            </View>

            <Text style={styles.balanceAmount}>
              {summary?.formattedAvailableBalance || 'Rs. 0'}
            </Text>

            <View style={styles.balanceSubRow}>
              <View style={styles.balanceSubCol}>
                <Text style={styles.balanceSubLabel}>Pending</Text>
                <Text style={styles.balanceSubValue}>
                  {summary?.formattedPendingBalance || 'Rs. 0'}
                </Text>
              </View>
              <View style={styles.balanceSubDivider} />
              <View style={styles.balanceSubCol}>
                <Text style={styles.balanceSubLabel}>Gross Earned</Text>
                <Text style={styles.balanceSubValue}>
                  {summary?.formattedGrossEarnings || 'Rs. 0'}
                </Text>
              </View>
              <View style={styles.balanceSubDivider} />
              <View style={styles.balanceSubCol}>
                <Text style={styles.balanceSubLabel}>Fees Deducted</Text>
                <Text style={styles.balanceSubValue}>
                  {summary?.formattedTotalFeesDeducted || 'Rs. 0'}
                </Text>
              </View>
            </View>
          </View>

          {/* ================================================================
              3. SETTLEMENTS (Gross, Platform Fee Deducted, Net, Confirm)
             ================================================================ */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>SETTLEMENTS</Text>
            <Text style={styles.countText}>
              {settlements.length} {settlements.length === 1 ? 'item' : 'items'}
            </Text>
          </View>

          {settlements.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No settlements released yet.</Text>
            </View>
          ) : (
            <View style={styles.cardsStack}>
              {settlements.map(item => {
                const isConfirming = confirmingId === item.id;
                return (
                  <View key={item.id} style={styles.settlementCard}>
                    <View style={styles.settlementTopRow}>
                      <View style={styles.settlementTitleCol}>
                        <Text style={styles.txnTitle} numberOfLines={1}>
                          {item.milestoneTitle ||
                            (item.projectCode
                              ? `Project ${item.projectCode}`
                              : 'Settlement')}
                        </Text>
                        <Text style={styles.txnMeta} numberOfLines={1}>
                          {[
                            item.settlementDate
                              ? formatDate(item.settlementDate)
                              : null,
                            item.projectCode ? `ID: ${item.projectCode}` : null,
                            item.reference ? `Ref: ${item.reference}` : null,
                          ]
                            .filter(Boolean)
                            .join(' • ') || 'Settlement'}
                        </Text>
                      </View>
                      <StatusBadge status={item.status} />
                    </View>

                    <View style={styles.settlementBreakdownRow}>
                      <View style={styles.breakdownCol}>
                        <Text style={styles.breakdownLabel}>Gross</Text>
                        <Text style={styles.breakdownVal}>
                          {item.formattedGrossAmount}
                        </Text>
                      </View>
                      <View style={styles.breakdownCol}>
                        <Text style={styles.breakdownLabel}>
                          Platform fee deducted
                        </Text>
                        <Text style={styles.breakdownFeeVal}>
                          -{item.formattedFeeAmount}
                        </Text>
                      </View>
                      <View style={[styles.breakdownCol, styles.breakdownRight]}>
                        <Text style={styles.breakdownLabel}>Net</Text>
                        <Text style={styles.breakdownNetVal}>
                          {item.formattedNetAmount}
                        </Text>
                      </View>
                    </View>

                    {item.canConfirm ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Confirm settlement ${item.id} received`}
                        accessibilityState={{
                          disabled: Boolean(confirmingId),
                          busy: isConfirming,
                        }}
                        disabled={Boolean(confirmingId)}
                        onPress={() => handleConfirmSettlement(item)}
                        style={({ pressed }) => [
                          styles.confirmBtn,
                          Boolean(confirmingId) && styles.confirmBtnDisabled,
                          pressed && !confirmingId && styles.pressed,
                        ]}
                      >
                        {isConfirming ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Text style={styles.confirmBtnText}>
                            Confirm Received
                          </Text>
                        )}
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}

          {/* ================================================================
              4. INVOICES (with GST breakup & PDF download)
             ================================================================ */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>INVOICES</Text>
            {invoicesLoading ? (
              <ActivityIndicator size="small" color={GREEN} />
            ) : (
              <Text style={styles.countText}>{invoices.length}</Text>
            )}
          </View>

          {invoices.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No invoices available yet.</Text>
            </View>
          ) : (
            <View style={styles.cardsStack}>
              {invoices.map(inv => {
                const isDownloading = downloadingInvoiceId === inv.id;
                return (
                  <View key={inv.id} style={styles.invoiceCard}>
                    <View style={styles.invoiceInfoCol}>
                      <View style={styles.invoiceTopRow}>
                        <Text style={styles.txnTitle}>{inv.number}</Text>
                        <StatusBadge status={inv.status} />
                      </View>
                      <Text style={styles.txnMeta}>
                        {[
                          inv.formattedAmount,
                          inv.projectCode ? `ID: ${inv.projectCode}` : null,
                          inv.issuedAt ? formatDate(inv.issuedAt) : null,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </Text>
                      {(inv.formattedSubtotal ||
                        inv.formattedCgst ||
                        inv.formattedSgst ||
                        inv.formattedIgst ||
                        inv.formattedGstAmount) ? (
                        <Text style={styles.gstMeta}>
                          {[
                            inv.formattedSubtotal
                              ? `Subtotal: ${inv.formattedSubtotal}`
                              : null,
                            inv.formattedCgst ? `CGST: ${inv.formattedCgst}` : null,
                            inv.formattedSgst ? `SGST: ${inv.formattedSgst}` : null,
                            inv.formattedIgst ? `IGST: ${inv.formattedIgst}` : null,
                            inv.formattedGstAmount
                              ? `GST${inv.gstRate ? ` (${inv.gstRate})` : ''}: ${inv.formattedGstAmount}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </Text>
                      ) : null}
                    </View>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Download invoice ${inv.number}`}
                      accessibilityState={{
                        disabled: isDownloading,
                        busy: isDownloading,
                      }}
                      disabled={isDownloading}
                      onPress={() => handleDownloadInvoice(inv)}
                      style={({ pressed }) => [
                        styles.pdfBtn,
                        pressed && !isDownloading && styles.pressed,
                      ]}
                    >
                      {isDownloading ? (
                        <ActivityIndicator size="small" color={GREEN} />
                      ) : (
                        <>
                          <Download size={14} color={GREEN} strokeWidth={2.2} />
                          <Text style={styles.pdfBtnText}>PDF</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}

          {/* ================================================================
              5. ALL TRANSACTIONS HEADER + FILTER PILL
             ================================================================ */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>ALL TRANSACTIONS</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Filter transactions"
              accessibilityState={{ expanded: filterOpen }}
              onPress={() => setFilterOpen(prev => !prev)}
              style={({ pressed }) => [styles.filterChip, pressed && styles.pressed]}
            >
              <SlidersHorizontal size={11} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.filterChipText}>FILTER</Text>
              <ChevronDown
                size={11}
                color={INK_SOFT}
                strokeWidth={2.4}
                style={filterOpen ? styles.chevronOpen : undefined}
              />
            </Pressable>
          </View>

          {filterOpen ? (
            <View style={styles.filterMenu}>
              {FILTER_OPTIONS.map(option => {
                const selected = filter === option.key;
                return (
                  <Pressable
                    key={option.key}
                    accessibilityRole="button"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setFilter(option.key);
                      setFilterOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.filterOption,
                      pressed && styles.filterOptionPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        selected && styles.filterOptionTextSelected,
                      ]}
                    >
                      {option.label}
                    </Text>
                    {selected ? (
                      <Check size={14} color={GREEN} strokeWidth={2.6} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {/* ================================================================
              6. TRANSACTION ROWS
             ================================================================ */}
          {transactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No transactions found.</Text>
            </View>
          ) : (
            <View>
              {transactions.map((txn, index) => (
                <View key={txn.id}>
                  <View style={styles.txnRow}>
                    <View style={styles.txnTextCol}>
                      <View style={styles.invoiceTopRow}>
                        <Text style={styles.txnTitle} numberOfLines={1}>
                          {txn.title}
                        </Text>
                        <StatusBadge status={txn.status} />
                      </View>
                      <Text style={styles.txnMeta} numberOfLines={1}>
                        {[
                          txn.date ? formatDate(txn.date) : null,
                          txn.projectCode ? `ID: ${txn.projectCode}` : null,
                          txn.transactionId || txn.reference,
                        ]
                          .filter(Boolean)
                          .join(' • ') || 'Transaction'}
                      </Text>
                    </View>

                    <Text style={styles.txnAmount}>{txn.formattedAmount}</Text>
                  </View>

                  {index < transactions.length - 1 ? (
                    <View style={styles.divider} />
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.9,
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  bannerWrap: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    marginBottom: 12,
  },

  /* ---------- Header ---------- */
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
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF1A',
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

  /* ---------- Balance card ---------- */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 22,
    paddingHorizontal: 24,
  },
  balanceCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
  },
  balanceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  balanceLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  monthChip: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 8,
    paddingRight: 8,
    borderRadius: 14,
    backgroundColor: CHIP_BG,
  },
  monthChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  balanceAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },
  balanceSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 10,
  },
  balanceSubCol: {
    flex: 1,
    gap: 3,
  },
  balanceSubDivider: {
    width: 1,
    height: 26,
    backgroundColor: '#EFEFEF',
    marginHorizontal: 6,
  },
  balanceSubLabel: {
    fontFamily: 'Manrope',
    fontSize: 10.5,
    fontWeight: '600',
    color: MUTED_GRAY,
  },
  balanceSubValue: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '700',
    color: INK_SOFT,
  },

  /* ---------- Section header ---------- */
  sectionHeaderRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    marginTop: 24,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  countText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: MUTED_GRAY,
  },
  filterChip: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 10,
    paddingRight: 10,
    borderRadius: 14,
    backgroundColor: CHIP_BG,
  },
  filterChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    lineHeight: 10,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  filterMenu: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    paddingVertical: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  filterOption: {
    height: 42,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterOptionPressed: {
    backgroundColor: '#F5F5F5',
  },
  filterOptionText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_SOFT,
    includeFontPadding: false,
  },
  filterOptionTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },

  /* ---------- Settlements & Invoices ---------- */
  cardsStack: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    gap: 10,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: '#FAFAFA',
  },
  emptyText: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    color: MUTED_GRAY,
    textAlign: 'center',
  },
  settlementCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 14,
    gap: 10,
  },
  settlementTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  settlementTitleCol: {
    flex: 1,
    gap: 4,
  },
  settlementBreakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  breakdownCol: {
    flex: 1,
    gap: 2,
  },
  breakdownRight: {
    alignItems: 'flex-end',
  },
  breakdownLabel: {
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '600',
    color: MUTED_GRAY,
  },
  breakdownVal: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '700',
    color: INK_SOFT,
  },
  breakdownFeeVal: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '700',
    color: '#B91C1C',
  },
  breakdownNetVal: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '800',
    color: GREEN,
  },
  confirmBtn: {
    height: 40,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnDisabled: {
    opacity: 0.65,
  },
  confirmBtnText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  invoiceCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  invoiceInfoCol: {
    flex: 1,
    gap: 4,
  },
  invoiceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  gstMeta: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED_GRAY,
  },
  pdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#F3FAF6',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 60,
    justifyContent: 'center',
  },
  pdfBtnText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
  },

  /* ---------- Transactions ---------- */
  txnRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txnTextCol: {
    flex: 1,
    gap: 4,
  },
  txnTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: -0.28,
    color: INK_SOFT,
    includeFontPadding: false,
  },
  txnMeta: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  txnAmount: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: -0.28,
    textAlign: 'right',
    color: INK_SOFT,
    includeFontPadding: false,
  },
  divider: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    height: 0.4,
    backgroundColor: BORDER_LIGHT,
  },
});

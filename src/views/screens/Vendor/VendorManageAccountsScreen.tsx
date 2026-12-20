import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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
  CheckCircle2,
  ChevronRight,
  Landmark,
  MoreVertical,
  Plus,
  SquarePen,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StatusBanner from '../../components/common/StatusBanner';
import {
  deleteBankAccount,
  getBankAccounts,
  getVendorErrorMessage,
  setPrimaryBankAccount,
  type VendorBankAccount,
} from '../../../api/vendor';

import type { BankAccount } from './VendorBankAccountDetailsScreen';

const GREEN = '#007E3E';
const INK = '#3E3E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const AMBER = '#F7B53A';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type VendorManageAccountsScreenProps = {
  accounts?: BankAccount[];
  onBack?: () => void;
  onChangeAccounts?: (accounts: BankAccount[]) => void;
  onEditAccount?: (accountId: string) => void;
  onAddAccount?: () => void;
};

function mapVendorBankAccount(acc: VendorBankAccount): BankAccount {
  return {
    id: acc.id,
    accountNumber: acc.maskedAccountNumber,
    holderName: acc.holderName,
    ifsc: acc.ifsc,
    bankName: acc.bankName,
    isPrimary: acc.isPrimary,
  };
}

export default function VendorManageAccountsScreen({
  accounts: externalAccounts,
  onBack,
  onChangeAccounts,
  onEditAccount,
  onAddAccount,
}: VendorManageAccountsScreenProps) {
  const insets = useSafeAreaInsets();

  const [accounts, setAccounts] = useState<BankAccount[]>(
    externalAccounts ?? [],
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [menuAccountId, setMenuAccountId] = useState<string | null>(null);
  const [deleteAccountId, setDeleteAccountId] = useState<string | null>(null);

  const loadAccounts = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setApiError(null);
      try {
        const list = await getBankAccounts();
        const mapped = list.map(mapVendorBankAccount);
        setAccounts(mapped);
        onChangeAccounts?.(mapped);
      } catch (err) {
        setApiError(getVendorErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [onChangeAccounts],
  );

  useEffect(() => {
    loadAccounts(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeMenu = () => setMenuAccountId(null);

  const handleSetPrimary = async () => {
    if (!menuAccountId || actionLoading) return;
    const targetId = menuAccountId;
    setActionLoading(true);
    setApiError(null);
    closeMenu();
    try {
      await setPrimaryBankAccount(targetId);
      const next = accounts.map((account) => ({
        ...account,
        isPrimary: account.id === targetId,
      }));
      setAccounts(next);
      onChangeAccounts?.(next);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditDetails = () => {
    if (menuAccountId) {
      onEditAccount?.(menuAccountId);
    }
    closeMenu();
  };

  const handleRequestDelete = () => {
    setDeleteAccountId(menuAccountId);
    setMenuAccountId(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteAccountId || actionLoading) return;
    const targetId = deleteAccountId;
    setActionLoading(true);
    setApiError(null);
    setDeleteAccountId(null);
    try {
      await deleteBankAccount(targetId);
      const next = accounts.filter((account) => account.id !== targetId);
      setAccounts(next);
      onChangeAccounts?.(next);
    } catch (err) {
      setApiError(getVendorErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER (same black header block, only the title text changes)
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

        <Text style={styles.headerTitle}>Manage Account</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadAccounts(true)}
            tintColor={GREEN}
            colors={[GREEN]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {apiError ? (
          <StatusBanner
            message={apiError}
            variant="error"
            onRetry={() => loadAccounts(false)}
            onDismiss={() => setApiError(null)}
          />
        ) : null}

        {loading && accounts.length === 0 ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={GREEN} />
          </View>
        ) : accounts.length === 0 ? (
          <View style={{ paddingVertical: 40, alignItems: 'center', gap: 6 }}>
            <Text style={styles.accountNumber}>No bank accounts linked</Text>
            <Text style={styles.holderName}>
              Add a bank account to receive project payouts.
            </Text>
          </View>
        ) : (
          accounts.map((account) => (
            <View key={account.id} style={styles.accountCard}>
              <View style={styles.iconBox}>
                <Landmark size={20} color={AMBER} strokeWidth={2} />
              </View>

              <View style={styles.accountCopy}>
                <Text style={styles.accountNumber} numberOfLines={1}>
                  {account.accountNumber}
                </Text>

                <View style={styles.accountMetaRow}>
                  <Text style={styles.holderName} numberOfLines={1}>
                    {account.holderName}
                  </Text>

                  {account.isPrimary ? (
                    <View style={styles.primaryChip}>
                      <Text style={styles.primaryChipText}>Primary</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Options for account ${account.accountNumber}`}
                disabled={actionLoading}
                onPress={() => setMenuAccountId(account.id)}
                style={({ pressed }) => [styles.moreBtn, pressed && styles.pressed]}
              >
                <MoreVertical size={18} color={INK} strokeWidth={2.2} />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      {/* ==================================================================
          2. ADD NEW ACCOUNT (pinned to the bottom)
         ================================================================== */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add New Account"
          onPress={onAddAccount}
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
        >
          <Plus size={16} color="#FFFFFF" strokeWidth={2.6} />
          <Text style={styles.addBtnText}>Add New Account</Text>
        </Pressable>
      </View>

      {/* ==================================================================
          3. ACCOUNT ACTIONS SHEET
         ================================================================== */}
      <Modal
        visible={menuAccountId !== null}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closeMenu}
      >
        <View style={styles.overlayFill}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close options"
            style={styles.overlayDismiss}
            onPress={closeMenu}
          />

          <View style={[styles.menuCard, { paddingBottom: insets.bottom + 22 }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Set As Primary"
              onPress={handleSetPrimary}
              style={({ pressed }) => [styles.menuRow, pressed && styles.rowPressed]}
            >
              <View style={styles.menuIconBox}>
                <CheckCircle2 size={18} color={INK} strokeWidth={1.9} />
              </View>
              <Text style={styles.menuLabel}>Set As Primary</Text>
              <ChevronRight size={18} color={INK} strokeWidth={2} />
            </Pressable>

            <View style={styles.menuDivider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit Details"
              onPress={handleEditDetails}
              style={({ pressed }) => [styles.menuRow, pressed && styles.rowPressed]}
            >
              <View style={styles.menuIconBox}>
                <SquarePen size={18} color={INK} strokeWidth={1.9} />
              </View>
              <Text style={styles.menuLabel}>Edit Details</Text>
              <ChevronRight size={18} color={INK} strokeWidth={2} />
            </Pressable>

            <View style={styles.menuDivider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete Account"
              onPress={handleRequestDelete}
              style={({ pressed }) => [styles.menuRow, pressed && styles.rowPressed]}
            >
              <View style={styles.menuIconBox}>
                <Trash2 size={18} color={INK} strokeWidth={1.9} />
              </View>
              <Text style={styles.menuLabel}>Delete Account</Text>
              <ChevronRight size={18} color={INK} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ==================================================================
          4. DELETE ACCOUNT CONFIRMATION SHEET
         ================================================================== */}
      <Modal
        visible={deleteAccountId !== null}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setDeleteAccountId(null)}
      >
        <View style={styles.overlayFill}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close confirmation"
            style={styles.overlayDismiss}
            onPress={() => setDeleteAccountId(null)}
          />

          <View style={[styles.confirmCard, { paddingBottom: insets.bottom + 12 }]}>
            <Text style={styles.confirmTitle}>
              Are you sure want to Delete Your Bank Account?
            </Text>

            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="No, keep account"
                onPress={() => setDeleteAccountId(null)}
                style={({ pressed }) => [styles.noBtn, pressed && styles.pressed]}
              >
                <Text style={styles.noBtnText}>NO</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yes, delete account"
                onPress={handleConfirmDelete}
                style={({ pressed }) => [styles.yesBtn, pressed && styles.pressed]}
              >
                <Text style={styles.yesBtnText}>Yes, Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  rowPressed: {
    backgroundColor: '#F7F8F7',
  },

  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 10,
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
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    gap: 10,
  },

  /* Card: white, shadow 0 2 8 #00000014 */
  accountCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, // #00000014
    shadowRadius: 8,
    elevation: 3,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(247, 181, 58, 0.15)', // #F7B53A26
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountCopy: {
    flex: 1,
    gap: 6,
  },
  accountNumber: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 15,
    letterSpacing: 0,
    color: INK_DARK,
    includeFontPadding: false,
  },
  accountMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  holderName: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
  primaryChip: {
    backgroundColor: '#E5F1EB',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  primaryChipText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 8,
    lineHeight: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: GREEN,
    includeFontPadding: false,
  },
  moreBtn: {
    width: 28,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
  },
  addBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  addBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#FFFFFF',
  },

  /* ---------- Action sheet ---------- */
  overlayFill: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayDismiss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },

  /* Card 390 x 206, r24 top, border-bottom 1px, shadow 4 0 24 #0000001F */
  menuCard: {
    width: '100%',
    minHeight: 206,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingTop: 14,
    paddingHorizontal: 24,
    gap: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.12, // #0000001F
    shadowRadius: 24,
    elevation: 16,
  },
  menuRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
  },
  menuIconBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK,
    includeFontPadding: false,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  chevron: {
    width: 9,
    height: 9,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: INK,
    transform: [{ rotate: '45deg' }],
    marginRight: 2,
  },

  /* ---------- Delete confirmation ---------- */
  /* Card 390 x 215, r24 top, padding 24/24/12/24, gap 40 */
  confirmCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingHorizontal: 24,
    gap: 40,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.12, // #0000001F
    shadowRadius: 24,
    elevation: 16,
  },
  confirmTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: 0,
    textAlign: 'center',
    color: INK,
    includeFontPadding: false,
  },
  confirmActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noBtn: {
    width: 97,
    height: 46,
    borderRadius: 200,
    borderWidth: 2,
    borderColor: GREEN,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    textTransform: 'uppercase',
    color: GREEN,
    includeFontPadding: false,
  },
  yesBtn: {
    flex: 1,
    height: 46,
    borderRadius: 200,
    backgroundColor: GREEN,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16, // #007E3E29
    shadowRadius: 20,
    elevation: 8,
  },
  yesBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
});

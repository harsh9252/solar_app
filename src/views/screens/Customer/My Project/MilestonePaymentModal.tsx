import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
  Building2,
  CreditCard,
  FileText,
  Image as ImageIcon,
  Upload,
  X,
} from 'lucide-react-native';
import {
  BankTransferDetails,
  getBankTransferDetails,
  getPaymentErrorMessage,
  MilestonePayResult,
  MilestoneProofResult,
  ProjectPaymentMilestone,
  validatePaymentProofFile,
} from '../../../../api/payments';
import { paymentGateway } from '../../../../api/paymentGateway';
import { pickDocument, PickedFile, pickImage } from '../../../../api/upload';
import { useMutation } from '../../../../hooks/useMutation';
import { formatDate } from '../../../../utils/format';
import StatusBanner from '../../../components/common/StatusBanner';

const GREEN = '#007E3E';
const GREEN_SOFT = '#E8F5E9';
const INK = '#141414';
const MUTED = '#787A76';
const BORDER = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

export interface MilestonePaymentModalProps {
  visible: boolean;
  milestone: ProjectPaymentMilestone | null;
  projectCode: string;
  bankDetails?: BankTransferDetails | null;
  onClose: () => void;
  onSuccess: (
    result: MilestonePayResult | MilestoneProofResult,
    mode: 'online' | 'offline',
  ) => void;
}

export default function MilestonePaymentModal({
  visible,
  milestone,
  projectCode,
  bankDetails: propBankDetails,
  onClose,
  onSuccess,
}: MilestonePaymentModalProps) {
  const [mode, setMode] = useState<'online' | 'offline'>('online');
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [bankDetails, setBankDetails] = useState<BankTransferDetails | null>(
    propBankDetails ?? null,
  );
  const [loadingBankDetails, setLoadingBankDetails] = useState(false);

  // Create Idempotency-Key when confirm sheet opens; reuse on retry; clear on close/success.
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (visible && milestone) {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = paymentGateway.createPaymentKey();
      }
      setMode('online');
      setSelectedFile(null);
      setReferenceNumber('');
      setNote('');
      setErrorMessage(null);
      setFileError(null);
      if (propBankDetails) {
        setBankDetails(propBankDetails);
      } else {
        setLoadingBankDetails(true);
        getBankTransferDetails()
          .then(details => {
            setBankDetails(details);
          })
          .catch(() => {})
          .finally(() => {
            setLoadingBankDetails(false);
          });
      }
    } else if (!visible) {
      idempotencyKeyRef.current = null;
    }
  }, [visible, milestone, propBankDetails]);

  const payMutation = useMutation<
    MilestonePayResult | MilestoneProofResult,
    {
      submitMode: 'online' | 'offline';
      milestoneId: string;
      key: string;
      file: PickedFile | null;
      refNo: string;
      noteText: string;
    }
  >(
    async vars => {
      if (vars.submitMode === 'online') {
        return paymentGateway.payMilestone(vars.milestoneId, {
          idempotencyKey: vars.key,
          file: vars.file,
        });
      }
      if (!vars.file) {
        throw new Error('Please attach payment proof (image or PDF up to 10 MB).');
      }
      return paymentGateway.submitOfflineProof(vars.milestoneId, {
        file: vars.file,
        idempotencyKey: vars.key,
        referenceNumber: vars.refNo.trim() || undefined,
        note: vars.noteText.trim() || undefined,
      });
    },
    {
      onSuccess: (res, vars) => {
        idempotencyKeyRef.current = null;
        setErrorMessage(null);
        onSuccess(res, vars.submitMode);
      },
      onError: err => {
        // Keep idempotencyKeyRef.current intact so Retry reuses the same Idempotency-Key.
        setErrorMessage(getPaymentErrorMessage(err));
      },
    },
  );

  const handleClose = () => {
    if (payMutation.loading) return;
    idempotencyKeyRef.current = null;
    onClose();
  };

  const handlePickDocument = async () => {
    if (payMutation.loading) return;
    setFileError(null);
    setErrorMessage(null);
    try {
      const picked = await pickDocument({ allowMultiple: false });
      if (picked.length > 0) {
        validatePaymentProofFile(picked[0]);
        setSelectedFile(picked[0]);
      }
    } catch (err) {
      const msg = getPaymentErrorMessage(err);
      setFileError(msg);
    }
  };

  const handlePickPhoto = async () => {
    if (payMutation.loading) return;
    setFileError(null);
    setErrorMessage(null);
    try {
      const picked = await pickImage({
        allowMultiple: false,
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (picked.length > 0) {
        validatePaymentProofFile(picked[0]);
        setSelectedFile(picked[0]);
      }
    } catch (err) {
      const msg = getPaymentErrorMessage(err);
      setFileError(msg);
    }
  };

  const handleSubmit = async () => {
    if (!milestone || payMutation.loading) return;
    setErrorMessage(null);
    setFileError(null);

    if (mode === 'offline' && !selectedFile) {
      setFileError('Please upload bank transfer proof (image or PDF, max 10 MB).');
      return;
    }

    if (selectedFile) {
      try {
        validatePaymentProofFile(selectedFile);
      } catch (err) {
        setFileError(getPaymentErrorMessage(err));
        return;
      }
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = paymentGateway.createPaymentKey();
    }

    await payMutation.mutate({
      submitMode: mode,
      milestoneId: milestone.milestoneId || milestone.id,
      key: idempotencyKeyRef.current,
      file: selectedFile,
      refNo: referenceNumber,
      noteText: note,
    });
  };

  if (!milestone) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={styles.sheetHeaderCopy}>
              <Text style={styles.sheetTitle}>Milestone Payment</Text>
              <Text style={styles.sheetSub} numberOfLines={1}>
                {projectCode ? `${projectCode} • ${milestone.title}` : milestone.title}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close payment sheet"
              disabled={payMutation.loading}
              onPress={handleClose}
              style={styles.closeBtn}
            >
              <X size={18} color={INK} strokeWidth={2.2} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {errorMessage ? (
              <StatusBanner
                message={errorMessage}
                variant="error"
                onDismiss={() => setErrorMessage(null)}
              />
            ) : null}

            {/* Summary Card */}
            <View style={styles.amountBox}>
              <View>
                <Text style={styles.amountCaption}>AMOUNT DUE</Text>
                <Text style={styles.amountValue}>{milestone.formattedAmount}</Text>
              </View>
              <View style={styles.amountMetaRight}>
                {milestone.percentage ? (
                  <Text style={styles.percentPill}>{milestone.percentage}</Text>
                ) : null}
                {milestone.dueDate ? (
                  <Text style={styles.dueDateText}>
                    Due: {formatDate(milestone.dueDate)}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Mode Switcher */}
            <View style={styles.modeRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pay Online"
                accessibilityState={{ selected: mode === 'online' }}
                disabled={payMutation.loading}
                onPress={() => {
                  setMode('online');
                  setErrorMessage(null);
                  setFileError(null);
                }}
                style={[styles.modePill, mode === 'online' && styles.modePillActive]}
              >
                <CreditCard
                  size={15}
                  color={mode === 'online' ? '#FFFFFF' : INK}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    styles.modePillText,
                    mode === 'online' && styles.modePillTextActive,
                  ]}
                >
                  Pay Online
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Offline Bank Proof"
                accessibilityState={{ selected: mode === 'offline' }}
                disabled={payMutation.loading}
                onPress={() => {
                  setMode('offline');
                  setErrorMessage(null);
                  setFileError(null);
                }}
                style={[styles.modePill, mode === 'offline' && styles.modePillActive]}
              >
                <Building2
                  size={15}
                  color={mode === 'offline' ? '#FFFFFF' : INK}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    styles.modePillText,
                    mode === 'offline' && styles.modePillTextActive,
                  ]}
                >
                  Bank Proof
                </Text>
              </Pressable>
            </View>

            {mode === 'offline' ? (
              <>
                <View style={styles.bankBox}>
                  <Text style={styles.bankHeading}>BANK TRANSFER DETAILS</Text>
                  {loadingBankDetails ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : bankDetails ? (
                    <View style={styles.bankRows}>
                      {bankDetails.accountName ? (
                        <Text style={styles.bankLine}>
                          Beneficiary: <Text style={styles.bankBold}>{bankDetails.accountName}</Text>
                        </Text>
                      ) : null}
                      {bankDetails.bankName ? (
                        <Text style={styles.bankLine}>
                          Bank: <Text style={styles.bankBold}>{bankDetails.bankName}</Text>
                          {bankDetails.branch ? ` (${bankDetails.branch})` : ''}
                        </Text>
                      ) : null}
                      {bankDetails.accountNumber ? (
                        <Text style={styles.bankLine}>
                          A/C No: <Text style={styles.bankBold}>{bankDetails.accountNumber}</Text>
                        </Text>
                      ) : null}
                      {bankDetails.ifscCode ? (
                        <Text style={styles.bankLine}>
                          IFSC: <Text style={styles.bankBold}>{bankDetails.ifscCode}</Text>
                        </Text>
                      ) : null}
                      {bankDetails.upiId ? (
                        <Text style={styles.bankLine}>
                          UPI ID: <Text style={styles.bankBold}>{bankDetails.upiId}</Text>
                        </Text>
                      ) : null}
                      {bankDetails.instructions ? (
                        <Text style={styles.bankNote}>{bankDetails.instructions}</Text>
                      ) : null}
                    </View>
                  ) : (
                    <Text style={styles.bankNote}>
                      Transfer the milestone amount to the official ZBE escrow account and upload your transfer receipt (image or PDF, max 10 MB) for finance verification.
                    </Text>
                  )}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>UTR / Reference Number (Optional)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. UTR1234567890"
                    placeholderTextColor={MUTED}
                    value={referenceNumber}
                    onChangeText={setReferenceNumber}
                    editable={!payMutation.loading}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Notes (Optional)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Bank transfer details or remarks"
                    placeholderTextColor={MUTED}
                    value={note}
                    onChangeText={setNote}
                    editable={!payMutation.loading}
                  />
                </View>
              </>
            ) : (
              <Text style={styles.onlineHint}>
                Payments are verified server-side and immediately recorded in your project schedule and invoices.
              </Text>
            )}

            {/* File Attachment (Required for offline, optional for online) */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                {mode === 'offline'
                  ? 'Upload Transfer Proof (Image/PDF, max 10 MB) *'
                  : 'Attach Receipt / Proof (Optional, Image/PDF max 10 MB)'}
              </Text>

              <View style={styles.pickerActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick proof image"
                  disabled={payMutation.loading}
                  onPress={handlePickPhoto}
                  style={styles.pickerBtn}
                >
                  <ImageIcon size={15} color={GREEN} strokeWidth={2} />
                  <Text style={styles.pickerBtnText}>Photo</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick proof PDF or file"
                  disabled={payMutation.loading}
                  onPress={handlePickDocument}
                  style={styles.pickerBtn}
                >
                  <Upload size={15} color={GREEN} strokeWidth={2} />
                  <Text style={styles.pickerBtnText}>PDF / File</Text>
                </Pressable>
              </View>

              {selectedFile ? (
                <View style={styles.selectedFileBox}>
                  <FileText size={16} color={GREEN} strokeWidth={2} />
                  <Text style={styles.selectedFileName} numberOfLines={1}>
                    {selectedFile.name}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove selected proof"
                    disabled={payMutation.loading}
                    onPress={() => setSelectedFile(null)}
                    hitSlop={8}
                  >
                    <X size={16} color={MUTED} />
                  </Pressable>
                </View>
              ) : null}

              {fileError ? <Text style={styles.errorText}>{fileError}</Text> : null}
            </View>
          </ScrollView>

          <View style={styles.sheetFooter}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                mode === 'online' ? 'Confirm Online Payment' : 'Submit Payment Proof'
              }
              accessibilityState={{
                disabled: payMutation.loading,
                busy: payMutation.loading,
              }}
              disabled={payMutation.loading}
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.submitBtn,
                payMutation.loading && styles.submitBtnDisabled,
                pressed && !payMutation.loading && styles.pressed,
              ]}
            >
              {payMutation.loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {mode === 'online'
                    ? `Pay ${milestone.formattedAmount}`
                    : 'Submit Bank Proof'}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  pressed: { opacity: 0.85 },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetHeaderCopy: {
    flex: 1,
    gap: 2,
    paddingRight: 12,
  },
  sheetTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 18,
    fontWeight: '700',
    color: INK,
  },
  sheetSub: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetScrollContent: {
    gap: 14,
    paddingBottom: 12,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    padding: 14,
  },
  amountCaption: {
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: MUTED,
  },
  amountValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 22,
    fontWeight: '700',
    color: GREEN,
    marginTop: 2,
  },
  amountMetaRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  percentPill: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    color: GREEN,
    backgroundColor: GREEN_SOFT,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dueDateText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modePill: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modePillActive: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  modePillText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
    color: INK,
  },
  modePillTextActive: {
    color: '#FFFFFF',
  },
  bankBox: {
    backgroundColor: '#F8FAF9',
    borderWidth: 1,
    borderColor: '#DCEBE2',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  bankHeading: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    color: GREEN,
    letterSpacing: 0.5,
  },
  bankRows: {
    gap: 3,
  },
  bankLine: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    color: '#3E3E3E',
  },
  bankBold: {
    fontWeight: '700',
    color: INK,
  },
  bankNote: {
    fontFamily: 'Manrope',
    fontSize: 12,
    lineHeight: 17,
    color: MUTED,
    marginTop: 2,
  },
  onlineHint: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    lineHeight: 18,
    color: MUTED,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: '#3E3E3E',
  },
  textInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 12,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: INK,
    backgroundColor: '#FFFFFF',
  },
  pickerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  pickerBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#F3FAF6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pickerBtnText: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '700',
    color: GREEN,
  },
  selectedFileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectedFileName: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 12.5,
    color: INK,
  },
  errorText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: '#B91C1C',
  },
  sheetFooter: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  submitBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitBtnText: {
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

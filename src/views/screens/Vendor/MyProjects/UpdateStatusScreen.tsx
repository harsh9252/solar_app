import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Camera,
  MoreHorizontal,
  SunMedium,
  Upload,
  ChevronRight,
  CheckCircle,
  FileText,
  X,
  CheckCircle2,
  HelpCircle,
  Check,
  Wallet,
} from 'lucide-react-native';
import {
  getProjectErrorMessage,
  mapProjectFieldErrors,
  MilestoneStatus,
  ProjectDetail,
  ProjectMilestone,
  updateMilestone,
} from '../../../../api/projects';
import {
  pickCamera,
  pickDocument,
  PickedFile,
  pickImage,
} from '../../../../api/upload';
import { useMutation } from '../../../../hooks/useMutation';
import { formatINR } from '../../../../utils/format';
import StatusBanner from '../../../components/common/StatusBanner';
import { ProjectItem } from './Ongoing';

const GREEN = '#007E3E';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});
const GREEN_LIGHT = '#E8F5E9';
const BG_GRAY = '#FAFAFA';
const CARD_BG = '#FFFFFF';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const BORDER_COLOR = '#EAEAEA';

export type UploadedDoc = {
  name: string;
  size?: number;
  uri: string;
  type: string;
};

export type UpdateStatusScreenProps = {
  project?: ProjectItem | null;
  projectCode?: string;
  milestone?: ProjectMilestone | null;
  initialStep?: 'upload' | 'paymentMode' | 'receipts' | 'allThreeCompleted';
  isMilestoneCompleted?: boolean;
  isAllThreeCompleted?: boolean;
  onBack?: () => void;
  onMarkAsCompleted?: (details?: {
    paymentType: 'full' | 'partial';
    remainingBalance: string;
    updatedProject?: ProjectDetail;
  }) => void;
  onContinue?: () => void;
  onNeedHelp?: () => void;
  onCheckRevenue?: () => void;
};

function formatFileSize(bytes?: number) {
  if (!bytes) return '1.8 MB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function ReceiptPreview() {
  return (
    <View style={styles.receiptCard}>
      <Text style={styles.receiptTitle}>Receipt</Text>

      <View style={styles.receiptTableHead}>
        <Text style={styles.receiptHeadColLeft}>Description</Text>
        <Text style={styles.receiptHeadColRight}>Amount</Text>
      </View>

      <View style={styles.receiptItemRow}>
        <Text style={styles.receiptItemDesc} numberOfLines={3}>
          Hello Mrs. Christy Brecueil congratulations to you you're such a lucky woman I want to inform you that you have been the winner of
        </Text>
        <View style={styles.receiptItemQtyAmount}>
          <Text style={styles.receiptItemQty}>x1</Text>
          <Text style={styles.receiptItemPrice}>$2,500,000.00</Text>
        </View>
      </View>

      <View style={styles.receiptItemRow}>
        <Text style={styles.receiptItemDesc} numberOfLines={2}>
          $2.5million as all you have to do now is to paid $500 for the receipt fee
        </Text>
        <View style={styles.receiptItemQtyAmount}>
          <Text style={styles.receiptItemQty}>x1</Text>
          <Text style={styles.receiptItemPrice}>$500.00</Text>
        </View>
      </View>

      <View style={styles.receiptDivider} />

      <View style={styles.receiptSummaryLine}>
        <Text style={styles.receiptSummaryLabel}>Subtotal:</Text>
        <Text style={styles.receiptSummaryValue}>$2,500,500.00</Text>
      </View>

      <View style={styles.receiptSummaryLine}>
        <Text style={styles.receiptSummaryLabel}>Tax (14%):</Text>
        <Text style={styles.receiptSummaryValue}>$350,070.00</Text>
      </View>

      <View style={styles.receiptSummaryLine}>
        <Text style={styles.receiptSummaryLabel}>Tax (0%):</Text>
        <Text style={styles.receiptSummaryValue}>$0.00</Text>
      </View>

      <View style={styles.receiptSummaryLine}>
        <Text style={styles.receiptTotalLabel}>Total</Text>
        <Text style={styles.receiptTotalValue}>$2,850,570.00</Text>
      </View>

      <Text style={styles.receiptOtherInfo}>Other info</Text>
    </View>
  );
}

export default function UpdateStatusScreen({
  project,
  projectCode,
  milestone,
  initialStep = 'upload',
  isMilestoneCompleted = false,
  isAllThreeCompleted = false,
  onBack,
  onMarkAsCompleted,
  onContinue,
  onNeedHelp,
  onCheckRevenue,
}: UpdateStatusScreenProps) {
  const insets = useSafeAreaInsets();
  const resolvedCode = projectCode || project?.code || project?.id || '';
  const resolvedMilestoneId = milestone?.id || 'm-1';

  const [currentStep, setCurrentStep] = useState<'upload' | 'paymentMode' | 'receipts' | 'allThreeCompleted'>(initialStep);
  const [targetStatus, setTargetStatus] = useState<MilestoneStatus>('completed');
  const [paymentType, setPaymentType] = useState<'full' | 'partial'>('partial');
  const [amount, setAmount] = useState('');
  const [amountFocused, setAmountFocused] = useState(false);
  const [errors, setErrors] = useState<{ amount?: string; doc?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [uploadedPhotos, setUploadedPhotos] = useState<PickedFile[]>([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const amountInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  const milestoneMutation = useMutation(
    async (vars: {
      status: MilestoneStatus;
      paymentType: 'full' | 'partial';
      receivedAmount?: string;
      photos: PickedFile[];
      files: PickedFile[];
    }) => {
      return updateMilestone(resolvedCode, resolvedMilestoneId, vars);
    },
    {
      onSuccess: updated => {
        setApiError(null);
        onMarkAsCompleted?.({
          paymentType,
          remainingBalance:
            paymentType === 'partial' && remainingBalanceNum > 0
              ? remainingBalanceStr
              : '',
          updatedProject: updated,
        });
      },
      onError: err => {
        const mapped = mapProjectFieldErrors(err);
        if (mapped.receivedAmount || mapped.amount) {
          setErrors(prev => ({
            ...prev,
            amount: mapped.receivedAmount || mapped.amount,
          }));
        }
        if (mapped.files || mapped.photos) {
          setErrors(prev => ({
            ...prev,
            doc: mapped.files || mapped.photos,
          }));
        }
        setApiError(getProjectErrorMessage(err));
      },
    },
  );

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', event => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    setCurrentStep(initialStep);
    if (initialStep === 'upload') {
      setPaymentType('partial');
      setAmount('');
      setUploadedDocs([]);
      setUploadedPhotos([]);
      setErrors({});
      setApiError(null);
    }
  }, [initialStep]);

  const title = project?.title || 'Solar Project';
  const subtitle = project?.subtitle || resolvedCode;
  const headerSubtitle = resolvedCode
    ? `${milestone?.title || 'Milestone'} • ID: ${resolvedCode}`
    : milestone?.title || 'Milestone Update';

  const milestoneTotalNum =
    typeof milestone?.amount === 'number' && milestone.amount > 0
      ? milestone.amount
      : typeof milestone?.amount === 'string' && Number(milestone.amount) > 0
        ? Number(milestone.amount)
        : 0;

  const getRemainingBalanceNum = () => {
    if (paymentType === 'full' || milestoneTotalNum <= 0) return 0;
    if (!amount.trim()) return 0;
    const num = parseInt(amount.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(num) && num > 0 && num < milestoneTotalNum) {
      return milestoneTotalNum - num;
    }
    return 0;
  };

  const remainingBalanceNum = getRemainingBalanceNum();
  const remainingBalanceStr = formatINR(remainingBalanceNum);

  const handleBack = () => {
    if (currentStep === 'allThreeCompleted') {
      onBack?.();
    } else if (currentStep === 'receipts') {
      if (!isMilestoneCompleted) {
        setCurrentStep('upload');
      } else {
        onBack?.();
      }
    } else if (currentStep === 'paymentMode' && !isMilestoneCompleted) {
      setCurrentStep('upload');
    } else {
      onBack?.();
    }
  };

  const swipeX = useRef(new Animated.Value(0)).current;
  const swipeTrackWidthRef = useRef(0);
  const handleMarkAsCompletedRef = useRef<() => void>(() => {});

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 4,
      onPanResponderMove: (_, gestureState) => {
        const maxSlide = Math.max(0, swipeTrackWidthRef.current - 52);
        const clamped = Math.min(Math.max(0, gestureState.dx), maxSlide);
        swipeX.setValue(clamped);
      },
      onPanResponderRelease: (_, gestureState) => {
        const maxSlide = Math.max(0, swipeTrackWidthRef.current - 52);
        const threshold = maxSlide > 0 ? maxSlide * 0.7 : 120;
        if (gestureState.dx >= threshold) {
          Animated.timing(swipeX, {
            toValue: maxSlide,
            duration: 140,
            useNativeDriver: true,
          }).start(() => {
            swipeX.setValue(0);
            handleMarkAsCompletedRef.current();
          });
        } else {
          Animated.spring(swipeX, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 6,
          }).start();
        }
      },
    }),
  ).current;

  const handleMarkAsCompleted = async () => {
    if (milestoneMutation.loading) return;
    setApiError(null);
    if (currentStep === 'upload') {
      const nextErrors: { amount?: string; doc?: string } = {};
      const numericAmount = parseInt(amount.replace(/[^0-9]/g, ''), 10);
      if (
        paymentType !== 'full' &&
        amount.trim() &&
        (isNaN(numericAmount) || numericAmount <= 0)
      ) {
        nextErrors.amount = 'Please enter a valid received amount';
      } else if (
        milestoneTotalNum > 0 &&
        !isNaN(numericAmount) &&
        numericAmount > milestoneTotalNum
      ) {
        nextErrors.amount = `Amount cannot exceed milestone amount (${formatINR(milestoneTotalNum)})`;
      }
      if (uploadedDocs.length === 0 && uploadedPhotos.length === 0) {
        nextErrors.doc = 'Please upload proof photo or document';
      }
      if (nextErrors.amount || nextErrors.doc) {
        setErrors(nextErrors);
        return;
      }
      setErrors({});
      if (resolvedCode && resolvedMilestoneId) {
        const filesPayload: PickedFile[] = uploadedDocs.map(d => ({
          uri: d.uri,
          name: d.name,
          type: d.type,
          size: d.size,
        }));
        await milestoneMutation.mutate({
          status: targetStatus,
          paymentType,
          receivedAmount: amount.trim() || undefined,
          photos: uploadedPhotos,
          files: filesPayload,
        });
        return;
      }
      setCurrentStep('receipts');
    } else {
      if (resolvedCode && resolvedMilestoneId) {
        const filesPayload: PickedFile[] = uploadedDocs.map(d => ({
          uri: d.uri,
          name: d.name,
          type: d.type,
          size: d.size,
        }));
        await milestoneMutation.mutate({
          status: targetStatus,
          paymentType,
          receivedAmount: amount.trim() || undefined,
          photos: uploadedPhotos,
          files: filesPayload,
        });
        return;
      }
      onMarkAsCompleted?.({
        paymentType,
        remainingBalance:
          paymentType === 'partial' && remainingBalanceNum > 0
            ? remainingBalanceStr
            : '',
      });
    }
  };

  const handlePickFiles = async () => {
    try {
      const results = await pickDocument({ allowMultiple: true });
      if (results.length > 0) {
        const docs: UploadedDoc[] = [];
        const imgs: PickedFile[] = [];
        for (const f of results) {
          if (f.type.startsWith('image/')) {
            imgs.push(f);
          } else {
            docs.push({
              name: f.name,
              size: f.size,
              uri: f.uri,
              type: f.type,
            });
          }
        }
        if (docs.length > 0) {
          setUploadedDocs(prev => [...prev, ...docs]);
        }
        if (imgs.length > 0) {
          setUploadedPhotos(prev => [...prev, ...imgs]);
        }
        setErrors(prev => ({ ...prev, doc: undefined }));
      }
    } catch (err) {
      setApiError(getProjectErrorMessage(err));
    }
  };

  const handlePickCameraProof = async () => {
    try {
      const picked = await pickCamera({
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (picked.length > 0) {
        setUploadedPhotos(prev => [...prev, ...picked]);
        setErrors(prev => ({ ...prev, doc: undefined }));
      }
    } catch (err) {
      setApiError(getProjectErrorMessage(err));
    }
  };

  const handlePickPhotoProof = async () => {
    try {
      const picked = await pickImage({
        allowMultiple: true,
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (picked.length > 0) {
        setUploadedPhotos(prev => [...prev, ...picked]);
        setErrors(prev => ({ ...prev, doc: undefined }));
      }
    } catch (err) {
      setApiError(getProjectErrorMessage(err));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back arrow, Title + Subtitle, Three dots menu)
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={10}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Update Status
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {headerSubtitle}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Options"
          onPress={() => setMenuVisible(true)}
          style={styles.menuButton}
          hitSlop={10}
        >
          <MoreHorizontal size={22} color={TEXT_DARK} strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* ==================================================================
          2. SCROLLABLE CONTENT
         ================================================================== */}
      <KeyboardAvoidingView
        style={styles.scrollView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 90, 110) + androidKeyboardHeight },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {apiError ? (
            <StatusBanner
              message={apiError}
              variant="error"
              onDismiss={() => setApiError(null)}
            />
          ) : null}

          {/* ----------------------------------------------------------------
              CARD 1: PROJECT OVERVIEW
             ---------------------------------------------------------------- */}
          <View style={[styles.card, styles.overviewCard]}>
            <Text style={[styles.cardHeaderTitle, styles.overviewHeaderTitle]}>PROJECT OVERVIEW</Text>

          <View style={styles.projectOverviewRow}>
            <View style={styles.sunIconBox}>
              <SunMedium size={24} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.projectInfoCol}>
              <Text style={styles.projectTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.projectSubtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            </View>
          </View>
        </View>

        {/* ----------------------------------------------------------------
            CONDITIONAL CARDS:
            Step 'paymentMode' -> Screen shown after Advance error msg (Payment Mode: ZBE First + Milestone Payment Amount)
            Step 'receipts' -> show Receipt previews + Need Help (shown before Milestone Completed)
            Step 'upload' -> show Add Payment Details + Upload Box
           ---------------------------------------------------------------- */}
        {currentStep === 'paymentMode' || currentStep === 'allThreeCompleted' ? (
          <>
            {/* ----------------------------------------------------------------
                CARD 2: PAYMENT MODE
               ---------------------------------------------------------------- */}
            <View
              style={[
                styles.card,
                currentStep === 'allThreeCompleted' || isAllThreeCompleted
                  ? styles.paymentModeCompactCard
                  : styles.paymentModeCard,
              ]}
            >
              <Text style={[styles.cardHeaderTitle, styles.overviewHeaderTitle]}>PAYMENT MODE</Text>

              <View style={styles.paymentModeRow}>
                <View style={styles.modeCheckCircle}>
                  <Check size={14} color="#FFFFFF" strokeWidth={3.2} />
                </View>
                <View style={styles.modeTextContainer}>
                  <Text style={styles.modeTitle}>ZBE First</Text>
                  <Text style={styles.modeSubtitle}>
                    Amount has been received in your bank account.
                  </Text>
                </View>
              </View>

              {/* Check Revenue Button - hidden on allThreeCompleted screen */}
              {currentStep !== 'allThreeCompleted' && !isAllThreeCompleted && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Check Revenue"
                  onPress={onCheckRevenue}
                  style={({ pressed }) => [
                    styles.checkRevenueBtn,
                    pressed && styles.checkRevenueBtnPressed,
                  ]}
                >
                  <View style={styles.checkRevenueLeft}>
                    <Wallet size={16} color="#FFFFFF" strokeWidth={2.2} />
                    <Text style={styles.checkRevenueText}>Check Revenue</Text>
                  </View>
                  <ChevronRight size={16} color="#FFFFFF" strokeWidth={2.4} />
                </Pressable>
              )}
            </View>

            {/* ----------------------------------------------------------------
                CARD 3: MILESTONE PAYMENT AMOUNT
               ---------------------------------------------------------------- */}
            <View style={[styles.card, styles.milestoneAmountCard]}>
              <Text style={[styles.cardHeaderTitle, styles.overviewHeaderTitle]}>MILESTONE PAYMENT AMOUNT</Text>

              <View style={styles.milestoneAmountRow}>
                <View style={styles.modeCheckCircle}>
                  <Check size={14} color="#FFFFFF" strokeWidth={3.2} />
                </View>
                <View style={styles.modeTextContainer}>
                  <Text style={styles.milestoneAmountTitle}>
                    {milestone?.formattedAmount || '—'}
                  </Text>
                  <Text style={styles.milestoneAmountSubtitle}>
                    {milestone
                      ? `${milestone.title}${milestone.percentage ? ` • ${milestone.percentage}` : ''}`
                      : 'Milestone'}
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : currentStep === 'receipts' ? (
          <View style={styles.card}>
            <Text style={styles.cardHeaderTitle}>PAYMENT DOCUMENT & IMAGES</Text>

            {/* 2 Receipts Preview Side-by-Side */}
            <View style={styles.receiptsRow}>
              <ReceiptPreview />
              <ReceiptPreview />
            </View>

            {/* Didn't receive payment? Need Help? Button */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Didn't receive payment? Need Help?"
              onPress={onNeedHelp}
              style={({ pressed }) => [
                styles.needHelpBtn,
                pressed && styles.needHelpBtnPressed,
              ]}
            >
              <HelpCircle size={18} color="#3E3E3E" strokeWidth={2.2} />
              <Text style={styles.needHelpText}>
                Didn't receive payment?{' '}
                <Text style={styles.needHelpBold}>Need Help?</Text>
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* ----------------------------------------------------------------
                CARD 2: ADD PAYMENT DETAILS
               ---------------------------------------------------------------- */}
            <View style={[styles.card, styles.addPaymentCard]}>
              <Text style={styles.cardHeaderTitle}>MILESTONE STATUS & PAYMENT</Text>

              <View style={styles.toggleRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="In Progress status"
                  onPress={() => setTargetStatus('in_progress')}
                  style={[
                    styles.togglePill,
                    targetStatus === 'in_progress' && styles.togglePillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.togglePillText,
                      targetStatus === 'in_progress' && styles.togglePillTextActive,
                    ]}
                  >
                    In Progress
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Completed status"
                  onPress={() => setTargetStatus('completed')}
                  style={[
                    styles.togglePill,
                    targetStatus === 'completed' && styles.togglePillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.togglePillText,
                      targetStatus === 'completed' && styles.togglePillTextActive,
                    ]}
                  >
                    Completed
                  </Text>
                </Pressable>
              </View>

              {/* Segmented Switcher: Full / Partial */}
              <View style={styles.toggleRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Full payment"
                  onPress={() => {
                    setPaymentType('full');
                    if (milestoneTotalNum > 0) {
                      setAmount(String(milestoneTotalNum));
                    }
                    if (errors.amount) {
                      setErrors(prev => ({ ...prev, amount: undefined }));
                    }
                  }}
                  style={[
                    styles.togglePill,
                    paymentType === 'full' && styles.togglePillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.togglePillText,
                      paymentType === 'full' && styles.togglePillTextActive,
                    ]}
                  >
                    Full
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Partial payment"
                  onPress={() => {
                    setPaymentType('partial');
                    if (milestoneTotalNum > 0 && amount === String(milestoneTotalNum)) {
                      setAmount('');
                    }
                  }}
                  style={[
                    styles.togglePill,
                    paymentType === 'partial' && styles.togglePillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.togglePillText,
                      paymentType === 'partial' && styles.togglePillTextActive,
                    ]}
                  >
                    Partial
                  </Text>
                </Pressable>
              </View>

              {/* Amount Input */}
              <Pressable
                onPress={() => {
                  setAmountFocused(true);
                  amountInputRef.current?.focus();
                }}
                style={[
                  styles.inputContainer,
                  amountFocused && styles.inputContainerFocused,
                  Boolean(errors.amount) && styles.frameError,
                ]}
              >
                <Text style={styles.rupeeSymbol}>₹</Text>
                <TextInput
                  ref={amountInputRef}
                  style={styles.textInput}
                  placeholder="Enter Received Amount"
                  placeholderTextColor="#8E8E8E"
                  keyboardType="numeric"
                  editable={paymentType !== 'full'}
                  value={amount}
                  onFocus={() => setAmountFocused(true)}
                  onBlur={() => setAmountFocused(false)}
                  onChangeText={text => {
                    setAmount(text);
                    if (errors.amount) {
                      setErrors(prev => ({ ...prev, amount: undefined }));
                    }
                  }}
                />
              </Pressable>
              {errors.amount ? <Text style={styles.errorText}>{errors.amount}</Text> : null}

              {/* Balance Remaining Caption */}
              <Text
                style={[
                  styles.balanceText,
                  remainingBalanceNum > 0 && styles.balanceTextRed,
                ]}
              >
                ~BALANCE REMAINING: {remainingBalanceNum > 0 ? remainingBalanceStr : '₹0'}
              </Text>
            </View>

            {/* ----------------------------------------------------------------
                CARD 3: PAYMENT DOCUMENT & IMAGES
               ---------------------------------------------------------------- */}
            <View style={[styles.card, styles.uploadDocCard]}>
              <Text style={styles.cardHeaderTitle}>PROOF PHOTOS & DOCUMENTS</Text>

              <View style={styles.proofPickerRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Take proof photo"
                  onPress={handlePickCameraProof}
                  style={styles.proofPickerBtn}
                >
                  <Camera size={15} color={GREEN} strokeWidth={2.2} />
                  <Text style={styles.proofPickerText}>Camera</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pick proof photos"
                  onPress={handlePickPhotoProof}
                  style={styles.proofPickerBtn}
                >
                  <Upload size={15} color={GREEN} strokeWidth={2.2} />
                  <Text style={styles.proofPickerText}>Photos</Text>
                </Pressable>
              </View>

              {/* Dashed Upload Box */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tap to upload payment documents"
                onPress={() => {
                  Keyboard.dismiss();
                  setAmountFocused(false);
                  handlePickFiles();
                }}
                style={({ pressed }) => [
                  styles.uploadBox,
                  pressed && styles.uploadBoxPressed,
                  Boolean(errors.doc) && styles.frameError,
                ]}
              >
                {uploadedDocs.length > 0 || uploadedPhotos.length > 0 ? (
                  <View style={styles.uploadedDocContent}>
                    <View style={styles.uploadedDocHeaderRow}>
                      <View style={styles.uploadedFileIconBox}>
                        <FileText size={22} color={GREEN} strokeWidth={2.2} />
                      </View>
                      <Pressable
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Remove document"
                        onPress={(e) => {
                          e.stopPropagation();
                          setUploadedDocs([]);
                          setUploadedPhotos([]);
                        }}
                        style={styles.removeDocBtn}
                      >
                        <X size={15} color="#787A76" strokeWidth={2.4} />
                      </Pressable>
                    </View>

                    <Text style={styles.uploadedFileName} numberOfLines={1}>
                      {uploadedDocs[0]?.name || uploadedPhotos[0]?.name || 'Attached proof'}
                    </Text>
                    <View style={styles.uploadedSuccessRow}>
                      <CheckCircle2 size={13} color={GREEN} strokeWidth={2.4} />
                      <Text style={styles.uploadedSuccessText}>
                        {`${uploadedPhotos.length} photo(s), ${uploadedDocs.length} doc(s)`}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <>
                    <View style={styles.uploadIconCircle}>
                      <Upload size={20} color={GREEN} strokeWidth={2.2} />
                    </View>
                    <Text style={styles.uploadTitle}>Tap to upload</Text>
                    <Text style={styles.uploadSubtitle}>
                      Supports PDF, JPG, PNG up to 10MB
                    </Text>
                  </>
                )}
              </Pressable>
              {errors.doc ? <Text style={styles.errorText}>{errors.doc}</Text> : null}
            </View>
          </>
        )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ==================================================================
          3. FIXED BOTTOM BUTTON
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 16) },
        ]}
      >
        {currentStep === 'allThreeCompleted' || isAllThreeCompleted ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue"
            onPress={onContinue || handleMarkAsCompleted}
            style={({ pressed }) => [
              styles.continueBtn,
              pressed && styles.continueBtnPressed,
            ]}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
          </Pressable>
        ) : (
          <View
            accessibilityLabel={
              targetStatus === 'in_progress'
                ? 'Swipe right to Mark In Progress'
                : 'Swipe right to Mark As Completed'
            }
            onLayout={(e) => {
              swipeTrackWidthRef.current = e.nativeEvent.layout.width;
              handleMarkAsCompletedRef.current = handleMarkAsCompleted;
            }}
            style={[
              styles.markCompletedBtn,
              milestoneMutation.loading && styles.submitDisabled,
            ]}
          >
            <Animated.View
              {...(milestoneMutation.loading ? {} : panResponder.panHandlers)}
              style={[
                styles.markCompletedIconCircle,
                { transform: [{ translateX: swipeX }] },
              ]}
            >
              {milestoneMutation.loading ? (
                <ActivityIndicator size="small" color={GREEN} />
              ) : (
                <ChevronRight size={22} color="#1E7D32" strokeWidth={2.8} />
              )}
            </Animated.View>
            <Pressable
              accessibilityRole="button"
              disabled={milestoneMutation.loading}
              onPress={handleMarkAsCompleted}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <Text style={styles.markCompletedText}>
                {milestoneMutation.loading
                  ? 'Updating...'
                  : targetStatus === 'in_progress'
                    ? 'Mark In Progress'
                    : 'Mark As Completed'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* ==================================================================
          OPTIONS MENU MODAL (Three dots)
         ================================================================== */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.modalMenuCard}>
            <View style={styles.modalMenuHandle} />
            <Text style={styles.modalMenuHeading}>Options</Text>

            <Pressable
              style={styles.modalMenuItem}
              onPress={() => {
                setMenuVisible(false);
                onBack?.();
              }}
            >
              <ArrowLeft size={18} color={TEXT_DARK} />
              <Text style={styles.modalMenuItemText}>Back to Project</Text>
            </Pressable>

            <Pressable
              style={[styles.modalMenuItem, { borderBottomWidth: 0 }]}
              onPress={() => {
                setMenuVisible(false);
                onNeedHelp?.();
              }}
            >
              <CheckCircle size={18} color={GREEN} />
              <Text style={[styles.modalMenuItemText, { color: GREEN }]}>
                Help & Support
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG_GRAY,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    lineHeight: 20,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ScrollView */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },

  /* Cards */
  card: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  overviewCard: {
    minHeight: 118,
    gap: 14,
  },
  paymentModeCard: {
    minHeight: 165,
    gap: 14,
  },
  paymentModeCompactCard: {
    minHeight: 105,
    gap: 14,
  },
  milestoneAmountCard: {
    gap: 14,
  },
  addPaymentCard: {
    minHeight: 187,
  },
  uploadDocCard: {
    minHeight: 212,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 12,
    color: '#787A76',
    letterSpacing: 0.5,
    marginBottom: 14,
    includeFontPadding: false,
  },
  overviewHeaderTitle: {
    marginBottom: 0,
  },

  /* Project Overview */
  projectOverviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sunIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectInfoCol: {
    flex: 1,
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  projectSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 3,
  },

  /* Payment Mode Card (ZBE First) */
  paymentModeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  modeCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007E3E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  modeTextContainer: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#141414',
    includeFontPadding: false,
  },
  modeSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    lineHeight: 14,
    letterSpacing: 0,
    color: '#787A76',
    marginTop: 4,
    includeFontPadding: false,
  },
  checkRevenueBtn: {
    height: 36,
    borderRadius: 100,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  checkRevenueBtnPressed: {
    opacity: 0.88,
  },
  checkRevenueLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkRevenueText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#FFFFFF',
    marginLeft: 8,
  },

  /* Milestone Payment Amount */
  milestoneAmountRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 2,
    marginBottom: 4,
  },
  milestoneAmountTitle: {
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#141414',
    includeFontPadding: false,
  },
  milestoneAmountSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: '#787A76',
    marginTop: 4,
  },

  /* Toggle Pills */
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 14,
  },
  togglePill: {
    width: 151,
    height: 35,
    borderRadius: 52,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePillActive: {
    borderRadius: 100,
    backgroundColor: GREEN,
    borderColor: GREEN,
    borderWidth: 0,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  togglePillText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    lineHeight: 14,
    letterSpacing: 0,
    textTransform: 'capitalize',
    includeFontPadding: false,
  },
  togglePillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* Input */
  inputContainer: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  inputContainerFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  frameError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#EF4444',
    marginTop: 6,
  },
  rupeeSymbol: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    padding: 0,
  },
  balanceText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    letterSpacing: 0.3,
    marginTop: 12,
    textAlign: 'center',
  },
  balanceTextRed: {
    color: '#E53935',
  },

  /* Dashed Upload Box */
  uploadBox: {
    width: 306,
    height: 146,
    alignSelf: 'center',
    borderWidth: 1.5,
    borderColor: '#1B7A3D',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F8F5',
  },
  uploadBoxPressed: {
    opacity: 0.85,
  },
  proofPickerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  proofPickerBtn: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CFE5D8',
    backgroundColor: '#F0F9F4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  proofPickerText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12.5,
    color: GREEN,
  },
  submitDisabled: {
    opacity: 0.65,
  },
  uploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#DDE2DC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },
  uploadSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
  },
  uploadedDocContent: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadedDocHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    position: 'relative',
    marginBottom: 6,
  },
  uploadedFileIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeDocBtn: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  uploadedFileName: {
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    textAlign: 'center',
    marginBottom: 3,
    paddingHorizontal: 8,
  },
  uploadedSuccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  uploadedSuccessText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: GREEN,
  },

  /* Receipts Preview in Updated State (media_1795694771044_e2a0fc17.png) */
  receiptsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  receiptCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  receiptTitle: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: 'Manrope',
    color: '#141414',
    marginBottom: 6,
  },
  receiptTableHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: 6,
  },
  receiptHeadColLeft: {
    fontSize: 8.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#787A76',
  },
  receiptHeadColRight: {
    fontSize: 8.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#787A76',
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 5,
    gap: 4,
  },
  receiptItemDesc: {
    flex: 1,
    fontSize: 7.5,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: '#444444',
    lineHeight: 10,
  },
  receiptItemQtyAmount: {
    alignItems: 'flex-end',
  },
  receiptItemQty: {
    fontSize: 7,
    fontWeight: '400',
    color: '#888888',
  },
  receiptItemPrice: {
    fontSize: 7.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#141414',
  },
  receiptDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 4,
  },
  receiptSummaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  receiptSummaryLabel: {
    fontSize: 7.5,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: '#666666',
  },
  receiptSummaryValue: {
    fontSize: 7.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#141414',
  },
  receiptTotalLabel: {
    fontSize: 8,
    fontWeight: '800',
    fontFamily: 'Manrope',
    color: '#0066CC',
    marginTop: 2,
  },
  receiptTotalValue: {
    fontSize: 8,
    fontWeight: '800',
    fontFamily: 'Manrope',
    color: '#0066CC',
    marginTop: 2,
  },
  receiptOtherInfo: {
    fontSize: 7.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#666666',
    marginTop: 6,
  },
  needHelpBtn: {
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F4F5F2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  needHelpBtnPressed: {
    opacity: 0.85,
  },
  needHelpText: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: '#3E3E3E',
  },
  needHelpBold: {
    fontWeight: '700',
    color: '#141414',
  },

  /* Bottom Bar */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  markCompletedBtn: {
    width: 335,
    maxWidth: '100%',
    height: 56,
    borderRadius: 30,
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    paddingRight: 16,
  },
  markCompletedBtnPressed: {
    opacity: 0.88,
  },
  markCompletedIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  markCompletedText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 24,
    letterSpacing: 0,
    color: '#1E7D32',
    textAlign: 'center',
    marginRight: 44, // Perfectly balances the 44px left circle icon
    includeFontPadding: false,
  },
  continueBtn: {
    width: '100%',
    maxWidth: 342,
    height: 48,
    borderRadius: 200,
    backgroundColor: '#007E3E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueBtnPressed: {
    opacity: 0.88,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Manrope',
    textAlign: 'center',
    includeFontPadding: false,
  },

  /* Modal Menu */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalMenuCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  modalMenuHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalMenuHeading: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    marginBottom: 12,
  },
  modalMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  modalMenuItemText: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },
});

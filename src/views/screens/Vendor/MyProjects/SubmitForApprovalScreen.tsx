import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  Upload,
} from 'lucide-react-native';
import {
  getProjectErrorMessage,
  ProjectDetail,
  uploadProjectDocuments,
} from '../../../../api/projects';
import { pickDocument } from '../../../../api/upload';
import { useMutation } from '../../../../hooks/useMutation';
import StatusBanner from '../../../components/common/StatusBanner';

const GREEN = '#007E3E';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const CARD_BG = '#FFFFFF';
const SCREEN_BG = '#FAFAFA';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface SubmitForApprovalScreenProps {
  projectCode?: string;
  onBack?: () => void;
  onNo?: () => void;
  onYesContinue?: () => void;
  onUploadDocuments?: () => void;
  onUploaded?: (updated: ProjectDetail) => void;
}

export default function SubmitForApprovalScreen({
  projectCode,
  onBack,
  onNo,
  onYesContinue,
  onUploadDocuments,
  onUploaded,
}: SubmitForApprovalScreenProps) {
  const insets = useSafeAreaInsets();
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadMutation = useMutation(
    (payload: { photos: Awaited<ReturnType<typeof pickDocument>>; files: Awaited<ReturnType<typeof pickDocument>> }) =>
      uploadProjectDocuments(projectCode || '', payload),
    {
      onSuccess: updated => {
        setUploadError(null);
        setUploadMsg('Documents uploaded successfully.');
        onUploaded?.(updated);
      },
      onError: err => {
        setUploadError(getProjectErrorMessage(err));
      },
    },
  );

  const handleUploadPress = async () => {
    onUploadDocuments?.();
    if (!projectCode || uploadMutation.loading) return;
    setUploadError(null);
    setUploadMsg(null);
    try {
      const picked = await pickDocument({ allowMultiple: true });
      if (picked.length > 0) {
        const photos = picked.filter(f => f.type.startsWith('image/'));
        const files = picked.filter(f => !f.type.startsWith('image/'));
        await uploadMutation.mutate({ photos, files });
      }
    } catch (err) {
      setUploadError(getProjectErrorMessage(err));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header with Circle Back Arrow */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack || onNo}
          style={({ pressed }) => [
            styles.circleBackBtn,
            pressed && styles.circleBackBtnPressed,
          ]}
          hitSlop={8}
        >
          <ArrowLeft size={18} color={TEXT_DARK} strokeWidth={2.4} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 90, 100) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Subtitle */}
        <Text style={styles.title}>Ready to{'\n'}Submit for Approval?</Text>
        <Text style={styles.subtitle}>
          Please confirm the project is ready for customer inspection.
        </Text>

        {/* ----------------------------------------------------------------
            CARD 1: BEFORE YOU CONTINUE
           ---------------------------------------------------------------- */}
        <View style={[styles.card, styles.beforeContinueCard]}>
          <Text style={styles.cardSectionLabel}>BEFORE YOU CONTINUE</Text>

          {/* Item 1 */}
          <View style={styles.checkItemRow}>
            <View style={styles.greenCheckCircle}>
              <Check size={13} color="#FFFFFF" strokeWidth={3.4} />
            </View>
            <View style={styles.checkItemContent}>
              <Text style={styles.checkItemTitle}>Installation is complete</Text>
              <Text style={styles.checkItemDesc}>
                All agreed work has been completed.
              </Text>
            </View>
          </View>

          {/* Item 2 */}
          <View style={styles.checkItemRow}>
            <View style={styles.greenCheckCircle}>
              <Check size={13} color="#FFFFFF" strokeWidth={3.4} />
            </View>
            <View style={styles.checkItemContent}>
              <Text style={styles.checkItemTitle}>
                Installation photos uploaded
              </Text>
              <Text style={styles.checkItemDesc}>
                Photos clearly show the completed installation.
              </Text>
            </View>
          </View>

          {/* Item 3 */}
          <View style={[styles.checkItemRow, { marginBottom: 0 }]}>
            <View style={styles.greenCheckCircle}>
              <Check size={13} color="#FFFFFF" strokeWidth={3.4} />
            </View>
            <View style={styles.checkItemContent}>
              <Text style={styles.checkItemTitle}>Required documents shared</Text>
              <Text style={styles.checkItemDesc}>
                Warranty and project documents are uploaded.
              </Text>
            </View>
          </View>
        </View>

        {/* ----------------------------------------------------------------
            CARD 2: DOCUMENTS SHARED
           ---------------------------------------------------------------- */}
        <View style={[styles.card, styles.documentsSharedCard]}>
          <Text style={styles.cardSectionLabel}>DOCUMENTS SHARED</Text>

          {/* Tags / Chips wrap */}
          <View style={styles.tagsWrapRow}>
            <View style={styles.tagPill}>
              <Text style={styles.tagPillText}>Solar Warranty</Text>
            </View>
            <View style={styles.tagPill}>
              <Text style={styles.tagPillText}>Installation Photos</Text>
            </View>
            <View style={styles.tagPill}>
              <Text style={styles.tagPillText}>Inverter Warranty</Text>
            </View>
            <View style={styles.tagPill}>
              <Text style={styles.tagPillText}>Other</Text>
            </View>
          </View>

          {uploadError ? (
            <StatusBanner
              message={uploadError}
              variant="error"
              onDismiss={() => setUploadError(null)}
            />
          ) : null}
          {uploadMsg ? (
            <StatusBanner
              message={uploadMsg}
              variant="success"
              onDismiss={() => setUploadMsg(null)}
            />
          ) : null}

          {/* Upload Photo & Documents Button */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Upload Photo & Documents"
            disabled={uploadMutation.loading}
            onPress={handleUploadPress}
            style={({ pressed }) => [
              styles.uploadDocsBtn,
              pressed && styles.uploadDocsBtnPressed,
            ]}
          >
            {uploadMutation.loading ? (
              <ActivityIndicator size="small" color={GREEN} />
            ) : (
              <>
                <Upload size={16} color={GREEN} strokeWidth={2.4} />
                <Text style={styles.uploadDocsBtnText}>Upload Photo & Documents</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* ----------------------------------------------------------------
            CARD 3: NOTICE / CUSTOMER INSPECTION
           ---------------------------------------------------------------- */}
        <View style={[styles.card, styles.reviewNoticeCard]}>
          <Text style={styles.noticeHeading}>
            CUSTOMER WILL BE ASKED TO INSPECT THE INSTALLATION.
          </Text>
          <Text style={styles.noticeBody}>
            After approval, the project can proceed to final completion and payment.
          </Text>
        </View>
      </ScrollView>

      {/* ==================================================================
          FIXED BOTTOM BAR: No / Yes, Continue Buttons
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 16) },
        ]}
      >
        {/* No button */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="No"
          onPress={onNo || onBack}
          style={({ pressed }) => [
            styles.noBtn,
            pressed && styles.noBtnPressed,
          ]}
        >
          <Text style={styles.noBtnText}>No</Text>
        </Pressable>

        {/* Yes, Continue button */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yes, Continue"
          onPress={onYesContinue}
          style={({ pressed }) => [
            styles.yesBtn,
            pressed && styles.yesBtnPressed,
          ]}
        >
          <Text style={styles.yesBtnText}>Yes, Continue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  circleBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBackBtnPressed: {
    opacity: 0.75,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontFamily: BRICOLAGE_BOLD_FONT,
    color: TEXT_DARK,
    lineHeight: 33,
    includeFontPadding: false,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Instrument Sans',
    color: TEXT_MUTED,
    marginTop: 8,
    lineHeight: 14,
    letterSpacing: 0,
  },
  card: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginTop: 16,
    gap: 14,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  beforeContinueCard: {
    minHeight: 228,
  },
  documentsSharedCard: {
    minHeight: 178,
  },
  reviewNoticeCard: {
    minHeight: 116,
  },
  cardSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 12,
    color: TEXT_MUTED,
    letterSpacing: 0.5,
    includeFontPadding: false,
  },
  checkItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  greenCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
    marginRight: 12,
  },
  checkItemContent: {
    flex: 1,
  },
  checkItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  checkItemDesc: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 3,
    lineHeight: 16.8,
    letterSpacing: 0,
  },
  tagsWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagPillText: {
    fontSize: 11,
    fontWeight: '500',
    fontFamily: 'Manrope',
    lineHeight: 11,
    letterSpacing: 0,
    color: '#374151',
    includeFontPadding: false,
  },
  uploadDocsBtn: {
    width: 302,
    maxWidth: '100%',
    height: 42,
    alignSelf: 'center',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#007E3E1A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadDocsBtnPressed: {
    opacity: 0.85,
  },
  uploadDocsBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: 0,
    color: GREEN,
    includeFontPadding: false,
  },
  noticeHeading: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 14,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: '#141414',
    includeFontPadding: false,
  },
  noticeBody: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: '#787A76',
    lineHeight: 16.8,
    letterSpacing: 0,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noBtn: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noBtnPressed: {
    backgroundColor: '#F8F9FA',
  },
  noBtnText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
  },
  yesBtn: {
    flex: 2,
    height: 54,
    borderRadius: 27,
    backgroundColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yesBtnPressed: {
    opacity: 0.9,
  },
  yesBtnText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#FFFFFF',
  },
});

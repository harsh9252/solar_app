import React, { useCallback, useEffect, useState } from 'react';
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
  TextInput,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Copy,
  Download,
  FileText,
  Home,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  Pencil,
  Send,
  StickyNote,
  Trash2,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { downloadFile } from '../../../../api/files';
import {
  downloadProjectAgreement,
  getProjectDetail,
  getProjectErrorMessage,
  getVendorProjectDetail,
  ProjectDetail,
} from '../../../../api/projects';
import {
  addRequirementNote,
  deleteRequirementFile,
  duplicateRequirement,
  formatSolutionTypesLabel,
  getRequirementActionErrorMessage,
  getRequirementDetail,
  isRequirementCancellable,
  isRequirementEditable,
  RequirementDetail,
  RequirementFile,
} from '../../../../api/requirements';
import { useSettings } from '../../../../controllers/SettingsContext';
import { formatDate, formatINR } from '../../../../utils/format';
import { getStatusStyle } from '../../../../utils/statusMap';
import AuthImage from '../../../components/common/AuthImage';
import ConfirmModal from '../../../components/common/ConfirmModal';
import StatusBanner from '../../../components/common/StatusBanner';
import ProjectMoreSheet from './ProjectMoreSheet';
import RaiseDisputeScreen from './RaiseDisputeScreen';

const GREEN = '#007E3E';
const INK_TITLE = '#3E3E3E';
const MUTED = '#787A76';
const ICON_BG = '#E8F5E9';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const MANROPE_REGULAR_FONT = Platform.select({
  android: 'Manrope-Regular',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_FONT = Platform.select({
  android: 'Manrope-Bold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type ProjectDetailsScreenProps = {
  requirementId?: string;
  projectCode?: string;
  isVendor?: boolean;
  onBack?: () => void;
  onEdit?: (detail: RequirementDetail) => void;
  onDuplicate?: (cloned: RequirementDetail) => void;
  onViewBids?: (detail: RequirementDetail) => void;
  onCancelProject?: (detail?: RequirementDetail) => void;
  onRaiseDispute?: () => void;
  onNeedHelp?: () => void;
  title?: string;
  subtitle?: string;
};

function isImageAttachment(file: RequirementFile): boolean {
  if (file.mimeType?.startsWith('image/') || file.type?.startsWith('image/')) {
    return true;
  }
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp')
  );
}

export default function ProjectDetailsScreen({
  requirementId,
  projectCode,
  isVendor = false,
  onBack,
  onEdit,
  onDuplicate,
  onViewBids,
  onCancelProject,
  onRaiseDispute,
  onNeedHelp,
  title = 'Project Details',
  subtitle = '',
}: ProjectDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const { capacity_estimation_fee } = useSettings();
  const [detail, setDetail] = useState<RequirementDetail | null>(null);
  const [projectDetail, setProjectDetail] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(
    Boolean(requirementId || projectCode),
  );
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<RequirementFile | null>(
    null,
  );
  const [deletingFile, setDeletingFile] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (isRefresh = false, signal?: AbortSignal) => {
      if (!requirementId && !projectCode) {
        setLoading(false);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        if (projectCode && !requirementId) {
          const res = isVendor
            ? await getVendorProjectDetail(projectCode, signal)
            : await getProjectDetail(projectCode, signal);
          if (!signal?.aborted) {
            setProjectDetail(res);
          }
        } else if (requirementId) {
          const res = await getRequirementDetail(requirementId, signal);
          if (!signal?.aborted) {
            setDetail(res);
          }
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(
            projectCode && !requirementId
              ? getProjectErrorMessage(err)
              : getRequirementActionErrorMessage(err),
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [requirementId, projectCode, isVendor],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDetail(false, controller.signal);
    return () => controller.abort();
  }, [loadDetail]);

  const handleDuplicate = async () => {
    if (!detail || duplicating) return;
    setDuplicating(true);
    setActionError(null);
    try {
      const cloned = await duplicateRequirement(detail.id);
      onDuplicate?.(cloned);
    } catch (err) {
      setActionError(getRequirementActionErrorMessage(err));
    } finally {
      setDuplicating(false);
    }
  };

  const handleConfirmDeleteFile = async () => {
    if (!detail || !fileToDelete || deletingFile) return;
    setDeletingFile(true);
    setActionError(null);
    try {
      await deleteRequirementFile(detail.id, fileToDelete.id);
      setDetail(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          files: prev.files.filter(f => f.id !== fileToDelete.id),
          photos: prev.photos.filter(f => f.id !== fileToDelete.id),
          electricityBills: prev.electricityBills.filter(
            f => f.id !== fileToDelete.id,
          ),
        };
      });
      setFileToDelete(null);
    } catch (err) {
      setActionError(getRequirementActionErrorMessage(err));
      setFileToDelete(null);
    } finally {
      setDeletingFile(false);
    }
  };

  const handleSendNote = async () => {
    const trimmed = noteInput.trim();
    if (!detail || !trimmed || sendingNote) return;
    setSendingNote(true);
    setActionError(null);
    try {
      const created = await addRequirementNote(detail.id, trimmed);
      setDetail(prev =>
        prev ? { ...prev, notes: [...prev.notes, created] } : prev,
      );
      setNoteInput('');
    } catch (err) {
      setActionError(getRequirementActionErrorMessage(err));
    } finally {
      setSendingNote(false);
    }
  };

  const handleDownloadFile = async (file: RequirementFile) => {
    if (downloadingId || !file.url) return;
    setDownloadingId(file.id);
    try {
      await downloadFile(file.url, file.name, { share: true });
    } catch (err) {
      Alert.alert('Download failed', getRequirementActionErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAgreement = async () => {
    const code = projectDetail?.code || projectCode;
    if (!code || downloadingId) return;
    setDownloadingId('agreement');
    try {
      await downloadProjectAgreement(code, {
        share: true,
        agreementUrl: projectDetail?.agreementUrl,
      });
    } catch (err) {
      Alert.alert('Download failed', getProjectErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  if (viewingDispute) {
    return (
      <RaiseDisputeScreen
        onBack={() => setViewingDispute(false)}
        projectTitle={detail?.title || projectDetail?.title || title}
        projectId={detail?.code || projectDetail?.code || projectCode || ''}
      />
    );
  }

  const editable = detail ? isRequirementEditable(detail.status) : false;
  const cancellable = detail
    ? isRequirementCancellable(detail.status)
    : Boolean(projectDetail?.canCancel && !isVendor);
  const statusBadge = detail
    ? getStatusStyle(detail.status)
    : projectDetail
      ? getStatusStyle(projectDetail.status)
      : null;
  const headerTitleText = detail?.title || projectDetail?.title || title;
  const headerSubtitleText = detail
    ? `ID: ${detail.code}`
    : projectDetail
      ? `ID: ${projectDetail.code}`
      : subtitle || 'Requirement Details';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color={INK_TITLE} strokeWidth={2} />
        </Pressable>

        <View style={styles.headerText}>
          <Text numberOfLines={1} style={styles.headerTitle}>
            {headerTitleText}
          </Text>
          <Text numberOfLines={1} style={styles.headerSubtitle}>
            {headerSubtitleText}
          </Text>
        </View>

        {statusBadge ? (
          <View
            style={[
              styles.headerBadge,
              { backgroundColor: statusBadge.backgroundColor },
            ]}
          >
            <Text style={[styles.headerBadgeText, { color: statusBadge.color }]}>
              {statusBadge.label}
            </Text>
          </View>
        ) : null}

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => setMenuOpen(true)}
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color={INK_TITLE} strokeWidth={2} />
        </Pressable>
      </View>

      {loading && !detail && !projectDetail ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : error && !detail && !projectDetail ? (
        <View style={styles.centerState}>
          <StatusBanner
            message={error}
            variant="error"
            onRetry={() => loadDetail(false)}
          />
        </View>
      ) : projectDetail && !detail ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 28 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadDetail(true)}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.actionsRow}>
            <Pressable
              accessibilityLabel="Download Agreement"
              accessibilityRole="button"
              disabled={downloadingId === 'agreement'}
              onPress={handleDownloadAgreement}
              style={({ pressed }) => [
                styles.actionChipPrimary,
                pressed && styles.pressed,
              ]}
            >
              {downloadingId === 'agreement' ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Download size={14} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.actionChipPrimaryText}>Agreement PDF</Text>
                </>
              )}
            </Pressable>

            {cancellable && onCancelProject ? (
              <Pressable
                accessibilityLabel="Cancel Project"
                accessibilityRole="button"
                onPress={() => onCancelProject(undefined)}
                style={({ pressed }) => [
                  styles.actionChipDanger,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.actionChipDangerText}>Cancel</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeading}>LOCATION</Text>
            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <MapPin size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {[projectDetail.city, projectDetail.state]
                    .filter(Boolean)
                    .join(', ') || 'Location not specified'}
                </Text>
                {projectDetail.area || projectDetail.pincode ? (
                  <Text style={styles.greyText}>
                    {[projectDetail.area, projectDetail.pincode]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeading}>SYSTEM & SCHEDULE</Text>
            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <Zap size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {projectDetail.capacityKw
                    ? `${projectDetail.capacityKw} kW System Capacity`
                    : projectDetail.systemTypeLabel}
                </Text>
                <Text style={styles.greyText}>
                  {`Progress: ${projectDetail.progressPercent}%`}
                  {projectDetail.estimatedCompletion
                    ? ` · Est. ${formatDate(projectDetail.estimatedCompletion)}`
                    : ''}
                </Text>
              </View>
            </View>
            {projectDetail.scheduledStartDate || projectDetail.scheduledEndDate ? (
              <>
                <View style={styles.innerDivider} />
                <Text style={styles.greyText}>
                  {[
                    projectDetail.scheduledStartDate
                      ? `Start: ${formatDate(projectDetail.scheduledStartDate)}`
                      : null,
                    projectDetail.scheduledEndDate
                      ? `End: ${formatDate(projectDetail.scheduledEndDate)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeading}>SPECIFICATIONS & PAYMENT</Text>
            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <LayoutGrid size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {projectDetail.solutionTypes.length > 0
                    ? formatSolutionTypesLabel(projectDetail.solutionTypes)
                    : projectDetail.systemTypeLabel}
                </Text>
                <Text style={styles.greyText}>
                  {`Total: ${projectDetail.formattedTotalAmount} · Paid: ${projectDetail.formattedPaidAmount}`}
                </Text>
              </View>
            </View>
          </View>

          {projectDetail.notes || projectDetail.description ? (
            <View style={styles.card}>
              <Text style={styles.cardHeading}>NOTES</Text>
              <Text style={styles.notesBody}>
                {projectDetail.notes || projectDetail.description}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      ) : !detail ? (
        <View style={styles.centerState}>
          <StatusBanner
            message="No requirement selected."
            variant="info"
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
              refreshing={refreshing}
              onRefresh={() => loadDetail(true)}
              colors={[GREEN]}
              tintColor={GREEN}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {actionError ? (
            <StatusBanner
              message={actionError}
              variant="error"
              onDismiss={() => setActionError(null)}
            />
          ) : null}

          {detail.adminChangeRequest ? (
            <StatusBanner
              message={`Admin requested changes: ${detail.adminChangeRequest.message}`}
              variant="warning"
            />
          ) : null}

          {/* Quick Actions Row */}
          <View style={styles.actionsRow}>
            {onViewBids &&
            (detail.status === 'open_for_bidding' ||
              detail.status === 'bidding_closed') ? (
              <Pressable
                accessibilityLabel="View Bids"
                accessibilityRole="button"
                onPress={() => onViewBids(detail)}
                style={({ pressed }) => [
                  styles.actionChipPrimary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.actionChipPrimaryText}>
                  View Bids ({detail.bidsCount})
                </Text>
              </Pressable>
            ) : null}

            {editable && onEdit ? (
              <Pressable
                accessibilityLabel="Edit Requirement"
                accessibilityRole="button"
                onPress={() => onEdit(detail)}
                style={({ pressed }) => [
                  styles.actionChipPrimary,
                  pressed && styles.pressed,
                ]}
              >
                <Pencil size={14} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.actionChipPrimaryText}>Edit</Text>
              </Pressable>
            ) : null}

            {onDuplicate ? (
              <Pressable
                accessibilityLabel="Duplicate Requirement"
                accessibilityRole="button"
                accessibilityState={{ disabled: duplicating, busy: duplicating }}
                disabled={duplicating}
                onPress={handleDuplicate}
                style={({ pressed }) => [
                  styles.actionChip,
                  duplicating && styles.disabledChip,
                  pressed && !duplicating && styles.pressed,
                ]}
              >
                {duplicating ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <>
                    <Copy size={14} color={GREEN} strokeWidth={2.2} />
                    <Text style={styles.actionChipText}>Duplicate</Text>
                  </>
                )}
              </Pressable>
            ) : null}

            {cancellable && onCancelProject ? (
              <Pressable
                accessibilityLabel="Cancel Requirement"
                accessibilityRole="button"
                onPress={() => onCancelProject(detail)}
                style={({ pressed }) => [
                  styles.actionChipDanger,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.actionChipDangerText}>Cancel</Text>
              </Pressable>
            ) : null}
          </View>

          {/* Location Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>LOCATION</Text>
            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <MapPin size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {[detail.city, detail.state].filter(Boolean).join(', ') ||
                    'Location not specified'}
                </Text>
                {detail.area || detail.pincode ? (
                  <Text style={styles.greyText}>
                    {[detail.area, detail.pincode].filter(Boolean).join(' · ')}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>

          {/* System Size & Bids Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>SYSTEM SIZE & BIDS</Text>
            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <Zap size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {detail.capacityKnown && detail.capacityKw
                    ? `${detail.capacityKw} kW System Capacity`
                    : detail.suggestedCapacityKw
                      ? `Suggested: ${detail.suggestedCapacityKw} kW`
                      : 'Capacity estimation requested'}
                </Text>
                <Text style={styles.greyText}>
                  {detail.bidsCount} bid{detail.bidsCount === 1 ? '' : 's'} received
                  {!detail.capacityKnown &&
                  (detail.feeAmount !== null || capacity_estimation_fee !== null)
                    ? ` · Estimation fee: ${formatINR(detail.feeAmount ?? capacity_estimation_fee)} (${detail.feeStatus ?? 'pending'})`
                    : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Specifications Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>SPECIFICATIONS</Text>

            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <LayoutGrid size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {formatSolutionTypesLabel(detail.solutionTypes)}
                </Text>
                <Text style={styles.greyText}>
                  {detail.purchaseModel === 'resco_ppa'
                    ? 'RESCO / PPA model'
                    : 'Standard purchase model'}
                  {detail.timeline ? ` · ${detail.timeline}` : ''}
                </Text>
              </View>
            </View>

            <View style={styles.innerDivider} />

            <View style={styles.row}>
              <View style={styles.iconWrapper}>
                <Home size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.blackText}>
                  {detail.propertyType.charAt(0).toUpperCase() +
                    detail.propertyType.slice(1)}{' '}
                  Property
                </Text>
                <Text style={styles.greyText}>
                  Financing: {detail.financingRequired ? 'Requested' : 'Self-funded'}
                </Text>
              </View>
            </View>
          </View>

          {/* Status History Card */}
          {detail.statusHistory.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardHeading}>STATUS HISTORY</Text>
              {detail.statusHistory.map((item, idx) => {
                const st = getStatusStyle(item.status);
                return (
                  <View key={`${item.status}-${idx}`} style={styles.historyRow}>
                    <View
                      style={[
                        styles.historyDot,
                        { backgroundColor: st.color },
                      ]}
                    />
                    <View style={styles.rowText}>
                      <Text style={styles.instrumentSemiBold}>{st.label}</Text>
                      <Text style={styles.greyText}>
                        {[
                          item.at ? formatDate(item.at, { includeTime: true }) : null,
                          item.note,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Documents & Photos Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>DOCUMENTS & PHOTOS</Text>

            {detail.photos.length === 0 && detail.electricityBills.length === 0 ? (
              <Text style={styles.greyText}>No files attached.</Text>
            ) : null}

            {detail.photos.map(doc => (
              <View key={doc.id} style={styles.row}>
                {isImageAttachment(doc) ? (
                  <AuthImage
                    source={{ uri: doc.url }}
                    style={styles.fileThumb}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.iconWrapper}>
                    <FileText size={16} color={GREEN} strokeWidth={2} />
                  </View>
                )}
                <View style={styles.rowText}>
                  <Text numberOfLines={1} style={styles.instrumentSemiBold}>
                    {doc.name}
                  </Text>
                  <Text style={styles.greyText}>Site / roof photo</Text>
                </View>
                <Pressable
                  accessibilityLabel={`Download ${doc.name}`}
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => handleDownloadFile(doc)}
                  style={styles.fileActionBtn}
                >
                  {downloadingId === doc.id ? (
                    <ActivityIndicator size="small" color={GREEN} />
                  ) : (
                    <Download size={16} color={GREEN} strokeWidth={2} />
                  )}
                </Pressable>
                {editable ? (
                  <Pressable
                    accessibilityLabel={`Delete ${doc.name}`}
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => setFileToDelete(doc)}
                    style={styles.fileActionBtn}
                  >
                    <Trash2 size={16} color="#DC2626" strokeWidth={2} />
                  </Pressable>
                ) : null}
              </View>
            ))}

            {detail.electricityBills.length > 0 ? (
              <>
                <View style={styles.innerDivider} />
                <Text style={styles.subSectionLabel}>
                  ELECTRICITY BILLS (PRIVATE TO YOU & ADMIN)
                </Text>
                {detail.electricityBills.map(bill => (
                  <View key={bill.id} style={styles.row}>
                    {isImageAttachment(bill) ? (
                      <AuthImage
                        source={{ uri: bill.url }}
                        style={styles.fileThumb}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.iconWrapper}>
                        <FileText size={16} color={GREEN} strokeWidth={2} />
                      </View>
                    )}
                    <View style={styles.rowText}>
                      <Text numberOfLines={1} style={styles.instrumentSemiBold}>
                        {bill.name}
                      </Text>
                      <Text style={styles.greyText}>Electricity bill</Text>
                    </View>
                    <Pressable
                      accessibilityLabel={`Download ${bill.name}`}
                      accessibilityRole="button"
                      hitSlop={8}
                      onPress={() => handleDownloadFile(bill)}
                      style={styles.fileActionBtn}
                    >
                      {downloadingId === bill.id ? (
                        <ActivityIndicator size="small" color={GREEN} />
                      ) : (
                        <Download size={16} color={GREEN} strokeWidth={2} />
                      )}
                    </Pressable>
                    {editable ? (
                      <Pressable
                        accessibilityLabel={`Delete ${bill.name}`}
                        accessibilityRole="button"
                        hitSlop={8}
                        onPress={() => setFileToDelete(bill)}
                        style={styles.fileActionBtn}
                      >
                        <Trash2 size={16} color="#DC2626" strokeWidth={2} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
              </>
            ) : null}

            {detail.notesText ? (
              <>
                <View style={styles.innerDivider} />
                <View style={styles.notesRow}>
                  <View style={styles.iconWrapper}>
                    <StickyNote size={16} color={GREEN} strokeWidth={2} />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.instrumentSemiBold}>Additional notes</Text>
                    <Text style={styles.notesBody}>{detail.notesText}</Text>
                  </View>
                </View>
              </>
            ) : null}
          </View>

          {/* Notes & Admin Replies Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>NOTES & REPLIES</Text>
            {detail.notes.length === 0 ? (
              <Text style={styles.greyText}>No replies yet.</Text>
            ) : (
              detail.notes.map(note => (
                <View key={note.id} style={styles.noteBubble}>
                  <Text style={styles.noteMeta}>
                    {note.isAdmin ? 'Admin' : note.createdBy || 'You'}
                    {note.createdAt
                      ? ` · ${formatDate(note.createdAt, { includeTime: true })}`
                      : ''}
                  </Text>
                  <Text style={styles.notesBody}>{note.text}</Text>
                </View>
              ))
            )}

            <View style={styles.noteComposer}>
              <TextInput
                accessibilityLabel="Reply or add note"
                value={noteInput}
                onChangeText={setNoteInput}
                placeholder="Reply to admin or add extra info..."
                placeholderTextColor={MUTED}
                style={styles.noteInput}
              />
              <Pressable
                accessibilityLabel="Send note"
                accessibilityRole="button"
                accessibilityState={{
                  disabled: sendingNote || !noteInput.trim(),
                  busy: sendingNote,
                }}
                disabled={sendingNote || !noteInput.trim()}
                onPress={handleSendNote}
                style={({ pressed }) => [
                  styles.sendNoteBtn,
                  (sendingNote || !noteInput.trim()) && styles.disabledChip,
                  pressed && styles.pressed,
                ]}
              >
                {sendingNote ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Send size={15} color="#FFFFFF" strokeWidth={2.2} />
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      )}

      <ConfirmModal
        visible={Boolean(fileToDelete)}
        title="Remove File"
        message={`Remove "${fileToDelete?.name ?? ''}" from this requirement?`}
        confirmLabel="Remove"
        destructive
        loading={deletingFile}
        onCancel={() => setFileToDelete(null)}
        onConfirm={handleConfirmDeleteFile}
      />

      {/* 3-Dot Options Bottom Sheet */}
      <ProjectMoreSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        showDispute={Boolean(onRaiseDispute)}
        showHomeIndicator={false}
        onRaiseDispute={
          onRaiseDispute
            ? () => {
                setViewingDispute(true);
                onRaiseDispute();
              }
            : undefined
        }
        onCancelProject={
          cancellable && onCancelProject
            ? () => onCancelProject(detail ?? undefined)
            : undefined
        }
        onNeedHelp={onNeedHelp ?? (() => setMenuOpen(false))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.85,
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    color: INK_TITLE,
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSubtitle: {
    color: MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerBadge: {
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  headerBadgeText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
    gap: 14,
  },

  actionsRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionChipPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GREEN,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionChipPrimaryText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: GREEN,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionChipText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
  },
  actionChipDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionChipDangerText: {
    color: '#B91C1C',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
  },
  disabledChip: {
    opacity: 0.55,
  },

  card: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    padding: 18,
    gap: 14,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  cardHeading: {
    color: MUTED,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  subSectionLabel: {
    color: MUTED,
    fontFamily: MANROPE_BOLD_FONT,
    fontWeight: MANROPE_BOLD_WEIGHT,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 12,
    padding: 10,
    flexShrink: 0,
    backgroundColor: ICON_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileThumb: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  fileActionBtn: {
    padding: 6,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  blackText: {
    color: '#000000',
    fontFamily: 'Instrument Sans',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  greyText: {
    color: MUTED,
    fontFamily: MANROPE_REGULAR_FONT,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  instrumentSemiBold: {
    color: '#000000',
    fontFamily: 'Instrument Sans',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 17,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  notesBody: {
    color: '#4B5563',
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12.5,
    lineHeight: 17,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  innerDivider: {
    height: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    marginVertical: 4,
  },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  noteBubble: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  noteMeta: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
  },
  noteComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  noteInput: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 12,
    color: '#141414',
    fontFamily: 'Manrope',
    fontSize: 13,
  },
  sendNoteBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

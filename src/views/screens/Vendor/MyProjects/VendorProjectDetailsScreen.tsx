import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  Download,
  FileText,
  HelpCircle,
  MessageSquare,
  MoreHorizontal,
  Plus,
  RotateCw,
  Shield,
  Upload,
  X,
} from 'lucide-react-native';
import {
  downloadProjectAgreement,
  getProjectErrorMessage,
  getVendorProjectDetail,
  mapProjectFieldErrors,
  postProjectUpdate,
  ProjectDetail,
  ProjectMilestone,
  scheduleInstallation,
  uploadProjectDocuments,
} from '../../../../api/projects';
import {
  pickCamera,
  pickDocument,
  PickedFile,
  pickImage,
} from '../../../../api/upload';
import { useApi } from '../../../../hooks/useApi';
import { useMutation } from '../../../../hooks/useMutation';
import { formatDate } from '../../../../utils/format';
import { getStatusStyle } from '../../../../utils/statusMap';
import AuthImage from '../../../components/common/AuthImage';
import StatusBanner from '../../../components/common/StatusBanner';
import PhotosAndDocumentsScreen from '../../Customer/My Project/PhotosAndDocumentsScreen';
import { ProjectItem } from './Ongoing';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const BG_GRAY = '#FAFAFA';
const CARD_BG = '#FFFFFF';
const TEXT_DARK = '#141414';
const TEXT_MUTED = '#787A76';
const BORDER_COLOR = '#EAEAEA';
const BUTTON_GRAY = '#F4F5F2';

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

export type Milestone = ProjectMilestone;

export type VendorProjectDetailsScreenProps = {
  project?: ProjectItem | null;
  projectCode?: string;
  milestones?: Milestone[];
  onBack?: () => void;
  onChat?: () => void;
  onUploadPhoto?: () => void;
  onViewProjectDetails?: () => void;
  onRaiseDispute?: () => void;
  onNeedHelp?: () => void;
  onUpdateMilestoneStatus?: (milestone?: Milestone) => void;
  onViewMilestoneDetail?: (milestone: Milestone) => void;
  onToggleMilestone?: (id: string) => void;
};

export default function VendorProjectDetailsScreen({
  project,
  projectCode,
  milestones: _propsMilestones,
  onBack,
  onChat,
  onUploadPhoto,
  onViewProjectDetails,
  onRaiseDispute,
  onNeedHelp,
  onUpdateMilestoneStatus,
  onViewMilestoneDetail,
}: VendorProjectDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const resolvedCode = projectCode || project?.code || project?.id || '';

  const [menuVisible, setMenuVisible] = useState(false);
  const [viewingPhotosDocs, setViewingPhotosDocs] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingAgreement, setDownloadingAgreement] = useState(false);

  // Progress update modal state (POST /projects/:code/updates)
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateNote, setUpdateNote] = useState('');
  const [updatePhotos, setUpdatePhotos] = useState<PickedFile[]>([]);
  const [updateFiles, setUpdateFiles] = useState<PickedFile[]>([]);
  const [updateErrors, setUpdateErrors] = useState<Record<string, string>>({});
  const [updateApiError, setUpdateApiError] = useState<string | null>(null);

  // Schedule installation modal state (PATCH /projects/:code/schedule)
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [startDateInput, setStartDateInput] = useState('');
  const [endDateInput, setEndDateInput] = useState('');
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>(
    {},
  );
  const [scheduleApiError, setScheduleApiError] = useState<string | null>(null);

  const {
    data: detail,
    loading,
    refreshing,
    error,
    refresh,
    setData,
  } = useApi<ProjectDetail>(
    signal => getVendorProjectDetail(resolvedCode, signal),
    {
      enabled: Boolean(resolvedCode),
      deps: [resolvedCode],
    },
  );

  const uploadDocMutation = useMutation(
    (payload: { photos?: PickedFile[]; files?: PickedFile[] }) =>
      uploadProjectDocuments(resolvedCode, payload),
    {
      onSuccess: updated => {
        setActionError(null);
        setData(updated);
      },
      onError: err => {
        setActionError(getProjectErrorMessage(err));
      },
    },
  );

  const postUpdateMutation = useMutation(
    (payload: {
      progressPercent: number;
      note: string;
      photos: PickedFile[];
      files: PickedFile[];
    }) => postProjectUpdate(resolvedCode, payload),
    {
      onSuccess: updated => {
        setUpdateApiError(null);
        setUpdateErrors({});
        setUpdateModalOpen(false);
        setUpdateNote('');
        setUpdatePhotos([]);
        setUpdateFiles([]);
        setData(updated);
      },
      onError: err => {
        setUpdateErrors(mapProjectFieldErrors(err));
        setUpdateApiError(getProjectErrorMessage(err));
      },
    },
  );

  const scheduleMutation = useMutation(
    (payload: {
      scheduledStartDate?: string;
      scheduledEndDate?: string;
      notes?: string;
    }) => scheduleInstallation(resolvedCode, payload),
    {
      onSuccess: updated => {
        setScheduleApiError(null);
        setScheduleErrors({});
        setScheduleModalOpen(false);
        setData(updated);
      },
      onError: err => {
        setScheduleErrors(mapProjectFieldErrors(err));
        setScheduleApiError(getProjectErrorMessage(err));
      },
    },
  );

  const milestones = useMemo(
    () => detail?.milestones ?? [],
    [detail?.milestones],
  );
  const isCompleted =
    detail?.status === 'completed' || project?.status === 'completed';
  const displayTitle =
    detail?.title ||
    (isCompleted ? 'Project Completed' : project?.title || 'Solar Project');
  const displayCode = detail?.code || resolvedCode;
  const progressPercent = detail?.progressPercent ?? project?.progress ?? 0;

  const activeMilestone = useMemo(
    () => milestones.find(m => !m.completed) ?? milestones[0],
    [milestones],
  );

  const handleOpenUpdateModal = () => {
    setUpdateProgress(progressPercent);
    setUpdateNote('');
    setUpdatePhotos([]);
    setUpdateFiles([]);
    setUpdateErrors({});
    setUpdateApiError(null);
    setUpdateModalOpen(true);
  };

  const handleOpenScheduleModal = () => {
    setStartDateInput(detail?.scheduledStartDate?.slice(0, 10) || '');
    setEndDateInput(
      (detail?.scheduledEndDate || detail?.estimatedCompletion)?.slice(0, 10) ||
        '',
    );
    setScheduleNotes('');
    setScheduleErrors({});
    setScheduleApiError(null);
    setScheduleModalOpen(true);
  };

  const handleDirectUploadPhoto = async () => {
    if (onUploadPhoto) {
      onUploadPhoto();
    }
    if (!resolvedCode || uploadDocMutation.loading) return;
    setActionError(null);
    try {
      const picked = await pickImage({
        allowMultiple: true,
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (picked.length > 0) {
        await uploadDocMutation.mutate({ photos: picked });
      }
    } catch (err) {
      setActionError(getProjectErrorMessage(err));
    }
  };

  const handlePickUpdateCamera = async () => {
    try {
      const picked = await pickCamera({
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (picked.length > 0) {
        setUpdatePhotos(prev => [...prev, ...picked]);
      }
    } catch (err) {
      setUpdateApiError(getProjectErrorMessage(err));
    }
  };

  const handlePickUpdateGallery = async () => {
    try {
      const picked = await pickImage({
        allowMultiple: true,
        quality: 0.7,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (picked.length > 0) {
        setUpdatePhotos(prev => [...prev, ...picked]);
      }
    } catch (err) {
      setUpdateApiError(getProjectErrorMessage(err));
    }
  };

  const handlePickUpdateDocs = async () => {
    try {
      const picked = await pickDocument({ allowMultiple: true });
      if (picked.length > 0) {
        setUpdateFiles(prev => [...prev, ...picked]);
      }
    } catch (err) {
      setUpdateApiError(getProjectErrorMessage(err));
    }
  };

  const handleSubmitUpdate = async () => {
    if (postUpdateMutation.loading) return;
    if (!updateNote.trim() && updatePhotos.length === 0 && updateFiles.length === 0) {
      setUpdateErrors({ note: 'Please enter a progress note or attach photos.' });
      return;
    }
    setUpdateErrors({});
    await postUpdateMutation.mutate({
      progressPercent: updateProgress,
      note: updateNote.trim(),
      photos: updatePhotos,
      files: updateFiles,
    });
  };

  const handleSubmitSchedule = async () => {
    if (scheduleMutation.loading) return;
    const nextErr: Record<string, string> = {};
    if (!startDateInput.trim() && !endDateInput.trim()) {
      nextErr.scheduledStartDate = 'Enter start or estimated completion date (YYYY-MM-DD)';
    }
    if (Object.keys(nextErr).length > 0) {
      setScheduleErrors(nextErr);
      return;
    }
    setScheduleErrors({});
    await scheduleMutation.mutate({
      scheduledStartDate: startDateInput.trim() || undefined,
      scheduledEndDate: endDateInput.trim() || undefined,
      notes: scheduleNotes.trim() || undefined,
    });
  };

  const handleDownloadAgreement = async () => {
    if (!displayCode || downloadingAgreement) return;
    setDownloadingAgreement(true);
    setActionError(null);
    try {
      await downloadProjectAgreement(displayCode, {
        share: true,
        agreementUrl: detail?.agreementUrl,
      });
    } catch (err) {
      const msg = getProjectErrorMessage(err);
      setActionError(msg);
      Alert.alert('Agreement download failed', msg);
    } finally {
      setDownloadingAgreement(false);
    }
  };

  if (viewingPhotosDocs) {
    return (
      <PhotosAndDocumentsScreen
        projectCode={displayCode}
        projectTitle={displayTitle}
        isVendor
        onBack={() => setViewingPhotosDocs(false)}
        onUploaded={updated => setData(updated)}
      />
    );
  }

  const estDateLabel = detail?.estimatedCompletion
    ? formatDate(detail.estimatedCompletion).toUpperCase()
    : detail?.scheduledEndDate
      ? formatDate(detail.scheduledEndDate).toUpperCase()
      : 'SCHEDULE';

  const totalDocsCount =
    (detail?.photos.length ?? 0) + (detail?.documents.length ?? 0);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* 1. HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={styles.backButton}
            hitSlop={10}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {displayTitle}
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {`ID: ${displayCode}`}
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

      {loading && !detail ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : error && !detail ? (
        <View style={styles.centerState}>
          <StatusBanner
            message={getProjectErrorMessage(error)}
            variant="error"
            onRetry={() => refresh()}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 32, 40) },
          ]}
          refreshControl={
            resolvedCode ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                colors={[GREEN]}
                tintColor={GREEN}
              />
            ) : undefined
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

          {/* CARD 1: PROJECT STATUS */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.statusTitleGroup}>
                <Text style={styles.cardHeaderTitle}>PROJECT STATUS</Text>
                {detail?.isDelayed ? (
                  <View style={styles.delayedBadge}>
                    <AlertTriangle size={11} color="#B45309" strokeWidth={2.4} />
                    <Text style={styles.delayedBadgeText}>DELAYED</Text>
                  </View>
                ) : null}
              </View>
              {isCompleted ? (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedBadgeText}>COMPLETED</Text>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Schedule installation dates"
                  onPress={handleOpenScheduleModal}
                  style={styles.estBadge}
                >
                  <Text style={styles.estBadgeText}>
                    {`EST: ${estDateLabel}`}
                  </Text>
                </Pressable>
              )}
            </View>

            <View style={[styles.progressRow, isCompleted && { marginBottom: 0 }]}>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${Math.min(Math.max(progressPercent, 0), 100)}%` },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {progressPercent}% COMPLETED
              </Text>
            </View>

            {!isCompleted && (
              <View style={styles.statusActionsStack}>
                <View style={styles.actionButtonsRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Upload Photo"
                    disabled={uploadDocMutation.loading}
                    onPress={handleDirectUploadPhoto}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      pressed && styles.actionBtnPressed,
                    ]}
                  >
                    {uploadDocMutation.loading ? (
                      <ActivityIndicator size="small" color={GREEN} />
                    ) : (
                      <>
                        <Camera size={18} color={TEXT_DARK} strokeWidth={2} />
                        <Text style={styles.actionBtnText}>Upload Photo</Text>
                      </>
                    )}
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Chat"
                    onPress={onChat}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      pressed && styles.actionBtnPressed,
                    ]}
                  >
                    <MessageSquare size={18} color={TEXT_DARK} strokeWidth={2} />
                    <Text style={styles.actionBtnText}>Chat</Text>
                  </Pressable>
                </View>

                <View style={styles.actionButtonsRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Post Progress Update"
                    onPress={handleOpenUpdateModal}
                    style={({ pressed }) => [
                      styles.secondaryGreenBtn,
                      pressed && styles.actionBtnPressed,
                    ]}
                  >
                    <Plus size={15} color={GREEN} strokeWidth={2.4} />
                    <Text style={styles.secondaryGreenBtnText}>
                      Post Update
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Schedule Installation"
                    onPress={handleOpenScheduleModal}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      pressed && styles.actionBtnPressed,
                    ]}
                  >
                    <Calendar size={16} color={TEXT_DARK} strokeWidth={2} />
                    <Text style={styles.actionBtnText}>Schedule</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* CARD 2: MORE DETAILS (Only shown when completed) */}
          {isCompleted && detail && (
            <View style={styles.card}>
              <Text
                style={[
                  styles.cardHeaderTitle,
                  { textAlign: 'center', marginBottom: 6 },
                ]}
              >
                MORE DETAILS
              </Text>

              <View style={styles.detailsList}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>System Type</Text>
                  <Text style={styles.detailValue}>{detail.systemTypeLabel}</Text>
                </View>
                <View style={styles.detailDivider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Project ID</Text>
                  <Text style={styles.detailValue}>{detail.code}</Text>
                </View>
                <View style={styles.detailDivider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Project Duration</Text>
                  <Text style={styles.detailValue}>
                    {detail.durationLabel || '—'}
                  </Text>
                </View>
                <View style={styles.detailDivider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Completed On</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(detail.completedAt || detail.updatedAt)}
                  </Text>
                </View>
                <View style={styles.detailDivider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Project Cost</Text>
                  <Text style={styles.detailCostValue}>
                    {detail.formattedTotalAmount}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* CARD 3: MILESTONES & PAYMENTS */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text
                style={[
                  styles.cardHeaderTitle,
                  isCompleted && { flex: 1, textAlign: 'center' },
                ]}
              >
                {isCompleted ? 'MILESTONES & PAYMENTS' : 'MANAGE PAYMENTS'}
              </Text>
              {!isCompleted && detail && (
                <View style={styles.valueBadge}>
                  <Text style={styles.valueBadgeText}>
                    {`PROJECT VALUE: ${detail.formattedTotalAmount}`}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.milestonesList}>
              {milestones.length === 0 ? (
                <Text style={styles.milestoneSubtitle}>
                  No milestones found.
                </Text>
              ) : (
                milestones.map((item, index) => {
                  const payStyle = item.paymentStatus
                    ? getStatusStyle(item.paymentStatus)
                    : null;
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.milestoneItemWrap,
                        index !== milestones.length - 1 && styles.milestoneBorder,
                      ]}
                    >
                      <Pressable
                        onPress={() => {
                          if (!isCompleted) {
                            onUpdateMilestoneStatus?.(item);
                          }
                        }}
                        style={styles.milestoneItem}
                      >
                        <View style={styles.checkCircleContainer}>
                          {item.completed ? (
                            <View style={styles.checkedCircle}>
                              <Check size={13} color="#FFFFFF" strokeWidth={3.2} />
                            </View>
                          ) : (
                            <View style={styles.uncheckedCircle} />
                          )}
                        </View>

                        <View style={styles.milestoneInfoCol}>
                          <View style={styles.milestoneTitleRow}>
                            <Text style={styles.milestoneTitle}>
                              {item.title}
                            </Text>
                            {item.isDelayed ? (
                              <View style={styles.delayedBadge}>
                                <Text style={styles.delayedBadgeText}>
                                  Delayed
                                </Text>
                              </View>
                            ) : null}
                            {payStyle ? (
                              <View
                                style={[
                                  styles.paymentChip,
                                  { backgroundColor: payStyle.backgroundColor },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.paymentChipText,
                                    { color: payStyle.color },
                                  ]}
                                >
                                  {payStyle.label}
                                </Text>
                              </View>
                            ) : null}
                          </View>

                          {item.date && item.linkText ? (
                            <View style={styles.subtitleRow}>
                              <Text style={styles.milestoneSubtitle}>
                                {item.date} •{' '}
                              </Text>
                              <Pressable
                                onPress={() => {
                                  if (onViewMilestoneDetail) {
                                    onViewMilestoneDetail(item);
                                  } else {
                                    onUpdateMilestoneStatus?.(item);
                                  }
                                }}
                                hitSlop={4}
                              >
                                <Text
                                  style={[
                                    styles.linkText,
                                    item.linkText === 'View Detail'
                                      ? styles.linkTextGreen
                                      : styles.linkTextMuted,
                                  ]}
                                >
                                  {item.linkText}
                                </Text>
                              </Pressable>
                            </View>
                          ) : (
                            <Text style={styles.milestoneSubtitle}>
                              {item.subtitle}
                            </Text>
                          )}
                        </View>

                        <View style={styles.milestoneAmountCol}>
                          <Text style={styles.milestoneAmount}>
                            {item.formattedAmount}
                          </Text>
                          {item.percentage ? (
                            <Text style={styles.milestonePercent}>
                              {item.percentage}
                            </Text>
                          ) : null}
                        </View>
                      </Pressable>

                      {item.remainingBalance ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Balance remaining ${item.remainingBalance}`}
                          onPress={() => onUpdateMilestoneStatus?.(item)}
                          style={({ pressed }) => [
                            styles.balanceRemainingBanner,
                            pressed && styles.balanceBannerPressed,
                          ]}
                        >
                          <Text style={styles.balanceRemainingText}>
                            BALANCE REMAINING: {item.remainingBalance}
                          </Text>
                          <ChevronRight
                            size={14}
                            color="#E53935"
                            strokeWidth={2.4}
                          />
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })
              )}
            </View>

            {!isCompleted && milestones.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Update Milestone Status"
                onPress={() => onUpdateMilestoneStatus?.(activeMilestone)}
                style={({ pressed }) => [
                  styles.updateMilestoneBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <View style={styles.updateMilestoneLeft}>
                  <RotateCw size={16} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.updateMilestoneText}>
                    Update Milestone Status
                  </Text>
                </View>
                <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
              </Pressable>
            )}
          </View>

          {/* TIMELINE UPDATES CARD */}
          {detail && detail.updates.length > 0 ? (
            <View style={styles.card}>
              <Text style={[styles.cardHeaderTitle, { marginBottom: 12 }]}>
                TIMELINE UPDATES
              </Text>
              {detail.updates.map(upd => (
                <View key={upd.id} style={styles.updateItem}>
                  <View style={styles.updateMetaRow}>
                    <Text style={styles.updateProgressText}>
                      {upd.progressPercent}% Progress
                    </Text>
                    {upd.createdAt ? (
                      <Text style={styles.milestoneSubtitle}>
                        {formatDate(upd.createdAt, { includeTime: true })}
                      </Text>
                    ) : null}
                  </View>
                  {upd.note ? (
                    <Text style={styles.updateNoteText}>{upd.note}</Text>
                  ) : null}
                  {upd.photos.length > 0 ? (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 8, paddingTop: 4 }}
                    >
                      {upd.photos.map(p => (
                        <AuthImage
                          key={p.id}
                          source={{ uri: p.url }}
                          style={styles.updateThumb}
                          resizeMode="cover"
                        />
                      ))}
                    </ScrollView>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}

          {/* CARD 4: DOCUMENTS & IMAGES */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardHeaderTitle}>DOCUMENTS & IMAGES</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Download Agreement"
                disabled={downloadingAgreement}
                onPress={handleDownloadAgreement}
                style={styles.agreementChipBtn}
              >
                {downloadingAgreement ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <>
                    <Download size={13} color={GREEN} strokeWidth={2.2} />
                    <Text style={styles.agreementChipText}>Agreement PDF</Text>
                  </>
                )}
              </Pressable>
            </View>

            <View style={styles.imageGalleryRow}>
              {(detail?.photos ?? []).slice(0, 2).map(p => (
                <AuthImage
                  key={p.id}
                  source={{ uri: p.url }}
                  style={styles.galleryImage}
                  resizeMode="cover"
                />
              ))}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View all documents and photos"
                onPress={() => setViewingPhotosDocs(true)}
                style={styles.moreImagesBox}
              >
                <FileText size={20} color={GREEN} strokeWidth={2} />
                <Text style={styles.moreImagesText}>
                  {totalDocsCount > 0 ? `${totalDocsCount} Files` : 'View All'}
                </Text>
              </Pressable>
            </View>

            {!isCompleted && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Photo"
                disabled={uploadDocMutation.loading}
                onPress={handleDirectUploadPhoto}
                style={({ pressed }) => [
                  styles.uploadPhotoFullBtn,
                  pressed && styles.actionBtnPressed,
                ]}
              >
                {uploadDocMutation.loading ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <>
                    <Camera size={18} color={TEXT_DARK} strokeWidth={2} />
                    <Text style={styles.actionBtnText}>Upload Photo</Text>
                  </>
                )}
              </Pressable>
            )}
          </View>

          {/* CARD 5: DEFECT LIABILITY PERIOD (Only shown when isCompleted) */}
          {isCompleted && detail?.dlp && (
            <View style={styles.card}>
              <Text style={styles.cardHeaderTitle}>DEFECT LIABILITY PERIOD</Text>
              <Text style={styles.dlpDescription}>
                Post-installation support for workmanship-related issues during
                the warranty period.
              </Text>

              <View style={styles.dlpBox}>
                <View style={styles.dlpBoxTopRow}>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>
                      {(detail.dlp.status || 'ACTIVE').toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.dlpDurationText}>
                    {detail.dlp.durationLabel || '—'}
                  </Text>
                </View>

                <View style={styles.dlpBoxBottomRow}>
                  <View style={styles.dlpCol}>
                    <Text style={styles.dlpLabel}>Valid Until</Text>
                    <Text style={styles.dlpValue}>
                      {formatDate(detail.dlp.validUntil)}
                    </Text>
                  </View>
                  <View style={[styles.dlpCol, { alignItems: 'flex-end' }]}>
                    <Text style={styles.dlpLabel}>Days Remaining</Text>
                    <Text style={styles.dlpValue}>
                      {typeof detail.dlp.daysRemaining === 'number'
                        ? `${detail.dlp.daysRemaining} days`
                        : '—'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* CARD 6: MORE ABOUT CUSTOMER (Server-scoped fields only) */}
          <View style={styles.card}>
            <Text style={[styles.cardHeaderTitle, { marginBottom: 14 }]}>
              MORE ABOUT CUSTOMER
            </Text>

            {detail?.customer ? (
              <View style={styles.customerRow}>
                {detail.customer.avatarUrl ? (
                  <AuthImage
                    source={{ uri: detail.customer.avatarUrl }}
                    style={styles.customerAvatar}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.customerMonogramBox}>
                    <Text style={styles.customerMonogramText}>
                      {detail.customer.monogram}
                    </Text>
                  </View>
                )}
                <View style={styles.customerInfoCol}>
                  <Text style={styles.customerName}>
                    {detail.customer.name}
                  </Text>
                  {detail.customer.memberSince ? (
                    <Text style={styles.customerMemberSince}>
                      {`Member Since ${formatDate(detail.customer.memberSince)}`}
                    </Text>
                  ) : null}
                  {detail.customer.phone ? (
                    <Text style={styles.customerMemberSince}>
                      {detail.customer.phone}
                    </Text>
                  ) : null}
                  {detail.customer.address ? (
                    <Text style={styles.customerMemberSince}>
                      {detail.customer.address}
                    </Text>
                  ) : null}
                </View>
              </View>
            ) : (
              <Text style={styles.milestoneSubtitle}>
                Customer details unavailable.
              </Text>
            )}

            <View style={styles.divider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View Project Details"
              onPress={onViewProjectDetails}
              style={({ pressed }) => [
                styles.viewDetailsBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.viewDetailsBtnText}>
                View Project Details
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      )}

      {/* POST PROGRESS UPDATE MODAL (POST /projects/:code/updates) */}
      <Modal
        visible={updateModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setUpdateModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.formModalCard}>
            <View style={styles.formModalHeader}>
              <Text style={styles.formModalTitle}>Post Progress Update</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={() => setUpdateModalOpen(false)}
              >
                <X size={20} color={TEXT_MUTED} />
              </Pressable>
            </View>

            {updateApiError ? (
              <StatusBanner
                message={updateApiError}
                variant="error"
                onDismiss={() => setUpdateApiError(null)}
              />
            ) : null}

            <View style={styles.progressSliderHeader}>
              <Text style={styles.fieldLabel}>Progress</Text>
              <Text style={styles.progressSliderVal}>{updateProgress}%</Text>
            </View>

            <View style={styles.progressPresetRow}>
              {[0, 25, 50, 75, 100].map(pct => (
                <Pressable
                  key={pct}
                  accessibilityRole="button"
                  onPress={() => setUpdateProgress(pct)}
                  style={[
                    styles.pctChip,
                    updateProgress === pct && styles.pctChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.pctChipText,
                      updateProgress === pct && styles.pctChipTextActive,
                    ]}
                  >
                    {pct}%
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.progressStepperRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Decrease progress"
                onPress={() => setUpdateProgress(p => Math.max(0, p - 5))}
                style={styles.stepperBtn}
              >
                <Text style={styles.stepperBtnText}>-5%</Text>
              </Pressable>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${updateProgress}%` },
                  ]}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Increase progress"
                onPress={() => setUpdateProgress(p => Math.min(100, p + 5))}
                style={styles.stepperBtn}
              >
                <Text style={styles.stepperBtnText}>+5%</Text>
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>Note</Text>
            <TextInput
              accessibilityLabel="Progress note"
              value={updateNote}
              onChangeText={t => {
                setUpdateNote(t);
                if (updateErrors.note) {
                  setUpdateErrors(prev => ({ ...prev, note: '' }));
                }
              }}
              placeholder="Describe work completed..."
              placeholderTextColor={TEXT_MUTED}
              multiline
              style={[
                styles.modalTextArea,
                updateErrors.note ? styles.inputError : null,
              ]}
            />
            {updateErrors.note ? (
              <Text style={styles.fieldErrorText}>{updateErrors.note}</Text>
            ) : null}

            <View style={styles.pickerRow}>
              <Pressable
                accessibilityRole="button"
                onPress={handlePickUpdateCamera}
                style={styles.pickerBtn}
              >
                <Camera size={15} color={GREEN} />
                <Text style={styles.pickerBtnText}>Camera</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handlePickUpdateGallery}
                style={styles.pickerBtn}
              >
                <Upload size={15} color={GREEN} />
                <Text style={styles.pickerBtnText}>Photos</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handlePickUpdateDocs}
                style={styles.pickerBtn}
              >
                <FileText size={15} color={GREEN} />
                <Text style={styles.pickerBtnText}>Files</Text>
              </Pressable>
            </View>

            {updatePhotos.length > 0 || updateFiles.length > 0 ? (
              <Text style={styles.attachedCountText}>
                {`${updatePhotos.length} photo(s), ${updateFiles.length} file(s) attached`}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Submit Update"
              disabled={postUpdateMutation.loading}
              onPress={handleSubmitUpdate}
              style={({ pressed }) => [
                styles.modalPrimaryBtn,
                postUpdateMutation.loading && styles.disabledBtn,
                pressed && !postUpdateMutation.loading && styles.btnPressed,
              ]}
            >
              {postUpdateMutation.loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.modalPrimaryBtnText}>Submit Update</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* SCHEDULE INSTALLATION MODAL (PATCH /projects/:code/schedule) */}
      <Modal
        visible={scheduleModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setScheduleModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.formModalCard}>
            <View style={styles.formModalHeader}>
              <Text style={styles.formModalTitle}>Schedule Installation</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={() => setScheduleModalOpen(false)}
              >
                <X size={20} color={TEXT_MUTED} />
              </Pressable>
            </View>

            {scheduleApiError ? (
              <StatusBanner
                message={scheduleApiError}
                variant="error"
                onDismiss={() => setScheduleApiError(null)}
              />
            ) : null}

            <Text style={styles.fieldLabel}>Start Date (YYYY-MM-DD)</Text>
            <TextInput
              accessibilityLabel="Start Date"
              value={startDateInput}
              onChangeText={setStartDateInput}
              placeholder="2026-10-15"
              placeholderTextColor={TEXT_MUTED}
              style={[
                styles.modalInput,
                scheduleErrors.scheduledStartDate ? styles.inputError : null,
              ]}
            />
            {scheduleErrors.scheduledStartDate ? (
              <Text style={styles.fieldErrorText}>
                {scheduleErrors.scheduledStartDate}
              </Text>
            ) : null}

            <Text style={styles.fieldLabel}>
              Est. Completion Date (YYYY-MM-DD)
            </Text>
            <TextInput
              accessibilityLabel="End Date"
              value={endDateInput}
              onChangeText={setEndDateInput}
              placeholder="2026-10-24"
              placeholderTextColor={TEXT_MUTED}
              style={[
                styles.modalInput,
                scheduleErrors.scheduledEndDate ? styles.inputError : null,
              ]}
            />
            {scheduleErrors.scheduledEndDate ? (
              <Text style={styles.fieldErrorText}>
                {scheduleErrors.scheduledEndDate}
              </Text>
            ) : null}

            <Text style={styles.fieldLabel}>Notes (Optional)</Text>
            <TextInput
              accessibilityLabel="Schedule notes"
              value={scheduleNotes}
              onChangeText={setScheduleNotes}
              placeholder="Team arrival or site prep notes..."
              placeholderTextColor={TEXT_MUTED}
              style={styles.modalInput}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save Schedule"
              disabled={scheduleMutation.loading}
              onPress={handleSubmitSchedule}
              style={({ pressed }) => [
                styles.modalPrimaryBtn,
                scheduleMutation.loading && styles.disabledBtn,
                pressed && !scheduleMutation.loading && styles.btnPressed,
              ]}
            >
              {scheduleMutation.loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.modalPrimaryBtnText}>Save Schedule</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* OPTIONS MENU MODAL (Three dots) */}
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
          <Pressable
            style={styles.modalMenuCard}
            onPress={e => e.stopPropagation()}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View Project Details"
              style={styles.modalMenuItem}
              onPress={() => {
                setMenuVisible(false);
                onViewProjectDetails?.();
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <FileText size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>
                  View Project Details
                </Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Download Agreement PDF"
              style={styles.modalMenuItem}
              onPress={() => {
                setMenuVisible(false);
                handleDownloadAgreement();
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <Download size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>
                  Download Agreement PDF
                </Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Raise a Dispute"
              style={styles.modalMenuItem}
              onPress={() => {
                setMenuVisible(false);
                onRaiseDispute?.();
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <Shield size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>Raise a Dispute</Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Need Help"
              style={[styles.modalMenuItem, styles.modalMenuItemLast]}
              onPress={() => {
                setMenuVisible(false);
                if (onNeedHelp) {
                  onNeedHelp();
                } else {
                  onChat?.();
                }
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <HelpCircle size={18} color="#141414" strokeWidth={2} />
                </View>
                <Text style={styles.modalMenuItemText}>Need Help</Text>
              </View>
              <ChevronRight size={18} color="#4A4A4A" strokeWidth={2.2} />
            </Pressable>
          </Pressable>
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
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECECEC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  statusTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 12,
    color: '#787A76',
    letterSpacing: 0.5,
    includeFontPadding: false,
  },

  /* Badges */
  delayedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  delayedBadgeText: {
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  paymentChip: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  paymentChipText: {
    fontFamily: 'Manrope',
    fontSize: 10,
    fontWeight: '700',
  },
  estBadge: {
    minWidth: 120,
    height: 24,
    backgroundColor: '#FFF8EA',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'Manrope',
    lineHeight: 10,
    color: '#D97706',
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  valueBadge: {
    minWidth: 150,
    height: 22,
    backgroundColor: '#007E3E1A',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 10,
    color: '#007E3E',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  completedBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: 'Manrope',
    lineHeight: 10,
    color: GREEN,
    textTransform: 'uppercase',
    includeFontPadding: false,
  },
  agreementChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: GREEN_LIGHT,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  agreementChipText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '700',
    color: GREEN,
  },

  /* More Details */
  detailsList: {
    marginTop: 14,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  detailLabel: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '500',
    color: '#787A76',
  },
  detailValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 14,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    color: '#141414',
    includeFontPadding: false,
  },
  detailCostValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 16,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    color: GREEN,
    includeFontPadding: false,
  },
  detailDivider: {
    height: 1,
    backgroundColor: '#F5F5F5',
  },

  /* Defect Liability Period */
  dlpDescription: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '400',
    color: '#787A76',
    marginTop: 6,
    lineHeight: 18,
    marginBottom: 14,
  },
  dlpBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },
  dlpBoxTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activeBadge: {
    backgroundColor: GREEN_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadgeText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
  },
  dlpDurationText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '600',
    color: '#141414',
  },
  dlpBoxBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dlpCol: {
    gap: 4,
  },
  dlpLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '500',
    color: '#787A76',
  },
  dlpValue: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontSize: 15,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    color: '#141414',
    includeFontPadding: false,
  },

  /* Progress Row */
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#EFEFEF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
  },

  /* Action Buttons */
  statusActionsStack: {
    gap: 10,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: BUTTON_GRAY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryGreenBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F0F9F4',
    borderWidth: 1,
    borderColor: '#CFE5D8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryGreenBtnText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: GREEN,
  },
  actionBtnPressed: {
    opacity: 0.8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },

  /* Milestones */
  milestonesList: {
    marginBottom: 16,
  },
  milestoneItemWrap: {
    paddingVertical: 8,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  milestoneBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  milestoneTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    textDecorationLine: 'underline',
  },
  linkTextGreen: {
    color: GREEN,
  },
  linkTextMuted: {
    color: TEXT_MUTED,
  },
  balanceRemainingBanner: {
    backgroundColor: '#FEECEC',
    height: 32,
    borderRadius: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginTop: 8,
    marginBottom: 2,
  },
  balanceBannerPressed: {
    opacity: 0.85,
  },
  balanceRemainingText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#E53935',
    letterSpacing: 0.2,
  },
  checkCircleContainer: {
    marginRight: 12,
  },
  checkedCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uncheckedCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: '#D1D5DB',
  },
  milestoneInfoCol: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestoneSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },
  milestoneAmountCol: {
    alignItems: 'flex-end',
  },
  milestoneAmount: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    lineHeight: 16,
    letterSpacing: -0.28,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  milestonePercent: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    marginTop: 2,
  },

  /* Update Milestone Status Button */
  updateMilestoneBtn: {
    width: 306,
    maxWidth: '100%',
    height: 36,
    alignSelf: 'center',
    borderRadius: 100,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  updateMilestoneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  updateMilestoneText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 12,
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  btnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },

  /* Timeline updates */
  updateItem: {
    gap: 6,
    paddingBottom: 10,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  updateMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updateProgressText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
  },
  updateNoteText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 18,
    color: '#3E3E3E',
  },
  updateThumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },

  /* Documents & Images */
  imageGalleryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  galleryImage: {
    flex: 1,
    height: 84,
    borderRadius: 14,
    backgroundColor: '#F0F0F0',
  },
  moreImagesBox: {
    flex: 1,
    height: 84,
    borderRadius: 14,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreImagesText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    marginTop: 4,
  },
  uploadPhotoFullBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: BUTTON_GRAY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  /* Customer Card */
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E0E0E0',
  },
  customerMonogramBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerMonogramText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: GREEN,
  },
  customerInfoCol: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  customerMemberSince: {
    fontSize: 12.5,
    fontWeight: '400',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 14,
  },
  viewDetailsBtn: {
    width: 306,
    maxWidth: '100%',
    height: 36,
    alignSelf: 'center',
    borderRadius: 100,
    backgroundColor: '#007E3E',
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  viewDetailsBtnText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    lineHeight: 12,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Form Modals */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  formModalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    gap: 12,
  },
  formModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  formModalTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: TEXT_DARK,
  },
  progressSliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressSliderVal: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },
  progressPresetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pctChip: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  pctChipActive: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  pctChipText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: TEXT_MUTED,
  },
  pctChipTextActive: {
    color: '#FFFFFF',
  },
  progressStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: BUTTON_GRAY,
  },
  stepperBtnText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    color: TEXT_DARK,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontSize: 12.5,
    fontWeight: '600',
    color: TEXT_DARK,
  },
  modalInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 12,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: TEXT_DARK,
    backgroundColor: '#FFFFFF',
  },
  modalTextArea: {
    minHeight: 84,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 12,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: TEXT_DARK,
    textAlignVertical: 'top',
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  fieldErrorText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: '#EF4444',
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pickerBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CFE5D8',
    backgroundColor: '#F0F9F4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  pickerBtnText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: GREEN,
  },
  attachedCountText: {
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '600',
    color: GREEN,
  },
  modalPrimaryBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  modalPrimaryBtnText: {
    fontFamily: 'Manrope',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  disabledBtn: {
    opacity: 0.6,
  },

  /* Modal Menu (Three dots) */
  modalMenuCard: {
    width: '100%',
    minHeight: 275,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
    paddingTop: 14,
    paddingBottom: 42,
    paddingHorizontal: 20,
    justifyContent: 'space-evenly',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  modalMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  modalMenuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalMenuItemText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    color: '#141414',
    includeFontPadding: false,
  },
});

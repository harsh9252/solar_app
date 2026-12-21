import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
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
  Camera,
  Download,
  FileText,
  Image as ImageIcon,
  MoreHorizontal,
  Upload,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { downloadFile } from '../../../../api/files';
import {
  downloadProjectAgreement,
  getProjectDetail,
  getProjectErrorMessage,
  getVendorProjectDetail,
  ProjectDetail,
  ProjectDocument,
  ProjectPhoto,
  uploadProjectDocuments,
} from '../../../../api/projects';
import { pickCamera, pickDocument, pickImage } from '../../../../api/upload';
import { useApi } from '../../../../hooks/useApi';
import { useMutation } from '../../../../hooks/useMutation';
import { formatDate } from '../../../../utils/format';
import AuthImage from '../../../components/common/AuthImage';
import StatusBanner from '../../../components/common/StatusBanner';
import ProjectMoreSheet from './ProjectMoreSheet';
import ProjectDetailsScreen from './ProjectDetailsScreen';

const GREEN = '#007E3E';
const INK_TITLE = '#3E3E3E';
const MUTED = '#787A76';
const BORDER = '#E6E5E0';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PHOTO_GAP = 10;
const PHOTO_SIZE = Math.floor((SCREEN_WIDTH - 32 - PHOTO_GAP * 2) / 3);

type FilterTab = 'All' | 'Photos' | 'Documents';

interface PhotoItem {
  id: string;
  uri: string;
  name?: string;
}

interface DocumentItem {
  id: string;
  name: string;
  type: 'PDF' | 'DOC';
  size: string;
  date: string;
  url: string;
}

export type PhotosAndDocumentsScreenProps = {
  onBack?: () => void;
  onMore?: () => void;
  onDownloadDocument?: (doc: DocumentItem) => void;
  onPhotoPress?: (photo: PhotoItem) => void;
  onUploaded?: (updated: ProjectDetail) => void;
  projectTitle?: string;
  projectId?: string;
  projectCode?: string;
  isVendor?: boolean;
};

export default function PhotosAndDocumentsScreen({
  onBack,
  onMore,
  onDownloadDocument,
  onPhotoPress,
  onUploaded,
  projectTitle = 'Solar Project',
  projectId,
  projectCode,
  isVendor = false,
}: PhotosAndDocumentsScreenProps) {
  const insets = useSafeAreaInsets();
  const resolvedCode = projectCode || projectId || '';
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAgreement, setDownloadingAgreement] = useState(false);

  const {
    data: detail,
    loading,
    refreshing,
    error,
    refresh,
    setData,
  } = useApi<ProjectDetail>(
    signal =>
      isVendor
        ? getVendorProjectDetail(resolvedCode, signal)
        : getProjectDetail(resolvedCode, signal),
    {
      enabled: Boolean(resolvedCode),
      deps: [resolvedCode, isVendor],
    },
  );

  const uploadMutation = useMutation(
    (payload: {
      photos?: Awaited<ReturnType<typeof pickImage>>;
      files?: Awaited<ReturnType<typeof pickDocument>>;
    }) => uploadProjectDocuments(resolvedCode, payload),
    {
      onSuccess: updated => {
        setActionError(null);
        setData(updated);
        onUploaded?.(updated);
      },
      onError: err => {
        setActionError(getProjectErrorMessage(err));
      },
    },
  );

  const photosList = useMemo<PhotoItem[]>(() => {
    if (!detail) return [];
    const seen = new Set<string>();
    const combined: ProjectPhoto[] = [
      ...detail.photos,
      ...detail.updates.flatMap(u => u.photos),
      ...detail.milestones.flatMap(m => m.proofPhotos),
    ];
    return combined
      .filter(p => {
        if (!p.url || seen.has(p.url)) return false;
        seen.add(p.url);
        return true;
      })
      .map(p => ({ id: p.id, uri: p.url, name: p.name }));
  }, [detail]);

  const docsList = useMemo<DocumentItem[]>(() => {
    if (!detail) return [];
    const seen = new Set<string>();
    const combined: ProjectDocument[] = [
      ...detail.documents,
      ...detail.updates.flatMap(u => u.files),
      ...detail.milestones.flatMap(m => m.proofFiles),
    ];
    return combined
      .filter(d => {
        if (!d.url || seen.has(d.url)) return false;
        seen.add(d.url);
        return true;
      })
      .map(d => ({
        id: d.id,
        name: d.name,
        type: d.fileType === 'PDF' ? 'PDF' : 'DOC',
        size: d.sizeLabel || '—',
        date: formatDate(d.createdAt),
        url: d.url,
      }));
  }, [detail]);

  const handleUploadPhotos = async (fromCamera: boolean) => {
    if (!resolvedCode || uploadMutation.loading) return;
    setActionError(null);
    try {
      const picked = fromCamera
        ? await pickCamera({ quality: 0.7, maxWidth: 1600, maxHeight: 1600 })
        : await pickImage({
            allowMultiple: true,
            quality: 0.7,
            maxWidth: 1600,
            maxHeight: 1600,
          });
      if (picked.length > 0) {
        await uploadMutation.mutate({ photos: picked });
      }
    } catch (err) {
      setActionError(getProjectErrorMessage(err));
    }
  };

  const handleUploadFiles = async () => {
    if (!resolvedCode || uploadMutation.loading) return;
    setActionError(null);
    try {
      const picked = await pickDocument({ allowMultiple: true });
      if (picked.length > 0) {
        const photos = picked.filter(f => f.type.startsWith('image/'));
        const files = picked.filter(f => !f.type.startsWith('image/'));
        await uploadMutation.mutate({ photos, files });
      }
    } catch (err) {
      setActionError(getProjectErrorMessage(err));
    }
  };

  const handleDownloadDoc = async (doc: DocumentItem) => {
    if (onDownloadDocument) {
      onDownloadDocument(doc);
      return;
    }
    if (!doc.url || downloadingId) return;
    setDownloadingId(doc.id);
    setActionError(null);
    try {
      await downloadFile(doc.url, doc.name, { share: true });
    } catch (err) {
      const msg = getProjectErrorMessage(err);
      setActionError(msg);
      Alert.alert('Download failed', msg);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAgreement = async () => {
    if (!resolvedCode || downloadingAgreement) return;
    setDownloadingAgreement(true);
    setActionError(null);
    try {
      await downloadProjectAgreement(resolvedCode, {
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

  if (viewingDetails) {
    return (
      <ProjectDetailsScreen
        projectCode={resolvedCode}
        isVendor={isVendor}
        onBack={() => setViewingDetails(false)}
        title="Project Details"
        subtitle={`${detail?.title || projectTitle} • ID: ${detail?.code || resolvedCode}`}
      />
    );
  }

  const tabs: FilterTab[] = ['All', 'Photos', 'Documents'];
  const headerSubtitle = `${detail?.title || projectTitle} • ID: ${detail?.code || resolvedCode}`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Photos & Documents</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {headerSubtitle}
          </Text>
        </View>

        <Pressable
          accessibilityLabel="More options"
          accessibilityRole="button"
          onPress={() => {
            setMoreMenuOpen(true);
            onMore?.();
          }}
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
        >
          <MoreHorizontal size={20} color="#141414" strokeWidth={2.2} />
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
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 36 },
          ]}
          refreshControl={
            resolvedCode ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  void refresh();
                }}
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
              style={styles.bannerGap}
            />
          ) : null}

          {/* Filter Tabs */}
          <View style={styles.filterTabsRow}>
            {tabs.map(tab => {
              const isSelected = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setActiveTab(tab)}
                  style={({ pressed }) => [
                    styles.filterTab,
                    isSelected ? styles.filterTabActive : styles.filterTabInactive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      isSelected
                        ? styles.filterTabTextActive
                        : styles.filterTabTextInactive,
                    ]}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Upload Actions Row */}
          {resolvedCode ? (
            <View style={styles.uploadActionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add Camera Photo"
                disabled={uploadMutation.loading}
                onPress={() => handleUploadPhotos(true)}
                style={({ pressed }) => [
                  styles.uploadActionBtn,
                  uploadMutation.loading && styles.disabledBtn,
                  pressed && !uploadMutation.loading && styles.pressed,
                ]}
              >
                <Camera size={15} color={GREEN} strokeWidth={2.2} />
                <Text style={styles.uploadActionText}>Camera</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Photos"
                disabled={uploadMutation.loading}
                onPress={() => handleUploadPhotos(false)}
                style={({ pressed }) => [
                  styles.uploadActionBtn,
                  uploadMutation.loading && styles.disabledBtn,
                  pressed && !uploadMutation.loading && styles.pressed,
                ]}
              >
                <ImageIcon size={15} color={GREEN} strokeWidth={2.2} />
                <Text style={styles.uploadActionText}>Photos</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Upload Document"
                disabled={uploadMutation.loading}
                onPress={handleUploadFiles}
                style={({ pressed }) => [
                  styles.uploadActionBtn,
                  uploadMutation.loading && styles.disabledBtn,
                  pressed && !uploadMutation.loading && styles.pressed,
                ]}
              >
                {uploadMutation.loading ? (
                  <ActivityIndicator size="small" color={GREEN} />
                ) : (
                  <>
                    <Upload size={15} color={GREEN} strokeWidth={2.2} />
                    <Text style={styles.uploadActionText}>Upload Doc</Text>
                  </>
                )}
              </Pressable>
            </View>
          ) : null}

          {/* Recent Photos Section */}
          {(activeTab === 'All' || activeTab === 'Photos') && (
            <View style={styles.sectionWrap}>
              <Text style={styles.sectionHeading}>Recent Photos</Text>
              {photosList.length === 0 ? (
                <Text style={styles.emptySectionText}>No photos uploaded yet.</Text>
              ) : (
                <View style={styles.photosGrid}>
                  {photosList.map(photo => (
                    <Pressable
                      key={photo.id}
                      accessibilityRole="button"
                      onPress={() => onPhotoPress?.(photo)}
                      style={({ pressed }) => [
                        styles.photoWrapper,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={styles.photoFallback}>
                        <ImageIcon size={22} color="#9E9E9E" />
                      </View>
                      <AuthImage
                        source={{ uri: photo.uri }}
                        style={styles.photoImg}
                        resizeMode="cover"
                      />
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Recent Documents Section */}
          {(activeTab === 'All' || activeTab === 'Documents') && (
            <View style={[styles.sectionWrap, { marginTop: 24 }]}>
              <Text style={styles.sectionHeading}>Recent Documents</Text>

              {resolvedCode ? (
                <View style={styles.documentItem}>
                  <View style={[styles.docBadgeFrame, styles.docBadgePdf]}>
                    <Text style={[styles.docBadgeText, styles.docBadgeTextPdf]}>
                      PDF
                    </Text>
                  </View>
                  <View style={styles.docInfoCol}>
                    <Text style={styles.docTitle} numberOfLines={1}>
                      {`${resolvedCode}_agreement.pdf`}
                    </Text>
                    <Text style={styles.docSubtitle}>
                      Project Agreement • Authorised PDF
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Download project agreement"
                    disabled={downloadingAgreement}
                    onPress={handleDownloadAgreement}
                    style={({ pressed }) => [
                      styles.docDownloadBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    {downloadingAgreement ? (
                      <ActivityIndicator size="small" color={GREEN} />
                    ) : (
                      <Download size={14} color="#787A76" strokeWidth={2} />
                    )}
                  </Pressable>
                </View>
              ) : null}

              {docsList.length === 0 ? (
                <Text style={styles.emptySectionText}>
                  No additional documents uploaded yet.
                </Text>
              ) : (
                <View style={styles.documentsList}>
                  {docsList.map(doc => {
                    const isPdf = doc.type === 'PDF';
                    const isDownloading = downloadingId === doc.id;
                    return (
                      <View key={doc.id} style={styles.documentItem}>
                        <View
                          style={[
                            styles.docBadgeFrame,
                            isPdf ? styles.docBadgePdf : styles.docBadgeDoc,
                          ]}
                        >
                          <Text
                            style={[
                              styles.docBadgeText,
                              isPdf ? styles.docBadgeTextPdf : styles.docBadgeTextDoc,
                            ]}
                          >
                            {doc.type}
                          </Text>
                        </View>

                        <View style={styles.docInfoCol}>
                          <Text style={styles.docTitle} numberOfLines={1}>
                            {doc.name}
                          </Text>
                          <Text style={styles.docSubtitle}>
                            {[doc.type, doc.size, doc.date]
                              .filter(v => v && v !== '—')
                              .join(' • ') || doc.type}
                          </Text>
                        </View>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Download ${doc.name}`}
                          disabled={Boolean(downloadingId)}
                          onPress={() => handleDownloadDoc(doc)}
                          style={({ pressed }) => [
                            styles.docDownloadBtn,
                            pressed && styles.pressed,
                          ]}
                        >
                          {isDownloading ? (
                            <ActivityIndicator size="small" color={GREEN} />
                          ) : (
                            <Download size={14} color="#787A76" strokeWidth={2} />
                          )}
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      )}

      {/* More Options Bottom Sheet */}
      <ProjectMoreSheet
        visible={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        onViewProjectDetails={() => setViewingDetails(true)}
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
    alignItems: 'center',
    padding: 24,
  },
  bannerGap: {
    marginBottom: 14,
  },

  /* Header */
  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: 0,
    color: INK_TITLE,
    textAlign: 'center',
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: MUTED,
    textAlign: 'center',
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
  },

  /* Filter Tabs */
  filterTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  filterTab: {
    height: 35,
    borderRadius: 100,
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: GREEN,
    shadowColor: '#0D7C5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  filterTabInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
  },
  filterTabText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0,
  },
  filterTabTextActive: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  filterTabTextInactive: {
    fontWeight: '400',
    color: MUTED,
  },

  /* Upload actions */
  uploadActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  uploadActionBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CFE5D8',
    backgroundColor: '#F0F9F4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadActionText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12.5,
    color: GREEN,
  },
  disabledBtn: {
    opacity: 0.6,
  },

  /* Section */
  sectionWrap: {
    gap: 12,
  },
  sectionHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: INK_TITLE,
    includeFontPadding: false,
  },
  emptySectionText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED,
    paddingVertical: 8,
  },

  /* Photos Grid */
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PHOTO_GAP,
  },
  photoWrapper: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#EEEEEE',
    position: 'relative',
  },
  photoImg: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: 10,
    zIndex: 2,
  },
  photoFallback: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAEAEA',
    zIndex: 1,
  },

  /* Documents List */
  documentsList: {
    gap: 12,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  docBadgeFrame: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docBadgePdf: {
    backgroundColor: 'rgba(229, 115, 115, 0.1)',
  },
  docBadgeDoc: {
    backgroundColor: '#E3F2FD',
  },
  docBadgeText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  docBadgeTextPdf: {
    color: '#E57373',
  },
  docBadgeTextDoc: {
    color: '#1E88E5',
  },
  docInfoCol: {
    flex: 1,
    gap: 4,
  },
  docTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
    color: '#000000',
  },
  docSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: MUTED,
  },
  docDownloadBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

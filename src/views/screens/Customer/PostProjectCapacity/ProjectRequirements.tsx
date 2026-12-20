import React from 'react';
import {
  ActivityIndicator,
  Image,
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
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  formatSolutionTypesLabel,
  RequirementDraftFile,
} from '../../../../api/requirements';
import AuthImage from '../../../components/common/AuthImage';
import StatusBanner from '../../../components/common/StatusBanner';
import {
  POST_REQUIREMENT_HEADER_TOP,
  POST_REQUIREMENT_HEADING,
  PostRequirementBackButton,
} from './postRequirementShared';

const GREEN = '#007E3E';
const INK = '#141414';
const PAGE = 20;

export type ProjectRequirementsReviewData = {
  title?: string;
  propertyType?: string | null;
  systemTypes?: string[];
  solarCapacity?: number;
  batteryCapacity?: number;
  location?: string;
  state?: string;
  city?: string;
  area?: string;
  pincode?: string;
  files?: string[];
  photos?: RequirementDraftFile[];
  notes?: string;
};

type ProjectRequirementsScreenProps = {
  data?: ProjectRequirementsReviewData;
  loading?: boolean;
  error?: string | null;
  submitLabel?: string;
  onDismissError?: () => void;
  onBack?: () => void;
  onPost?: () => void;
  onEditLocation?: () => void;
  onEditSystemSize?: () => void;
  onEditSpecifications?: () => void;
  onEditDocuments?: () => void;
};

function Card({
  label,
  onEdit,
  isDocumentCard = false,
  children,
}: {
  label: string;
  onEdit?: () => void;
  isDocumentCard?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.card, isDocumentCard && styles.documentCard]}>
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
  isInstrumentFont = false,
  thumbnail,
}: {
  icon: typeof Home;
  title: string;
  subtitle?: string;
  isInstrumentFont?: boolean;
  thumbnail?: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      {thumbnail ?? (
        <View style={styles.iconCircle}>
          <Icon size={18} color={GREEN} strokeWidth={1.9} />
        </View>
      )}
      <View style={styles.rowCopy}>
        <Text
          numberOfLines={1}
          style={[
            styles.rowTitle,
            isInstrumentFont && styles.instrumentSemiBold,
          ]}
        >
          {title}
        </Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

function isImageDraft(file: RequirementDraftFile): boolean {
  if (file.type?.startsWith('image/')) return true;
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp')
  );
}

export default function ProjectRequirementsScreen({
  data,
  loading = false,
  error = null,
  submitLabel = 'Post Project',
  onDismissError,
  onBack,
  onPost,
  onEditLocation,
  onEditSystemSize,
  onEditSpecifications,
  onEditDocuments,
}: ProjectRequirementsScreenProps) {
  const insets = useSafeAreaInsets();

  const locationText =
    data?.location ||
    [data?.city, data?.state].filter(Boolean).join(', ') ||
    'Location not selected';
  const locationSubtitle = [data?.area, data?.pincode].filter(Boolean).join(' · ');
  const capacityText = data?.solarCapacity
    ? `${data.solarCapacity} kWp System Capacity`
    : 'Capacity specified';
  const propertyText = data?.propertyType
    ? `${data.propertyType.charAt(0).toUpperCase() + data.propertyType.slice(1)} Property`
    : 'Residential Property';
  const solutionText = formatSolutionTypesLabel(data?.systemTypes ?? []);
  const photos: RequirementDraftFile[] =
    data?.photos && data.photos.length > 0
      ? data.photos
      : (data?.files ?? []).map((uri, idx) => ({
          uri,
          name: uri.split('/').pop() || `photo_${idx + 1}.jpg`,
          type: 'image/jpeg',
        }));
  const notesText = data?.notes?.trim() || '';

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

        <Text style={styles.heading}>Review your project requirements</Text>

        {/* Location Card */}
        <Card label="LOCATION" onEdit={onEditLocation}>
          <DetailRow
            icon={MapPin}
            subtitle={locationSubtitle || undefined}
            title={locationText}
          />
        </Card>

        {/* System Size Card */}
        <Card label="SYSTEM SIZE" onEdit={onEditSystemSize}>
          <DetailRow
            icon={Zap}
            subtitle={data?.title || 'System requirement'}
            title={capacityText}
          />
        </Card>

        {/* Specifications Card */}
        <Card label="SPECIFICATIONS" onEdit={onEditSpecifications}>
          <DetailRow
            icon={SolarPanel}
            subtitle={data?.title || 'Selected solar solution'}
            title={solutionText}
          />
          <View style={styles.divider} />
          <DetailRow
            icon={Home}
            subtitle="Property category"
            title={propertyText}
          />
        </Card>

        {/* Documents Card */}
        <Card label="DOCUMENTS" isDocumentCard onEdit={onEditDocuments}>
          {photos.length === 0 ? (
            <DetailRow
              icon={FileText}
              subtitle="No photos selected"
              title="Tap Edit to add photos"
              isInstrumentFont
            />
          ) : (
            photos.map((photo, idx) => {
              const showImg = isImageDraft(photo);
              const thumb = showImg ? (
                photo.isExisting ? (
                  <AuthImage
                    source={{ uri: photo.uri }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                ) : (
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                )
              ) : undefined;
              return (
                <DetailRow
                  key={photo.id || `${photo.uri}-${idx}`}
                  icon={FileText}
                  thumbnail={thumb}
                  subtitle={
                    photo.size
                      ? `${Math.max(1, Math.round(photo.size / 1024))} KB · Attached`
                      : 'Attached'
                  }
                  title={photo.name}
                  isInstrumentFont
                />
              );
            })
          )}
          {notesText ? (
            <>
              <View style={styles.divider} />
              <View style={styles.row}>
                <View style={styles.iconCircle}>
                  <StickyNote size={18} color={GREEN} strokeWidth={1.9} />
                </View>
                <View style={styles.rowCopy}>
                  <Text style={styles.instrumentSemiBold}>Additional notes</Text>
                  <Text style={styles.notesBody}>{notesText}</Text>
                </View>
              </View>
            </>
          ) : null}
        </Card>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityLabel={submitLabel}
          accessibilityRole="button"
          accessibilityState={{ disabled: loading, busy: loading }}
          disabled={loading}
          onPress={onPost}
          style={({ pressed }) => [
            styles.postButton,
            loading && styles.postButtonDisabled,
            pressed && !loading && styles.pressed,
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.postText}>{submitLabel}</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PAGE,
    paddingBottom: 6,
  },

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: PAGE,
    paddingTop: 6,
    paddingBottom: 20,
    gap: 14,
  },

  heading: {
    ...POST_REQUIREMENT_HEADING,
    marginBottom: 4,
  },

  card: {
    width: '100%',
    maxWidth: 342,
    minHeight: 111,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    gap: 14,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
    alignSelf: 'center',
  },
  documentCard: {
    minHeight: 160,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    color: '#8C8C8C',
    fontFamily: 'Manrope',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  edit: {
    width: 45,
    height: 19,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    color: GREEN,
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 2,
  },

  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    padding: 10,
    opacity: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
  },
  thumb: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  rowCopy: { flex: 1, gap: 2, paddingTop: 2 },
  rowTitle: {
    color: INK,
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  rowSubtitle: {
    color: '#787A76',
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: 0,
    marginTop: 4,
  },
  instrumentSemiBold: {
    color: '#3E3E3E',
    fontFamily: 'Instrument Sans',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 15,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  notesBody: {
    color: '#787A76',
    fontFamily: 'Instrument Sans',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: 0,
    marginTop: 4,
  },

  footer: {
    paddingHorizontal: PAGE,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  postButton: {
    width: '100%',
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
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
  postButtonDisabled: {
    opacity: 0.65,
  },
  postText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});

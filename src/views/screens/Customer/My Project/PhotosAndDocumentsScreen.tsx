import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Download,
  Image as ImageIcon,
  MoreHorizontal,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
}

interface DocumentItem {
  id: string;
  name: string;
  type: 'PDF' | 'DOC';
  size: string;
  date: string;
}

const PHOTOS_DATA: PhotoItem[] = [
  {
    id: 'p1',
    uri: 'https://images.unsplash.com/photo-1745187946672-2c1d8cf26a2b?w=400&q=80',
  },
  {
    id: 'p2',
    uri: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=400&q=80',
  },
  {
    id: 'p3',
    uri: 'https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?w=400&q=80',
  },
  {
    id: 'p4',
    uri: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=400&q=80',
  },
  {
    id: 'p5',
    uri: 'https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?w=400&q=80',
  },
  {
    id: 'p6',
    uri: 'https://images.unsplash.com/photo-1548337138-e87d889cc369?w=400&q=80',
  },
];

const DOCUMENTS_DATA: DocumentItem[] = [
  {
    id: 'd1',
    name: 'Rooftop_Structural_Analysis.pdf',
    type: 'PDF',
    size: '4.2 MB',
    date: '14 Oct 2026',
  },
  {
    id: 'd2',
    name: 'Electrical_Single_Line_Diagram.dwg',
    type: 'DOC',
    size: '8.1 MB',
    date: '12 Oct 2026',
  },
  {
    id: 'd3',
    name: 'Net_Metering_Approval_Letter.pdf',
    type: 'PDF',
    size: '1.8 MB',
    date: '09 Oct 2026',
  },
];

export type PhotosAndDocumentsScreenProps = {
  onBack?: () => void;
  onMore?: () => void;
  onDownloadDocument?: (doc: DocumentItem) => void;
  onPhotoPress?: (photo: PhotoItem) => void;
  projectTitle?: string;
  projectId?: string;
};

export default function PhotosAndDocumentsScreen({
  onBack,
  onMore,
  onDownloadDocument,
  onPhotoPress,
  projectTitle = 'Rooftop Solar',
  projectId = 'ZBE-99201',
}: PhotosAndDocumentsScreenProps) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewingDetails, setViewingDetails] = useState(false);

  if (viewingDetails) {
    return (
      <ProjectDetailsScreen
        onBack={() => setViewingDetails(false)}
        title="Project Details"
        subtitle={`${projectTitle} • ID: ${projectId}`}
      />
    );
  }

  const tabs: FilterTab[] = ['All', 'Photos', 'Documents'];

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
          <Text style={styles.headerSubtitle}>
            {projectTitle} • ID: {projectId}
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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 36 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Tabs */}
        <View style={styles.filterTabsRow}>
          {tabs.map((tab) => {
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

        {/* Recent Photos Section */}
        {(activeTab === 'All' || activeTab === 'Photos') && (
          <View style={styles.sectionWrap}>
            <Text style={styles.sectionHeading}>Recent Photos</Text>
            <View style={styles.photosGrid}>
              {PHOTOS_DATA.map((photo) => (
                <Pressable
                  key={photo.id}
                  accessibilityRole="button"
                  onPress={() => onPhotoPress?.(photo)}
                  style={({ pressed }) => [
                    styles.photoWrapper,
                    pressed && styles.pressed,
                  ]}
                >
                  {/* Fallback icon behind image */}
                  <View style={styles.photoFallback}>
                    <ImageIcon size={22} color="#9E9E9E" />
                  </View>
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.photoImg}
                    resizeMode="cover"
                  />
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Recent Documents Section */}
        {(activeTab === 'All' || activeTab === 'Documents') && (
          <View style={[styles.sectionWrap, { marginTop: 24 }]}>
            <Text style={styles.sectionHeading}>Recent Documents</Text>
            <View style={styles.documentsList}>
              {DOCUMENTS_DATA.map((doc) => {
                const isPdf = doc.type === 'PDF';
                return (
                  <View key={doc.id} style={styles.documentItem}>
                    {/* Badge Frame: 40x40, rounded 8 */}
                    <View
                      style={[
                        styles.docBadgeFrame,
                        isPdf
                          ? styles.docBadgePdf
                          : styles.docBadgeDoc,
                      ]}
                    >
                      <Text
                        style={[
                          styles.docBadgeText,
                          isPdf
                            ? styles.docBadgeTextPdf
                            : styles.docBadgeTextDoc,
                        ]}
                      >
                        {doc.type}
                      </Text>
                    </View>

                    {/* Document Meta Text */}
                    <View style={styles.docInfoCol}>
                      <Text style={styles.docTitle} numberOfLines={1}>
                        {doc.name}
                      </Text>
                      <Text style={styles.docSubtitle}>
                        {doc.type} • {doc.size} • {doc.date}
                      </Text>
                    </View>

                    {/* Download Icon Button */}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Download ${doc.name}`}
                      onPress={() => onDownloadDocument?.(doc)}
                      style={({ pressed }) => [
                        styles.docDownloadBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Download size={14} color="#787A76" strokeWidth={2} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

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
    marginBottom: 20,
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

  /* Photos Grid: 3 cols per row (108x108) */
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

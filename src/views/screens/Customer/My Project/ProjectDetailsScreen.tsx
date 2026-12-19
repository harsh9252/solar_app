import React, { useState } from 'react';
import {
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
  FileText,
  Home,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  StickyNote,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

const DOCUMENTS = [
  { id: '1', name: 'site_photo_1' },
  { id: '2', name: 'site_photo_2' },
  { id: '3', name: 'site_photo_3' },
];

type ProjectDetailsScreenProps = {
  onBack?: () => void;
  onCancelProject?: () => void;
  onRaiseDispute?: () => void;
  onNeedHelp?: () => void;
  title?: string;
  subtitle?: string;
};

export default function ProjectDetailsScreen({
  onBack,
  onCancelProject,
  onRaiseDispute,
  onNeedHelp,
  title = 'Project Details',
  subtitle = 'Rooftop Solar 5kW • ID: ZBE-99201',
}: ProjectDetailsScreenProps) {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const [viewingDispute, setViewingDispute] = useState(false);

  if (viewingDispute) {
    return (
      <RaiseDisputeScreen
        onBack={() => setViewingDispute(false)}
        projectTitle={subtitle.split('•')[0]?.trim() || 'Rooftop Solar'}
        projectId={subtitle.split('ID:')[1]?.trim() || 'ZBE-99201'}
      />
    );
  }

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
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSubtitle}>{subtitle}</Text>
        </View>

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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Location Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>LOCATION</Text>
          <View style={styles.row}>
            <View style={styles.iconWrapper}>
              <MapPin size={16} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.blackText}>Cape Town, Western Cape</Text>
              <Text style={styles.greyText}>Atlantic Seaboard Region</Text>
            </View>
          </View>
        </View>

        {/* System Size Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>SYSTEM SIZE</Text>
          <View style={styles.row}>
            <View style={styles.iconWrapper}>
              <Zap size={16} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.blackText}>3 kW System Capacity</Text>
              <Text style={styles.greyText}>Suitable for medium-sized homes</Text>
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
              <Text style={styles.blackText}>Solar Panels</Text>
              <Text style={styles.greyText}>
                Generate clean electricity from sunlight
              </Text>
            </View>
          </View>

          <View style={styles.innerDivider} />

          <View style={styles.row}>
            <View style={styles.iconWrapper}>
              <Home size={16} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.blackText}>Residential Property</Text>
              <Text style={styles.greyText}>Single family household setup</Text>
            </View>
          </View>
        </View>

        {/* Documents Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>DOCUMENTS</Text>

          {DOCUMENTS.map((doc) => (
            <View key={doc.id} style={styles.row}>
              <View style={styles.iconWrapper}>
                <FileText size={16} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.instrumentSemiBold}>{doc.name}</Text>
                <Text style={styles.greyText}>
                  2.4 MB • Uploaded successfully
                </Text>
              </View>
            </View>
          ))}

          <View style={styles.innerDivider} />

          <View style={styles.notesRow}>
            <View style={styles.iconWrapper}>
              <StickyNote size={16} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.instrumentSemiBold}>Additional notes</Text>
              <Text style={styles.notesBody}>
                Ut vel tincidunt lorem. Duis urna lacus, pharetra sed interdum
                nec, volutpat condimentum felis. Ut justo ipsum, sodales a dictum
                id, faucibus nec quam.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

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
        onCancelProject={onCancelProject}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  rowText: {
    flex: 1,
    gap: 4,
  },
  blackText: {
    color: '#000000',
    fontFamily: 'Instrument Sans',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 15,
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
    fontSize: 15,
    lineHeight: 15,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  notesBody: {
    color: MUTED,
    fontFamily: 'Instrument Sans',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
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
});

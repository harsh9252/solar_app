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
import { ArrowLeft, ChevronRight, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RaiseServiceRequestStep2Screen from './RaiseServiceRequestStep2Screen';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export interface SelectableProject {
  id: string;
  title: string;
  subtitle: string;
}

const DEFAULT_PROJECTS: SelectableProject[] = [
  {
    id: 'proj-1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
  },
  {
    id: 'proj-2',
    title: 'Solar Panel Array - 50 kW',
    subtitle: '20 kW • Residential • California',
  },
  {
    id: 'proj-3',
    title: 'Solar Farm - 100 kW',
    subtitle: '35 kW • Commercial • Texas',
  },
  {
    id: 'proj-4',
    title: 'Rooftop Solar - 5 kW',
    subtitle: '2 kW • Residential • New York',
  },
];

export type RaiseServiceRequestScreenProps = {
  projects?: SelectableProject[];
  onBack?: () => void;
  onSelectProject?: (project: SelectableProject) => void;
  onComplete?: () => void;
};

export default function RaiseServiceRequestScreen({
  projects = DEFAULT_PROJECTS,
  onBack,
  onSelectProject,
  onComplete,
}: RaiseServiceRequestScreenProps) {
  const insets = useSafeAreaInsets();
  const [selectedProject, setSelectedProject] = useState<SelectableProject | null>(null);

  if (selectedProject) {
    return (
      <RaiseServiceRequestStep2Screen
        projectTitle={selectedProject.title}
        projectId={selectedProject.id}
        onBack={() => setSelectedProject(null)}
        onSubmitSuccess={() => {
          setSelectedProject(null);
          onComplete?.();
          onBack?.();
        }}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top + 8,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back trigger */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backTrigger,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color={INK_DARK} strokeWidth={2.4} />
          </Pressable>

          {/* Centered Title */}
          <View style={styles.titleWrap}>
            <Text style={styles.headerTitle}>Raise Service Request</Text>
          </View>

          {/* Empty spacer to balance back button */}
          <View style={styles.spacer} />
        </View>

        {/* 2-Step Progress Bar (Step 1 of 2 -> 50%) */}
        <View style={styles.progressBarWrap}>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <Text style={styles.stepText}>Step 1 of 2</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Title: Select Project */}
        <Text style={styles.pageTitle}>Select Project</Text>

        {/* Cards List */}
        <View style={styles.cardsContainer}>
          {projects.map((project) => (
            <Pressable
              key={project.id}
              accessibilityRole="button"
              accessibilityLabel={`${project.title}, ${project.subtitle}`}
              onPress={() => {
                setSelectedProject(project);
                onSelectProject?.(project);
              }}
              style={({ pressed }) => [
                styles.projectCard,
                pressed && styles.pressed,
              ]}
            >
              {/* Left Accent Strip (width: 6, bg: #007E3E) */}
              <View style={styles.leftAccentStrip} />

              <View style={styles.cardInner}>
                {/* Sun icon in light-green square */}
                <View style={styles.iconBox}>
                  <Sun size={24} color={GREEN} strokeWidth={2.2} />
                </View>

                {/* Text Column */}
                <View style={styles.cardTextCol}>
                  <Text style={styles.cardTitle}>{project.title}</Text>
                  <Text style={styles.cardSubtitle}>{project.subtitle}</Text>
                </View>

                {/* Chevron Right */}
                <ChevronRight size={18} color={INK_DARK} strokeWidth={2.4} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 22,
    color: INK_DARK,
    includeFontPadding: false,
  },
  spacer: {
    width: 36,
  },

  /* Progress Bar */
  progressBarWrap: {
    marginTop: 14,
    gap: 6,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    backgroundColor: GREEN,
    borderRadius: 2,
  },
  stepText: {
    alignSelf: 'flex-end',
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  pageTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 26,
    lineHeight: 32,
    color: INK_DARK,
    marginTop: 12,
    marginBottom: 20,
    includeFontPadding: false,
  },

  /* Project Cards List */
  cardsContainer: {
    gap: 12,
    alignItems: 'center',
  },
  projectCard: {
    width: '100%',
    maxWidth: 342,
    height: 86,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    position: 'relative',
  },
  leftAccentStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: GREEN,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  cardInner: {
    flex: 1,
    padding: 16,
    paddingLeft: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextCol: {
    flex: 1,
    gap: 3,
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 15,
    lineHeight: 19,
    color: INK_DARK,
    includeFontPadding: false,
  },
  cardSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: MUTED_GRAY,
    includeFontPadding: false,
  },
});

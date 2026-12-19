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
  ChevronRight,
  Plus,
  Sun,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PostContractStep2Screen from './PostContractStep2Screen';
import LocationScreen from '../PostProjectCapacity/LocationScreen';
import CapacityScreen from '../PostProjectCapacity/CapacityScreen';
import ProjectLocation from '../PostProjectCapacity/ProjectLocation';
import ProjectPhotoScreen from '../PostProjectCapacity/ProjectPhotoScreen';
import ProjectRequirementsScreen from '../PostProjectCapacity/ProjectRequirements';
import ProjectAddedSuccessScreen from '../PostProjectCapacity/ProjectAddedSuccessScreen';

const GREEN = '#007E3E';
const INK_DARK = '#1F2937';
const TEXT_MUTED = '#787A76';
const PROGRESS_BG = '#E6EFE9';
const ICON_BG = '#ECF8F0';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface PendingProjectItem {
  id: string;
  title: string;
  subtitle: string;
  capacity?: string;
  type?: string;
  location?: string;
}

const DEFAULT_PROJECTS: PendingProjectItem[] = [
  {
    id: '1',
    title: 'Solar Array - 10 kW',
    subtitle: '5 kW • Residential • Chandigarh',
    capacity: '5 kW',
    type: 'Residential',
    location: 'Chandigarh',
  },
  {
    id: '2',
    title: 'Solar Panel Array - 50 kW',
    subtitle: '20 kW • Residential • California',
    capacity: '20 kW',
    type: 'Residential',
    location: 'California',
  },
  {
    id: '3',
    title: 'Solar Farm - 100 kW',
    subtitle: '35 kW • Commercial • Texas',
    capacity: '35 kW',
    type: 'Commercial',
    location: 'Texas',
  },
  {
    id: '4',
    title: 'Rooftop Solar - 5 kW',
    subtitle: '2 kW • Residential • New York',
    capacity: '2 kW',
    type: 'Residential',
    location: 'New York',
  },
];

export type MaintenancePendingProps = {
  projects?: PendingProjectItem[];
  onBack?: () => void;
  onAddNewProject?: () => void;
  onSelectProject?: (project: PendingProjectItem) => void;
};

type AddProjectStep =
  | 'solutions'
  | 'capacity_solar'
  | 'capacity_battery'
  | 'location'
  | 'about_project'
  | 'review'
  | 'success';

export default function MaintenancePending({
  projects = DEFAULT_PROJECTS,
  onBack,
  onAddNewProject,
  onSelectProject,
}: MaintenancePendingProps) {
  const insets = useSafeAreaInsets();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<PendingProjectItem | null>(null);
  const [isAddingNewProject, setIsAddingNewProject] = useState(false);
  const [addProjectStep, setAddProjectStep] = useState<AddProjectStep>('solutions');
  const [newProjectData, setNewProjectData] = useState<{
    title?: string;
    propertyType?: string | null;
    systemTypes?: string[];
    solarCapacity?: number;
    batteryCapacity?: number;
    location?: string;
    files?: string[];
    notes?: string;
  }>({});

  const handleCardPress = (project: PendingProjectItem) => {
    setSelectedId(project.id);
    setSelectedProject(project);
    onSelectProject?.(project);
  };

  const hasBattery =
    newProjectData.systemTypes?.includes('battery') ||
    newProjectData.systemTypes?.includes('solarBattery');

  if (isAddingNewProject) {
    if (addProjectStep === 'solutions') {
      return (
        <LocationScreen
          headerTitle="Add New Project"
          onBack={() => setIsAddingNewProject(false)}
          onContinue={(selection) => {
            setNewProjectData({
              title: selection.title,
              propertyType: selection.propertyType,
              systemTypes: selection.systemTypes,
            });
            setAddProjectStep('capacity_solar');
          }}
        />
      );
    }

    if (addProjectStep === 'capacity_solar') {
      return (
        <CapacityScreen
          headerTitle="Add New Project"
          sectionTitle="For Solar"
          stepText="Step 2 of 4"
          initialCapacity={3}
          onBack={() => setAddProjectStep('solutions')}
          onNext={(capacity) => {
            setNewProjectData((prev) => ({ ...prev, solarCapacity: capacity }));
            const batterySelected =
              newProjectData.systemTypes?.includes('battery') ||
              newProjectData.systemTypes?.includes('solarBattery');
            if (batterySelected) {
              setAddProjectStep('capacity_battery');
            } else {
              setAddProjectStep('location');
            }
          }}
        />
      );
    }

    if (addProjectStep === 'capacity_battery') {
      return (
        <CapacityScreen
          headerTitle="Add New Project"
          sectionTitle="For Battery"
          stepText="Step 2 of 4"
          initialCapacity={3}
          onBack={() => setAddProjectStep('capacity_solar')}
          onNext={(capacity) => {
            setNewProjectData((prev) => ({ ...prev, batteryCapacity: capacity }));
            setAddProjectStep('location');
          }}
        />
      );
    }

    if (addProjectStep === 'location') {
      return (
        <ProjectLocation
          headerTitle="Add New Project"
          onBack={() => {
            if (hasBattery) {
              setAddProjectStep('capacity_battery');
            } else {
              setAddProjectStep('capacity_solar');
            }
          }}
          onContinue={(selection) => {
            const loc = selection.mode === 'current'
              ? 'Cape Town, Western Cape'
              : (selection.query || 'Cape Town, Western Cape');
            setNewProjectData((prev) => ({ ...prev, location: loc }));
            setAddProjectStep('about_project');
          }}
        />
      );
    }

    if (addProjectStep === 'about_project') {
      return (
        <ProjectPhotoScreen
          headerTitle="Add New Project"
          onBack={() => setAddProjectStep('location')}
          onContinue={(selection) => {
            setNewProjectData((prev) => ({
              ...prev,
              files: selection.files,
              notes: selection.notes,
            }));
            setAddProjectStep('review');
          }}
        />
      );
    }

    if (addProjectStep === 'review') {
      return (
        <ProjectRequirementsScreen
          data={newProjectData}
          onBack={() => setAddProjectStep('about_project')}
          onEditLocation={() => setAddProjectStep('location')}
          onEditSystemSize={() => setAddProjectStep('capacity_solar')}
          onEditSpecifications={() => setAddProjectStep('solutions')}
          onEditDocuments={() => setAddProjectStep('about_project')}
          onPost={() => {
            setAddProjectStep('success');
          }}
        />
      );
    }

    return (
      <ProjectAddedSuccessScreen
        onPostProjectForContract={() => {
          setIsAddingNewProject(false);
          setAddProjectStep('solutions');
          const title = newProjectData.title || 'Rooftop Solar';
          const cap = newProjectData.solarCapacity || 3;
          const loc = newProjectData.location || 'Cape Town, Western Cape';
          const type = newProjectData.propertyType
            ? newProjectData.propertyType.charAt(0).toUpperCase() + newProjectData.propertyType.slice(1)
            : 'Residential';
          setSelectedProject({
            id: Date.now().toString(),
            title: `${title} - ${cap} kW`,
            subtitle: `${cap} kW • ${type} • ${loc}`,
          });
        }}
      />
    );
  }

  if (selectedProject) {
    return (
      <PostContractStep2Screen
        selectedProjectName={selectedProject.title}
        onBack={() => setSelectedProject(null)}
        onExplore={() => {
          setSelectedProject(null);
          onBack?.();
        }}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. TOP HEADER (Back button & "Post Contract")
         ================================================================== */}
      <View style={[styles.headerBlock, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          <Text style={styles.headerTitle}>Post Contract</Text>

          {/* Spacer to keep title centered */}
          <View style={styles.headerSpacer} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================
            HEADER CONTENT LAYOUT
            width: 342; height: 83; gap: 16px;
           ================================================================== */}
        <View style={styles.headerContentLayout}>
          {/* Progress Bar & Stepper (Step 1 of 2) */}
          <View style={styles.progressSection}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${(1 / 2) * 100}%` }]} />
            </View>
            <Text style={styles.stepText}>Step 1 of 2</Text>
          </View>

          {/* Heading: Select Project */}
          <Text style={styles.mainHeading}>Select Project</Text>
        </View>

        {/* ==================================================================
            3. + Add New Project BUTTON
           ================================================================== */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add New Project"
          onPress={() => {
            setAddProjectStep('solutions');
            setIsAddingNewProject(true);
            onAddNewProject?.();
          }}
          style={({ pressed }) => [
            styles.addProjectBtn,
            pressed && styles.pressed,
          ]}
        >
          <Plus size={16} color={GREEN} strokeWidth={2.5} />
          <Text style={styles.addProjectText}>Add New Project</Text>
        </Pressable>

        {/* ==================================================================
            4. PROJECT CARDS LIST
           ================================================================== */}
        <View style={styles.projectsList}>
          {projects.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => handleCardPress(item)}
                style={({ pressed }) => [
                  styles.projectCard,
                  isSelected && styles.projectCardSelected,
                  pressed && styles.pressed,
                ]}
              >
                {/* Left Green Accent Stripe */}
                <View style={styles.leftAccentStripe} />

                {/* Left Icon: Sun inside rounded mint container */}
                <View style={styles.projectIconWrap}>
                  <Sun size={24} color={GREEN} strokeWidth={2.2} />
                </View>

                {/* Middle Info Column */}
                <View style={styles.projectInfoCol}>
                  <Text style={styles.projectTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.projectSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>

                {/* Right Chevron */}
                <View style={styles.chevronWrap}>
                  <ChevronRight size={20} color="#3E3E3E" strokeWidth={2.2} />
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    lineHeight: 20,
    color: '#3E3E3E',
    textAlign: 'center',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  headerSpacer: {
    width: 36,
  },

  /* Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 6,
    gap: 16,
  },

  /* Header content layout */
  headerContentLayout: {
    width: '100%',
    maxWidth: 342,
    gap: 10,
  },

  /* Progress Section */
  progressSection: {
    width: '100%',
    gap: 4,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: PROGRESS_BG,
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: GREEN,
  },
  stepText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
    textAlign: 'right',
  },

  /* Main Heading: Select Project */
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: INK_DARK,
    letterSpacing: 0,
    marginTop: -2,
    includeFontPadding: false,
  },

  /* + Add New Project Button */
  addProjectBtn: {
    width: '100%',
    height: 40,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addProjectText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },

  /* Projects List */
  projectsList: {
    gap: 12,
    marginTop: 2,
  },
  projectCard: {
    width: '100%',
    height: 90,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingLeft: 20,
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  projectCardSelected: {
    borderColor: GREEN,
    backgroundColor: '#F9FDFB',
  },
  leftAccentStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: GREEN,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  projectIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: ICON_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectInfoCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  projectTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#000000',
    includeFontPadding: false,
  },
  projectSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: TEXT_MUTED,
  },
  chevronWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React from 'react';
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
  MapPin,
  Pencil,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export interface PostRequirementReviewScreenProps {
  variant?: 'requirement' | 'available';
  onBack?: () => void;
  onEditLocation?: () => void;
  onEditRequirement?: () => void;
  onEditDocuments?: () => void;
  onPostProject?: () => void;
}

export default function PostRequirementReviewScreen({
  variant = 'requirement',
  onBack,
  onEditLocation,
  onEditRequirement,
  onEditDocuments,
  onPostProject,
}: PostRequirementReviewScreenProps) {
  const insets = useSafeAreaInsets();
  const isAvailable = variant === 'available';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={10}
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={14} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.flex1}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.mainHeading}>
          {isAvailable
            ? 'Review your Available\nPost'
            : 'Review your project\nrequirements'}
        </Text>

        {/* Card 1: LOCATION */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>LOCATION</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit location"
              onPress={onEditLocation}
              style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
            >
              <Pencil size={13} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <MapPin size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Cape Town, Western Cape</Text>
              <Text style={styles.itemSubtitle}>Atlantic Seaboard Region</Text>
            </View>
          </View>
        </View>

        {/* Card 2: REQUIREMENT (hidden for Available Post) */}
        {!isAvailable && (
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>REQUIREMENT</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit requirement"
              onPress={onEditRequirement}
              style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
            >
              <Pencil size={13} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <Zap size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Solar Panels</Text>
              <Text style={styles.itemSubtitle}>55 Kwh</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <Zap size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Inverters</Text>
              <Text style={styles.itemSubtitle}>12 Units</Text>
            </View>
          </View>
        </View>
        )}

        {/* Card 3: DOCUMENTS */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>DOCUMENTS</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit documents"
              onPress={onEditDocuments}
              style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
            >
              <Pencil size={13} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <FileText size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>site_photo_1</Text>
              <Text style={styles.itemSubtitle}>2.4 MB • Uploaded successfully</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <FileText size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Additional notes</Text>
              <Text style={styles.notesText}>
                Ut vel tincidunt lorem. Duis urna lacus, pharetra sed interdum nec, volutpat condimentum felis. Ut justo ipsum, sodales a dictum id, faucibus nec quam.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Post Project Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post Project"
          onPress={onPostProject}
          style={({ pressed }) => [styles.postBtn, pressed && styles.pressed]}
        >
          <Text style={styles.postBtnText}>
            {isAvailable ? 'Post Requirement' : 'Post Project'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  flex1: {
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  backBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  mainHeading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 28,
    lineHeight: 34,
    color: '#111B15',
    marginBottom: 4,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 12,
    shadowColor: '#18221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#787A76',
    letterSpacing: 0.6,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 13,
    color: GREEN,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextCol: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  itemSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
  },
  notesText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    color: '#787A76',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  postBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

import React from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  FileText,
  MapPin,
  XCircle,
  Zap,
} from 'lucide-react-native';

const GREEN = '#007E3E';
const AMBER = '#F7B53A';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';

export interface B2BProjectCancelledScreenProps {
  onBack?: () => void;
}

export default function B2BProjectCancelledScreen({
  onBack,
}: B2BProjectCancelledScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#3E3E3E" strokeWidth={2.2} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Project Cancelled</Text>
          <Text style={styles.headerSubtitle}>
            14 September 2026 • Chandigarh
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Cancelled Badge */}
        <View style={styles.heroWrap}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <XCircle size={34} color={AMBER} strokeWidth={2.4} />
            </View>
          </View>
          <Text style={styles.heroTitle}>Project Cancelled</Text>
        </View>

        {/* Requirement */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>REQUIREMENT</Text>

          <View style={styles.reqRow}>
            <View style={styles.zapBox}>
              <Zap size={16} color={GREEN} strokeWidth={2.2} />
            </View>
            <View>
              <Text style={styles.reqTitle}>Solar Panels</Text>
              <Text style={styles.reqSub}>06 Units</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.reqRow}>
            <View style={styles.zapBox}>
              <Zap size={16} color={GREEN} strokeWidth={2.2} />
            </View>
            <View>
              <Text style={styles.reqTitle}>Inverters</Text>
              <Text style={styles.reqSub}>10 Units</Text>
            </View>
          </View>
        </View>

        {/* Location */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>LOCATION</Text>
          <View style={styles.reqRow}>
            <View style={styles.zapBox}>
              <MapPin size={16} color={GREEN} strokeWidth={2.2} />
            </View>
            <View>
              <Text style={styles.reqTitle}>Cape Town, Western Cape</Text>
              <Text style={styles.reqSub}>Atlantic Seaboard Region</Text>
            </View>
          </View>
        </View>

        {/* Documents */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>DOCUMENTS</Text>
          <View style={styles.docsRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=300',
              }}
              style={styles.docThumb}
            />
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=300',
              }}
              style={styles.docThumb}
            />
            <View style={styles.moreDocsTile}>
              <FileText size={18} color={GREEN} />
              <Text style={styles.moreDocsText}>+4 More</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.notesRow}>
            <View style={styles.notesIconBox}>
              <FileText size={16} color={GREEN} />
            </View>
            <View style={styles.notesCol}>
              <Text style={styles.notesTitle}>Additional notes</Text>
              <Text style={styles.notesBody}>
                Looking for competitive pricing from verified suppliers with
                reliable delivery timelines. Please include available brands,
                product specifications, warranty, and payment terms
              </Text>
            </View>
          </View>
        </View>

        {/* Posted On */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>POSTED ON</Text>
          <Text style={styles.postedDate}>12 Sep,2026</Text>
          <Text style={styles.cancelledDate}>Cancelled on 14 Sep, 2026</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#3E3E3E',
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  heroWrap: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  outerCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFF6E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#FEEAC3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 20,
    color: '#3E3E3E',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    gap: 12,
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  sectionLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  zapBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reqTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#3E3E3E',
  },
  reqSub: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  divider: {
    height: 1,
    backgroundColor: '#EFEFEF',
  },
  docsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  docThumb: {
    flex: 1,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#EAEAEA',
  },
  moreDocsTile: {
    flex: 1,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  moreDocsText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: GREEN,
  },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  notesIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesCol: {
    flex: 1,
    gap: 4,
  },
  notesTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#3E3E3E',
  },
  notesBody: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 18,
    color: '#787A76',
  },
  postedDate: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: '#3E3E3E',
  },
  cancelledDate: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  pressed: {
    opacity: 0.8,
  },
});

import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  Modal,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  ArrowLeft,
  SunMedium,
  Upload,
  ChevronRight,
  ChevronLeft,
  Calendar,
  FileText,
  X,
  Check,
} from 'lucide-react-native';
import { ProjectItem } from './Ongoing';

const GREEN = '#007E3E';
const GREEN_LIGHT = '#E8F5E9';
const TEXT_DARK = '#141414';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});
const TEXT_MUTED = '#787A76';
const CARD_BG = '#FFFFFF';
const BG_GRAY = '#F8F9FA';
const BORDER_COLOR = '#ECECEC';

export type UploadedDoc = {
  name: string;
  size?: number;
  uri?: string;
};

export type VendorAMCUpdateVisitStatusScreenProps = {
  project?: ProjectItem | null;
  currentVisitNumber?: number; // default 2
  completedVisitsCount?: number; // default 1
  totalVisitsCount?: number; // default 6
  onBack?: () => void;
  onCompleteVisit?: (data?: {
    nextVisitDate: string;
    note: string;
    documents: UploadedDoc[];
  }) => void;
};

export default function VendorAMCUpdateVisitStatusScreen({
  project,
  currentVisitNumber = 2,
  completedVisitsCount = 1,
  totalVisitsCount = 6,
  onBack,
  onCompleteVisit,
}: VendorAMCUpdateVisitStatusScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const noteInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [nextDate, setNextDate] = useState('26/09/2026');
  const [note, setNote] = useState('');
  const [noteFocused, setNoteFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [errors, setErrors] = useState<{
    nextDate?: string;
    docs?: string;
    note?: string;
  }>({});
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (noteFocused && keyboardHeight > 0) {
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 80);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [noteFocused, keyboardHeight]);

  // Interactive Calendar Date Picker State
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 8, 1)); // Sep 2026
  const [selectedDay, setSelectedDay] = useState<number | null>(26);

  const calYear = calendarMonth.getFullYear();
  const calMonth = calendarMonth.getMonth();
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay(); // 0 = Sun
  const totalDays = new Date(calYear, calMonth + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    setCalendarMonth(new Date(calYear, calMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarMonth(new Date(calYear, calMonth + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    const dayStr = String(day).padStart(2, '0');
    const monthStr = String(calMonth + 1).padStart(2, '0');
    setNextDate(`${dayStr}/${monthStr}/${calYear}`);
    setCalendarVisible(false);
  };

  const title = project?.title || 'Solar Array - 10 kW';
  const subtitle = project?.subtitle || '5 kW • Residential • Chandigarh';
  const headerSubtitle = 'Rooftop Solar • ID: ZBE-99201';

  const handlePickFiles = async () => {
    try {
      const results = await pick({
        allowMultiSelection: false,
        type: [types.pdf, types.images],
      });
      if (results && results.length > 0) {
        const file = results[0];
        setUploadedDocs((prev) => [
          ...prev,
          {
            name: file.name ?? 'Visit_Report.pdf',
            size: file.size ?? 1024 * 1024 * 1.5,
            uri: file.uri,
          },
        ]);
        setErrors((prev) => ({ ...prev, docs: undefined }));
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Fallback preview upload for dev/testing
      setUploadedDocs((prev) => [
        ...prev,
        {
          name: 'Site_Inspection_Report.pdf',
          size: 1024 * 1024 * 1.8,
          uri: 'mock-uri',
        },
      ]);
      setErrors((prev) => ({ ...prev, docs: undefined }));
    }
  };

  const handleRemoveDoc = (index: number) => {
    setUploadedDocs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleComplete = () => {
    Keyboard.dismiss();

    const nextErrors: {
      nextDate?: string;
      docs?: string;
      note?: string;
    } = {};
    if (!nextDate.trim()) {
      nextErrors.nextDate = 'Please select a visit date';
    }
    if (uploadedDocs.length === 0) {
      nextErrors.docs = 'Please upload at least one document or image';
    }
    if (!note.trim()) {
      nextErrors.note = 'Please enter a note';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onCompleteVisit?.({
      nextVisitDate: nextDate.trim(),
      note: note.trim(),
      documents: uploadedDocs,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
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
            Update Status
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {headerSubtitle}
          </Text>
        </View>
      </View>

      {/* ==================================================================
          2. SCROLLABLE CONTENT
         ================================================================== */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom + 90, 100) +
              (Platform.OS === 'android' ? keyboardHeight : 0),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* CARD 1: PROJECT STATUS */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeaderTitle}>PROJECT STATUS</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {completedVisitsCount}/{totalVisitsCount} VISIT COMPLETED
              </Text>
            </View>
          </View>

          <View style={styles.projectInfoRow}>
            <View style={styles.solarIconBox}>
              <SunMedium size={26} color={GREEN} strokeWidth={2.2} />
            </View>
            <View style={styles.projectInfoCol}>
              <Text style={styles.projectTitle} numberOfLines={1}>
                {title}
              </Text>
              <Text style={styles.projectSubtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            </View>
          </View>
        </View>

        {/* CARD 2: SCHEDULE YOUR NEXT VISIT */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 12 }]}>
            SCHEDULE YOUR NEXT VISIT
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pick date"
            onPress={() => setCalendarVisible(true)}
            style={styles.dateInputContainer}
          >
            <TextInput
              style={styles.dateInput}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#9CA3AF"
              value={nextDate}
              onChangeText={(text) => {
                const cleaned = text.replace(/[^0-9]/g, '');
                let formatted = cleaned;
                if (cleaned.length > 2 && cleaned.length <= 4) {
                  formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
                } else if (cleaned.length > 4) {
                  formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
                }
                setNextDate(formatted);
              }}
            />
            <Pressable
              onPress={() => setCalendarVisible(true)}
              hitSlop={10}
              style={styles.calendarIconWrapper}
            >
              <Calendar size={20} color={GREEN} strokeWidth={2.2} />
            </Pressable>
          </Pressable>
        </View>

        {/* CARD 3: DOCUMENTS & IMAGES */}
        <View style={styles.card}>
          <Text style={[styles.cardHeaderTitle, { marginBottom: 12 }]}>
            DOCUMENTS & IMAGES
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tap to upload"
            onPress={handlePickFiles}
            style={({ pressed }) => [
              styles.uploadBox,
              errors.docs && styles.frameError,
              pressed && styles.uploadBoxPressed,
            ]}
          >
            <View style={styles.uploadIconCircle}>
              <Upload size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <Text style={styles.uploadTitle}>Tap to upload</Text>
            <Text style={styles.uploadSubtitle}>
              Supports PDF, JPG, PNG up to 10MB
            </Text>
          </Pressable>

          {/* Uploaded Documents List */}
          {uploadedDocs.length > 0 && (
            <View style={styles.uploadedDocsList}>
              {uploadedDocs.map((doc, idx) => (
                <View key={`doc-${idx}`} style={styles.docItem}>
                  <View style={styles.docItemLeft}>
                    <FileText size={18} color={GREEN} strokeWidth={2} />
                    <Text style={styles.docItemName} numberOfLines={1}>
                      {doc.name}
                    </Text>
                  </View>
                  <Pressable
                    hitSlop={8}
                    onPress={() => handleRemoveDoc(idx)}
                    style={styles.docRemoveBtn}
                  >
                    <X size={16} color={TEXT_MUTED} strokeWidth={2} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
          {errors.docs ? <Text style={styles.errorText}>{errors.docs}</Text> : null}
        </View>

        {/* CARD 4 / SECTION: Add a Note */}
        <View style={styles.noteSection}>
          <Text style={styles.noteLabel}>Add a Note</Text>
          <Pressable
            onPress={() => noteInputRef.current?.focus()}
            style={[
              styles.noteInputContainer,
              noteFocused && styles.frameFocused,
              !noteFocused && errors.note ? styles.frameError : null,
            ]}
          >
            <TextInput
              ref={noteInputRef}
              style={styles.noteInput}
              placeholder="Write here about the visit.."
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
              value={note}
              onFocus={() => setNoteFocused(true)}
              onBlur={() => setNoteFocused(false)}
              onChangeText={(text) => {
                setNote(text);
                if (errors.note && text.trim()) {
                  setErrors((prev) => ({ ...prev, note: undefined }));
                }
              }}
            />
          </Pressable>
          {errors.note ? <Text style={styles.errorText}>{errors.note}</Text> : null}
        </View>
      </ScrollView>

      {/* ==================================================================
          3. FIXED BOTTOM BUTTON: "2nd Visit Completed"
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 16) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="2nd Visit Completed"
          onPress={handleComplete}
          style={({ pressed }) => [
            styles.completeBtn,
            pressed && styles.completeBtnPressed,
          ]}
        >
          {/* Circular icon container on left */}
          <View style={styles.completeIconCircle}>
            <ChevronRight size={22} color={GREEN} strokeWidth={2.6} />
          </View>

          {/* Button Text */}
          <Text style={styles.completeBtnText}>
            {currentVisitNumber === 2
              ? '2nd Visit Completed'
              : `${currentVisitNumber}th Visit Completed`}
          </Text>
        </Pressable>
      </View>
      {/* Calendar Picker Modal */}
      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCalendarVisible(false)}
        >
          <Pressable
            style={styles.calendarCard}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Header: Month Year + Prev/Next buttons */}
            <View style={styles.calendarHeader}>
              <Pressable
                onPress={handlePrevMonth}
                hitSlop={12}
                style={styles.monthNavBtn}
              >
                <ChevronLeft size={20} color={TEXT_DARK} strokeWidth={2.4} />
              </Pressable>
              <Text style={styles.calendarMonthText}>
                {monthNames[calMonth]} {calYear}
              </Text>
              <Pressable
                onPress={handleNextMonth}
                hitSlop={12}
                style={styles.monthNavBtn}
              >
                <ChevronRight size={20} color={TEXT_DARK} strokeWidth={2.4} />
              </Pressable>
            </View>

            {/* Weekday headers */}
            <View style={styles.weekdaysRow}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w, idx) => (
                <Text key={idx} style={styles.weekdayText}>
                  {w}
                </Text>
              ))}
            </View>

            {/* Calendar Days Grid */}
            <View style={styles.daysGrid}>
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <View key={`empty-${i}`} style={styles.dayCell} />
              ))}
              {Array.from({ length: totalDays }).map((_, i) => {
                const dayNum = i + 1;
                const isSelected = selectedDay === dayNum;
                return (
                  <Pressable
                    key={`day-${dayNum}`}
                    onPress={() => handleSelectDay(dayNum)}
                    style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                  >
                    <Text
                      style={[
                        styles.dayNumberText,
                        isSelected && styles.dayNumberTextSelected,
                      ]}
                    >
                      {dayNum}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Close Button */}
            <Pressable
              onPress={() => setCalendarVisible(false)}
              style={styles.calendarDoneBtn}
            >
              <Text style={styles.calendarDoneText}>Close</Text>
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

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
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
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#787A76',
    letterSpacing: 0.4,
  },
  badge: {
    backgroundColor: GREEN_LIGHT,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 100,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: GREEN,
    letterSpacing: 0.2,
  },

  /* Project Info inside Card 1 */
  projectInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  solarIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: GREEN_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectInfoCol: {
    flex: 1,
    gap: 2,
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },
  projectSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
  },

  /* Schedule Date Input */
  dateInputContainer: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  dateInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    paddingVertical: 0,
  },
  calendarIconWrapper: {
    marginLeft: 8,
  },

  /* Documents & Images Upload */
  uploadBox: {
    borderWidth: 1.5,
    borderColor: '#4ADE80',
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FFFE',
  },
  uploadBoxPressed: {
    backgroundColor: '#F0FDF4',
  },
  uploadIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: TEXT_DARK,
  },
  uploadSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Manrope',
    color: TEXT_MUTED,
    marginTop: 4,
  },

  uploadedDocsList: {
    marginTop: 12,
    gap: 8,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  docItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  docItemName: {
    fontSize: 13,
    fontFamily: 'Manrope',
    fontWeight: '600',
    color: TEXT_DARK,
    flex: 1,
  },
  docRemoveBtn: {
    padding: 4,
  },

  /* Note Section */
  noteSection: {
    gap: 8,
  },
  noteLabel: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#2B2B2B',
  },
  noteInputContainer: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    minHeight: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  frameFocused: {
    borderColor: GREEN,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  frameError: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#EF4444',
    marginTop: 6,
  },
  noteInput: {
    fontSize: 14,
    fontFamily: 'Manrope',
    color: TEXT_DARK,
    padding: 0,
    lineHeight: 20,
  },

  /* Fixed Bottom Bar */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  completeBtn: {
    height: 56,
    borderRadius: 100,
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#78C299',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    width: '100%',
    maxWidth: 358,
    alignSelf: 'center',
  },
  completeBtnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  completeIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  completeBtnText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#007E3E',
    marginRight: 44, // Equal balance with the left 44px circle
  },

  /* Calendar Picker Modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  calendarCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarMonthText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#141414',
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 8,
  },
  weekdayText: {
    width: 36,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: '#9CA3AF',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    marginVertical: 2,
  },
  dayCellSelected: {
    backgroundColor: '#007E3E',
  },
  dayNumberText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Manrope',
    color: '#141414',
  },
  dayNumberTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  calendarDoneBtn: {
    marginTop: 18,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDoneText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Manrope',
    color: '#141414',
  },
});

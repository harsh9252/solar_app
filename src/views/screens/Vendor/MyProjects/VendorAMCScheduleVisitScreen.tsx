import React, { useState, useEffect } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft, Calendar, Check, FileText } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { vendorScheduleVisit, vendorCompleteVisit } from '../../../../api/amc';
import { ApiError } from '../../../../api/errors';
import { useSettings } from '../../../../controllers/SettingsContext';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'BricolageGrotesque',
  default: 'BricolageGrotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

type VendorAMCScheduleVisitProps = {
  onBack?: () => void;
  onSchedule?: () => void;
  onComplete?: () => void;
  contractId?: string;
};

export default function VendorAMCScheduleVisitScreen({
  onBack,
  onSchedule,
  onComplete,
  contractId,
}: VendorAMCScheduleVisitProps) {
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const dlp_vendor_response_hours = settings?.dlp_vendor_response_hours;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scheduled, setScheduled] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [scheduleForm, setScheduleForm] = useState<{ date: string; notes: string }>({ date: '', notes: '' });
  const [completeForm, setCompleteForm] = useState<{ files: any[]; photos: any[]; report: string }>({ files: [], photos: [], report: '' });

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        // Fetch assigned contracts
        const result = await vendorScheduleVisit(contractId || '');
        // This is a simplified approach - in reality we'd fetch assigned contracts
        setLoading(false);
      } catch (err: any) {
        console.error('Failed to fetch AMC visit data:', err);
        setError(err.message || 'Failed to load AMC visit data');
        setLoading(false);
      }
    }
    fetchData();
  }, [contractId]);

  const handleSchedule = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vendorScheduleVisit(contractId || '');
      if (result.success) {
        setScheduled(true);
        setLoading(false);
        onSchedule?.();
      } else if (result.error) {
        setError(result.error.message || 'Failed to schedule visit');
      } else {
        setError('Failed to schedule visit. Please try again.');
      }
    } catch (err: any) {
      console.error('Schedule visit error:', err);
      setError(err.message || 'Failed to schedule visit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vendorCompleteVisit(contractId || '', {
        files: [],
        photos: [],
        report: 'Service visit completed',
      });
      if (result.success) {
        setCompleted(true);
        setLoading(false);
        onComplete?.();
      } else if (result.error) {
        setError(result.error.message || 'Failed to complete visit');
      } else {
        setError('Failed to complete visit. Please try again.');
      }
    } catch (err: any) {
      console.error('Complete visit error:', err);
      setError(err.message || 'Failed to complete visit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#007E3E" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */}
      <View style={styles.headerBlock}>
        <View style={styles.headerContentRow}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButtonBox, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          <Text style={styles.headerTitle}>Schedule Visit</Text>
        </View>
      </View>

      {!loading && !scheduled && !completed ? (
        <>
          <View style={styles.formSection}>
          <Text style={styles.formTitle}>Schedule AMC Visit</Text>
          <Text style={styles.formSubtitle}>
            Select a date and provide notes for the service visit
          </Text>

          {/* Date Picker Section */}
          <View style={styles.formRow}>
            <Text style={styles.formLabel}>Date</Text>
            <Pressable
              onPress={() => {}}
              style={styles.formInput}
            >
              <Text style={styles.formInputText}>{scheduled ? 'Scheduled' : 'Select date'}</Text>
            </Pressable>
          </View>

          {/* Notes Section */}
          <View style={styles.formRow}>
            <Text style={styles.formLabel}>Notes</Text>
            <TextInput
              style={styles.formInput}
              multiline
              numberOfLines={3}
              placeholder="Visit notes..."
              value={scheduleForm.notes}
              onChangeText={notes => setScheduleForm(prev => ({ ...prev, notes }))}
            />
          </View>

          {/* Deadline Information */}
          <View style={styles.deadlineSection}>
            <Text style={styles.deadlineLabel}>
              Response Deadline: {dlp_vendor_response_hours ? `${dlp_vendor_response_hours} hours` : 'N/A'}
            </Text>
            <Text style={styles.deadlineNote}>
              Complete visit within deadline or request extension
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Pressable
            accessibilityLabel="Schedule Visit"
            accessibilityRole="button"
            onPress={handleSchedule}
            style={({ pressed }) => [styles.btnPrimary, pressed && styles.btnPrimaryPressed]}
          >
            <Text style={styles.btnText}>Schedule Visit</Text>
          </Pressable>
        </View>
        </>
      ) : scheduled ? (
        <View style={styles.successSection}>
          <Text style={styles.successText}>Visit Scheduled Successfully</Text>
          <Text style={styles.successSubtext}>
            Your AMC visit has been scheduled. The vendor will confirm shortly.
          </Text>
        </View>
      ) : completed ? (
        <View style={styles.successSection}>
          <Text style={styles.successText}>Visit Completed Successfully</Text>
          <Text style={styles.successSubtext}>
            Your AMC visit has been marked as completed. Report has been generated.
          </Text>
        </View>
      ) : (
        <View style={styles.errorSection}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  formSection: {
    padding: 20,
    gap: 16,
  },
  formTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: INK_DARK,
  },
  formSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED_GRAY,
  },
  formRow: {
    flexDirection: 'column',
    gap: 8,
  },
  formLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
    marginBottom: 4,
  },
  formInput: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
  },
  formInputText: {
    color: INK_DARK,
  },
  deadlineSection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  deadlineLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: GREEN,
    fontWeight: '600',
  },
  deadlineNote: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED_GRAY,
    marginTop: 4,
  },
  successSection: {
    padding: 20,
    textAlign: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    marginBottom: 20,
  },
  successText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: GREEN,
  },
  successSubtext: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED_GRAY,
  },
  errorSection: {
    padding: 20,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontSize: 14,
  },
  actionBar: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
  backText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#1E7D32',
    marginLeft: 8,
  },
  actionButtons: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 12,
  },
  btnPrimary: {
    height: 50,
    backgroundColor: GREEN,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryPressed: {
    backgroundColor: '#006633',
  },
  btnText: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.7,
  },
});

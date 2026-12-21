import React, { useState, useEffect } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Check, Clock, FileText } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { vendorCompleteVisit } from '../../../../api/amc';
import { ApiError } from '../../../../api/errors';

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

type VendorAMCVisitDetailsProps = {
  onBack?: () => void;
  visitId?: string;
  onComplete?: () => void;
};

export default function VendorAMCVisitDetailsScreen({
  onBack,
  visitId,
  onComplete,
}: VendorAMCVisitDetailsProps) {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [visitData, setVisitData] = useState<any>(null);
  const [reportText, setReportText] = useState<string>('');
  const [files, setFiles] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);

  useEffect(() => {
    async function fetchVisit() {
      setLoading(true);
      setError(null);
      try {
        // In a real implementation, we'd fetch visit details from API
        // For now, use mock data structure
        setVisitData({
          id: visitId || 'VIS-001',
          scheduledDate: new Date().toLocaleDateString(),
          status: 'scheduled',
        });
        setLoading(false);
      } catch (err: any) {
        console.error('Failed to fetch visit details:', err);
        setError(err.message || 'Failed to load visit details');
        setLoading(false);
      }
    }
    fetchVisit();
  }, [visitId]);

  const handleComplete = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vendorCompleteVisit(visitId || '', {
        files,
        photos,
        report: reportText,
      });
      if (result.success) {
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

          <Text style={styles.headerTitle}>Visit Details</Text>
        </View>
      </View>

      {!loading && visitData ? (
        <View style={styles.visitCard}>
          <View style={styles.visitInfo}>
            <Text style={styles.visitTitle}>Visit ID: {visitData.id}</Text>
            <Text style={styles.visitDate}>Scheduled: {visitData.scheduledDate}</Text>
            <Text style={styles.visitStatus}>{visitData.status || 'Scheduled'}</Text>
          </View>

          <View style={styles.visitActions}>
            <Pressable
              accessibilityLabel="Mark Visit Complete"
              accessibilityRole="button"
              onPress={handleComplete}
              style={({ pressed }) => [styles.btnComplete, pressed && styles.btnCompletePressed]}
            >
              <Text style={styles.btnCompleteText}>Mark Visit Complete</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.loadingState}>
          <Text style={styles.loadingText}>Loading visit details...</Text>
        </View>
      )}

      {/* ==================================================================
          2. REPORT SECTION
         ================================================================== */}
      {loading ? null : (
        <View style={styles.reportSection}>
          <Text style={styles.reportLabel}>Service Report</Text>
          <TextInput
            style={styles.reportText}
            multiline
            numberOfLines={4}
            placeholder="Enter service report..."
            value={reportText}
            onChangeText={setReportText}
          />
        </View>
      )}

      {/* ==================================================================
          3. FILES AND PHOTOS
         ================================================================== */}
      {loading ? null : (
        <View style={styles.filesSection}>
          <Text style={styles.filesLabel}>Attachments ({files.length + photos.length})</Text>
          <View style={styles.filesGrid}>
            {files.map((file, idx) => (
              <View key={idx} style={styles.fileItem}>
                <FileText size={12} color="#1E7D32" /> {/* File icon */}
                <Text style={styles.fileName}>{file.name || 'File'}</Text>
              </View>
            ))}
            {photos.map((photo, idx) => (
              <View key={idx} style={styles.fileItem}>
                <FileText size={12} color="#1E7D32" /> {/* Photo icon */}
                <Text style={styles.fileName}>{photo.name || 'Photo'}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* ==================================================================
          4. ERROR STATE
         ================================================================== */}
      {error && <View style={styles.errorState}><Text style={styles.errorText}>{error}</Text></View>}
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
  visitCard: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    gap: 12,
  },
  visitInfo: {
    flexDirection: 'column',
    gap: 8,
  },
  visitTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: INK_DARK,
  },
  visitDate: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
  },
  visitStatus: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: GREEN,
  },
  visitActions: {
    marginTop: 12,
    alignItems: 'center',
  },
  btnComplete: {
    width: '100%',
    height: 40,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  btnCompletePressed: {
    opacity: 0.88,
  },
  btnCompleteText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
  loadingState: {
    padding: 20,
    textAlign: 'center',
  },
  loadingText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
  },
  reportSection: {
    padding: 20,
    gap: 12,
  },
  reportLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
    marginBottom: 8,
  },
  reportText: {
    height: 100,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 12,
    paddingTop: 12,
  },
  filesSection: {
    padding: 20,
    gap: 12,
  },
  filesLabel: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED_GRAY,
    marginBottom: 8,
  },
  filesGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  fileItem: {
    flex: 1,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  errorState: {
    padding: 12,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    marginTop: 8,
  },
  errorText: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontSize: 14,
  },
});

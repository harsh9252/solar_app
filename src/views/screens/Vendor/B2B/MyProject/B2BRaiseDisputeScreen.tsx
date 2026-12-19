import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  FileText,
  Upload,
  X,
} from 'lucide-react-native';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';

const DISPUTE_REASONS = [
  'Payment not received',
  'Delayed project completion',
  'Quality or specification mismatch',
  'Incorrect billing or charges',
  'Other',
];

export interface B2BRaiseDisputeScreenProps {
  onBack?: () => void;
  onSubmitSuccess?: () => void;
}

export default function B2BRaiseDisputeScreen({
  onBack,
  onSubmitSuccess,
}: B2BRaiseDisputeScreenProps) {
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState<string>('');
  const [showReasonPicker, setShowReasonPicker] = useState(false);
  const [descFocused, setDescFocused] = useState(false);
  const [description, setDescription] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAttachEvidence = () => {
    setEvidenceFile('evidence_photo.jpg');
    setErrorMsg(null);
  };

  const handleSubmit = () => {
    if (!reason) {
      setErrorMsg('Please select a dispute reason.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please enter a description of the issue.');
      return;
    }
    if (!evidenceFile) {
      setErrorMsg('Please upload supportive evidence.');
      return;
    }
    setErrorMsg(null);
    onSubmitSuccess?.();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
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
          <Text style={styles.headerTitle}>Raise a Dispute</Text>
          <Text style={styles.headerSubtitle}>
            Rooftop Solar • ID: ZBE-99201
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Dispute Reason */}
        <View style={[styles.fieldGroup, styles.reasonGroup]}>
          <Text style={styles.label}>Dispute Reason</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowReasonPicker((prev) => !prev)}
            style={({ pressed }) => [
              styles.selectBox,
              showReasonPicker && styles.focusedBox,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.selectText, !reason && styles.placeholderText]}>
              {reason || 'Select'}
            </Text>
            <ChevronDown size={18} color="#3E3E3E" />
          </Pressable>

          {showReasonPicker ? (
            <View style={styles.dropdownList}>
              {DISPUTE_REASONS.map((item, idx) => {
                const selected = reason === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => {
                      setReason(item);
                      setShowReasonPicker(false);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    style={[
                      styles.dropdownRow,
                      idx === DISPUTE_REASONS.length - 1 &&
                        styles.dropdownRowLast,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dropdownRowText,
                        selected && styles.dropdownRowTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                    {selected ? <Check size={16} color={GREEN} /> : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        {/* Description */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onFocus={() => setDescFocused(true)}
            onBlur={() => setDescFocused(false)}
            onChangeText={(text) => {
              setDescription(text);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Explain us here..."
            placeholderTextColor="#9A9C98"
            multiline
            textAlignVertical="top"
            style={[styles.textArea, descFocused && styles.focusedBox]}
          />
        </View>

        {/* Add Supportive Evidence */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Add Supportive Evidence</Text>
          {evidenceFile ? (
            <View style={styles.attachedCard}>
              <View style={styles.attachedLeft}>
                <View style={styles.attachedIconBox}>
                  <FileText size={18} color={GREEN} />
                </View>
                <Text style={styles.attachedName}>{evidenceFile}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => setEvidenceFile(null)}
                hitSlop={8}
              >
                <X size={18} color="#787A76" />
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={handleAttachEvidence}
              style={({ pressed }) => [
                styles.uploadCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.uploadIconCircle}>
                <Upload size={20} color={GREEN} strokeWidth={2.2} />
              </View>
              <Text style={styles.uploadTitle}>Tap to upload</Text>
              <Text style={styles.uploadHint}>
                Supports PDF, JPG, PNG up to 10MB
              </Text>
            </Pressable>
          )}
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
      </ScrollView>

      {/* Bottom Submit Button */}
      <View
        style={[
          styles.bottomWrap,
          { paddingBottom: Math.max(insets.bottom, 20) + 16 },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit"
          onPress={handleSubmit}
          style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
        >
          <Text style={styles.submitBtnText}>Submit</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
    padding: 20,
    gap: 18,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#3E3E3E',
  },
  selectBox: {
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  selectText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#3E3E3E',
  },
  placeholderText: {
    color: '#787A76',
  },
  textArea: {
    height: 130,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 16,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#3E3E3E',
    backgroundColor: '#FFFFFF',
  },
  uploadCard: {
    height: 146,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    backgroundColor: '#F4F8F5',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 20,
  },
  uploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5F2EC',
  },
  uploadTitle: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
  },
  uploadHint: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11,
    color: '#787A76',
  },
  attachedCard: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#F4F8F5',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  attachedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  attachedIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E5F2EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachedName: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: '#3E3E3E',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#D32F2F',
  },
  bottomWrap: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
  },
  submitBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 6,
  },
  submitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
  focusedBox: {
    borderColor: GREEN,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  reasonGroup: {
    zIndex: 20,
  },
  dropdownList: {
    position: 'absolute',
    top: 78,
    left: 0,
    right: 0,
    zIndex: 20,
    elevation: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  dropdownRowLast: {
    borderBottomWidth: 0,
  },
  dropdownRowText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#3E3E3E',
  },
  dropdownRowTextActive: {
    color: GREEN,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});

import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ChevronRight,
  FileText,
  HelpCircle,
  Shield,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MANROPE_SEMIBOLD_FONT = Platform.select({
  android: 'Manrope-SemiBold',
  ios: 'Manrope',
  default: 'Manrope',
});

const MANROPE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

export type ProjectMoreSheetProps = {
  visible: boolean;
  onClose: () => void;
  onViewProjectDetails?: () => void;
  onRaiseDispute?: () => void;
  onCancelProject?: () => void;
  onNeedHelp?: () => void;
  showDispute?: boolean;
  showHomeIndicator?: boolean;
};

export default function ProjectMoreSheet({
  visible,
  onClose,
  onViewProjectDetails,
  onRaiseDispute,
  onCancelProject,
  onNeedHelp,
  showDispute = true,
  showHomeIndicator = true,
}: ProjectMoreSheetProps) {
  const insets = useSafeAreaInsets();

  const handleAction = (callback?: () => void) => {
    onClose();
    callback?.();
  };

  const shouldShowDispute = showDispute && Boolean(onRaiseDispute);
  const shouldShowCancel = Boolean(onCancelProject) && !shouldShowDispute;
  const hasPreviousOption = Boolean(
    onViewProjectDetails || shouldShowDispute || shouldShowCancel,
  );
  const optionCount =
    (onViewProjectDetails ? 1 : 0) +
    (shouldShowDispute || shouldShowCancel ? 1 : 0) +
    (onNeedHelp ? 1 : 0);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          accessibilityLabel="Close menu"
          onPress={onClose}
        />

        <View
          style={[
            styles.sheetContainer,
            optionCount >= 3 && styles.sheetContainerThree,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          {/* Option 1: View Project Details */}
          {onViewProjectDetails && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View Project Details"
              onPress={() => handleAction(onViewProjectDetails)}
              style={({ pressed }) => [styles.optionRow, pressed && styles.rowPressed]}
            >
              <View style={styles.iconWrap}>
                <FileText size={18} color="#3E3E3E" strokeWidth={2} />
              </View>
              <Text style={styles.optionLabel}>View Project Details</Text>
              <ChevronRight size={18} color="#71717A" strokeWidth={2.2} />
            </Pressable>
          )}

          {/* Option 2A: Raise a Dispute (Conditional) */}
          {shouldShowDispute && (
            <>
              {onViewProjectDetails && <View style={styles.separator} />}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Raise a Dispute"
                onPress={() => handleAction(onRaiseDispute)}
                style={({ pressed }) => [styles.optionRow, pressed && styles.rowPressed]}
              >
                <View style={styles.iconWrap}>
                  <Shield size={18} color="#3E3E3E" strokeWidth={2} />
                </View>
                <Text style={styles.optionLabel}>Raise a Dispute</Text>
                <ChevronRight size={18} color="#71717A" strokeWidth={2.2} />
              </Pressable>
            </>
          )}

          {/* Option 2B: Cancel Project (Conditional) */}
          {shouldShowCancel && (
            <>
              {onViewProjectDetails && <View style={styles.separator} />}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel Project"
                onPress={() => handleAction(onCancelProject)}
                style={({ pressed }) => [styles.optionRow, pressed && styles.rowPressed]}
              >
                <View style={styles.iconWrap}>
                  <Trash2 size={18} color="#3E3E3E" strokeWidth={2} />
                </View>
                <Text style={styles.optionLabel}>Cancel Project</Text>
                <ChevronRight size={18} color="#71717A" strokeWidth={2.2} />
              </Pressable>
            </>
          )}

          {/* Separator before Need Help if previous option exists */}
          {hasPreviousOption && onNeedHelp && <View style={styles.separator} />}

          {/* Option 3: Need Help */}
          {onNeedHelp && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Need Help"
              onPress={() => handleAction(onNeedHelp)}
              style={({ pressed }) => [styles.optionRow, pressed && styles.rowPressed]}
            >
              <View style={styles.iconWrap}>
                <HelpCircle size={18} color="#3E3E3E" strokeWidth={2} />
              </View>
              <Text style={styles.optionLabel}>Need Help</Text>
              <ChevronRight size={18} color="#71717A" strokeWidth={2.2} />
            </Pressable>
          )}

          {/* Bottom Home Indicator */}
          {showHomeIndicator && (
            <View style={styles.homeIndicatorWrap}>
              <View style={styles.homeIndicator} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 390,
    minHeight: 183,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 14,
    paddingHorizontal: 20,
    opacity: 1,
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 16,
  },
  sheetContainerThree: {
    minHeight: 248,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 14,
  },
  rowPressed: {
    opacity: 0.7,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    flex: 1,
    color: '#3E3E3E',
    fontFamily: MANROPE_SEMIBOLD_FONT,
    fontWeight: MANROPE_SEMIBOLD_WEIGHT,
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    includeFontPadding: false,
  },
  separator: {
    height: 1,
    backgroundColor: '#F2F2F2',
    width: '100%',
  },
  homeIndicatorWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 24,
    paddingBottom: 6,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 100,
    backgroundColor: '#1E293B',
  },
});

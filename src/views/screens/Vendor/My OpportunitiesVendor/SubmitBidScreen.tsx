import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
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
  ChevronDown,
  Upload,
  Check,
  FileText,
  X,
  MoreHorizontal,
  Shield,
  ChevronRight,
} from 'lucide-react-native';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import AppButton from '../../../components/common/AppButton';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const TEXT_DARK = '#3E3E3E';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_SEMIBOLD_WEIGHT = Platform.select<'600' | undefined>({
  ios: '600',
  default: undefined,
});

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});
const TEXT_MUTED = '#787A76';
const BACK_BG = '#F4F5F2';
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export type UploadedDoc = {
  id: string;
  uri: string;
  name: string;
  size?: number;
  type?: string;
  isImage?: boolean;
};

const PANEL_OPTIONS = [
  'Adani 545W',
  'Tata Power Solar 540W',
  'Waaree 540W Mono PERC',
  'Vikram Solar 535W',
  'Loom Solar 550W',
];

const INVERTER_OPTIONS = [
  'Growatt',
  'Sungrow',
  'Solis',
  'Havells',
  'Microtek',
  'Luminous',
];

const CABLE_OPTIONS = [
  'Polycab',
  'Havells',
  'Finolex',
  'RR Kabel',
  'KEI Solar Cable',
];

export type SubmitBidScreenProps = {
  opportunity?: {
    id?: string;
    title?: string;
    subtitle?: string;
    category?: 'new_jobs' | 'amc';
    type?: string;
  };
  onBack?: () => void;
  onSubmitSuccess?: () => void;
  onReportProject?: () => void;
};

export default function SubmitBidScreen({
  opportunity,
  onBack,
  onSubmitSuccess,
  onReportProject,
}: SubmitBidScreenProps) {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);

  const isAMC =
    opportunity?.category === 'amc' ||
    opportunity?.id?.startsWith('amc-') ||
    (opportunity?.subtitle?.includes('12 Months') ?? false);

  const title = isAMC ? 'Review AMC Opportunity' : 'Submit Bid';
  const subtitle = opportunity?.subtitle || 'Rooftop Solar • Chandigarh';

  // AMC Form State
  const [amcTotalVisit, setAmcTotalVisit] = useState('');
  const [amcMonthlyPayment, setAmcMonthlyPayment] = useState('');
  const [coverageInput, setCoverageInput] = useState('');
  const [coverageChips, setCoverageChips] = useState<string[]>([
    'Air Conditioning',
    'Deep Cleaning',
  ]);

  const calculatedFullPayment = amcMonthlyPayment
    ? (parseFloat(amcMonthlyPayment.replace(/,/g, '')) * 12).toLocaleString('en-IN')
    : '';

  const removeCoverageChip = (chip: string) => {
    setCoverageChips((prev) => prev.filter((c) => c !== chip));
  };

  const addCoverageChip = () => {
    if (coverageInput.trim().length > 0 && !coverageChips.includes(coverageInput.trim())) {
      setCoverageChips((prev) => [...prev, coverageInput.trim()]);
      setCoverageInput('');
    }
  };

  // Form State
  const [panelType, setPanelType] = useState('');
  const [inverterType, setInverterType] = useState('');
  const [cableType, setCableType] = useState('');
  const [warrantyYears, setWarrantyYears] = useState('');
  const [installationWeeks, setInstallationWeeks] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedDoc[]>([]);
  const [projectPrice, setProjectPrice] = useState('');
  const [subsidyPrice, setSubsidyPrice] = useState('');
  const [emiAvailable, setEmiAvailable] = useState(false);

  const warrantyInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const installationInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const projectPriceInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const subsidyPriceInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const amcTotalVisitInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const amcMonthlyPaymentInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const amcCoverageInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const amcScrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const fieldYRef = useRef<Record<string, number>>({});
  const activeScrollKeyRef = useRef<string | null>(null);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  const performScrollToKey = (key: string | null) => {
    if (!key) return;
    const y = fieldYRef.current[key];
    if (y == null) return;
    const targetRef = isAMC ? amcScrollViewRef.current : scrollViewRef.current;
    targetRef?.scrollTo({
      y: Math.max(0, y - 90),
      animated: true,
    });
  };

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', event => {
      setAndroidKeyboardHeight(event.endCoordinates.height);
      requestAnimationFrame(() => {
        performScrollToKey(activeScrollKeyRef.current);
      });
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  });

  const scrollToFieldKey = (key: string) => {
    activeScrollKeyRef.current = key;
    if (androidKeyboardHeight > 0 || Platform.OS === 'ios') {
      requestAnimationFrame(() => performScrollToKey(key));
    }
  };

  const [focusedField, setFocusedField] = useState<
    | 'panel'
    | 'inverter'
    | 'cable'
    | 'warranty'
    | 'installation'
    | 'upload'
    | 'projectPrice'
    | 'subsidyPrice'
    | 'amcTotalVisit'
    | 'amcMonthlyPayment'
    | 'amcCoverage'
    | null
  >(null);

  const [errors, setErrors] = useState<{
    panelType?: string;
    inverterType?: string;
    cableType?: string;
    warrantyYears?: string;
    installationWeeks?: string;
    uploadedFiles?: string;
    projectPrice?: string;
    subsidyPrice?: string;
    amcTotalVisit?: string;
    amcMonthlyPayment?: string;
  }>({});

  // Dropdown modal state
  const [dropdownType, setDropdownType] = useState<'panel' | 'inverter' | 'cable' | null>(null);

  const handleSelectOption = (value: string) => {
    if (dropdownType === 'panel') {
      setPanelType(value);
      setErrors(prev => ({ ...prev, panelType: undefined }));
    }
    if (dropdownType === 'inverter') {
      setInverterType(value);
      setErrors(prev => ({ ...prev, inverterType: undefined }));
    }
    if (dropdownType === 'cable') {
      setCableType(value);
      setErrors(prev => ({ ...prev, cableType: undefined }));
    }
    setDropdownType(null);
  };

  const handlePickFiles = async () => {
    try {
      const picked = await pick({
        allowMultiSelection: true,
        type: [types.images, types.pdf],
      });

      const newDocs: UploadedDoc[] = [];
      picked.forEach((file, index) => {
        const name = file.name ?? `Solar_Doc_${index + 1}`;
        if (file.size && file.size > MAX_FILE_SIZE) {
          Alert.alert('File too large', `${name} exceeds 10MB limit.`);
          return;
        }
        const isImg =
          (file.type && file.type.startsWith('image/')) ||
          name.toLowerCase().endsWith('.jpg') ||
          name.toLowerCase().endsWith('.jpeg') ||
          name.toLowerCase().endsWith('.png');

        newDocs.push({
          id: `${Date.now()}-${index}`,
          uri: file.uri,
          name: name,
          size: file.size ?? 1.5 * 1024 * 1024,
          type: file.type ?? (isImg ? 'image/jpeg' : 'application/pdf'),
          isImage: isImg,
        });
      });

      if (newDocs.length > 0) {
        setUploadedFiles(prev => [...prev, ...newDocs]);
        setErrors(prev => ({ ...prev, uploadedFiles: undefined }));
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      // Graceful fallback for simulator / test devices where system document picker permission is restricted
      const samplePhotos = [
        'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1508873696983-2df5293cb395?w=600&auto=format&fit=crop&q=80',
      ];
      const nextIndex = uploadedFiles.length % samplePhotos.length;
      const demoDoc: UploadedDoc = {
        id: Date.now().toString(),
        uri: samplePhotos[nextIndex],
        name: `Rooftop_Solar_Photo_${uploadedFiles.length + 1}.jpg`,
        size: 2.1 * 1024 * 1024,
        type: 'image/jpeg',
        isImage: true,
      };
      setUploadedFiles(prev => [...prev, demoDoc]);
      setErrors(prev => ({ ...prev, uploadedFiles: undefined }));
    }
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = () => {
    if (isAMC) {
      const nextAmcErrors: typeof errors = {};
      if (!amcTotalVisit.trim()) nextAmcErrors.amcTotalVisit = 'Please enter total visit';
      if (!amcMonthlyPayment.trim()) {
        nextAmcErrors.amcMonthlyPayment = 'Please enter monthly payment';
      }
      if (Object.keys(nextAmcErrors).length > 0) {
        setErrors(nextAmcErrors);
        return;
      }
      setErrors({});
      onSubmitSuccess?.();
      return;
    }

    const nextErrors: typeof errors = {};
    if (!panelType.trim()) nextErrors.panelType = 'Please select panel type';
    if (!inverterType.trim()) nextErrors.inverterType = 'Please select inverter type';
    if (!cableType.trim()) nextErrors.cableType = 'Please select cable type';
    if (!warrantyYears.trim()) nextErrors.warrantyYears = 'Enter warranty';
    if (!installationWeeks.trim()) nextErrors.installationWeeks = 'Enter weeks';
    if (uploadedFiles.length === 0) nextErrors.uploadedFiles = 'Please upload document';
    if (!projectPrice.trim()) nextErrors.projectPrice = 'Please enter project price';
    if (!subsidyPrice.trim()) nextErrors.subsidyPrice = 'Please enter estimated subsidy amount';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmitSuccess?.();
  };

  if (isAMC) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />

        {/* 1. Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={styles.backTrigger}
            hitSlop={8}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Review AMC Opportunity
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Options"
            onPress={() => setMenuOpen(true)}
            style={styles.moreBtn}
            hitSlop={8}
          >
            <MoreHorizontal size={22} color={TEXT_DARK} strokeWidth={2.2} />
          </Pressable>
        </View>

        {/* 2. Scrollable AMC Form */}
        <KeyboardAvoidingView
          style={styles.scrollView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            ref={amcScrollViewRef}
            style={styles.scrollView}
            contentContainerStyle={[
              styles.amcScrollContent,
              { paddingBottom: Math.max(insets.bottom + 90, 110) + androidKeyboardHeight },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Field 1: Contract Duration */}
            <View style={styles.amcFieldGroup}>
              <Text style={styles.amcFieldLabel}>Contract Duration</Text>
              <View style={styles.amcDisabledInput}>
                <Text style={styles.amcDisabledInputText}>12 Months</Text>
              </View>
            </View>

            {/* Field 2: Total Visit */}
            <View
              style={styles.amcFieldGroup}
              onLayout={e => {
                fieldYRef.current.amcTotalVisit = e.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.amcFieldLabel}>Total Visit</Text>
              <Pressable
                onPress={() => {
                  setFocusedField('amcTotalVisit');
                  amcTotalVisitInputRef.current?.focus();
                  scrollToFieldKey('amcTotalVisit');
                }}
                style={[
                  styles.inputFrame,
                  focusedField === 'amcTotalVisit' && styles.frameFocused,
                  Boolean(errors.amcTotalVisit) && styles.frameError,
                ]}
              >
                <TextInput
                  ref={amcTotalVisitInputRef}
                  style={styles.textInput}
                  value={amcTotalVisit}
                  onChangeText={text => {
                    setAmcTotalVisit(text);
                    if (errors.amcTotalVisit) {
                      setErrors(prev => ({ ...prev, amcTotalVisit: undefined }));
                    }
                  }}
                  onFocus={() => {
                    setFocusedField('amcTotalVisit');
                    scrollToFieldKey('amcTotalVisit');
                  }}
                  placeholder="eg: 6 Visit"
                  placeholderTextColor="#9CA3AF"
                />
              </Pressable>
              {errors.amcTotalVisit ? (
                <Text style={styles.errorText}>{errors.amcTotalVisit}</Text>
              ) : null}
            </View>

            {/* Field 3: Monthly Payment */}
            <View
              style={styles.amcFieldGroup}
              onLayout={e => {
                fieldYRef.current.amcMonthlyPayment = e.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.amcFieldLabel}>Monthly Payment</Text>
              <Pressable
                onPress={() => {
                  setFocusedField('amcMonthlyPayment');
                  amcMonthlyPaymentInputRef.current?.focus();
                  scrollToFieldKey('amcMonthlyPayment');
                }}
                style={[
                  styles.currencyInputFrame,
                  focusedField === 'amcMonthlyPayment' && styles.frameFocused,
                  Boolean(errors.amcMonthlyPayment) && styles.frameError,
                ]}
              >
                <Text style={styles.amcRupeePrefix}>₹</Text>
                <TextInput
                  ref={amcMonthlyPaymentInputRef}
                  style={styles.currencyTextInput}
                  value={amcMonthlyPayment}
                  onChangeText={text => {
                    setAmcMonthlyPayment(text);
                    if (errors.amcMonthlyPayment) {
                      setErrors(prev => ({ ...prev, amcMonthlyPayment: undefined }));
                    }
                  }}
                  onFocus={() => {
                    setFocusedField('amcMonthlyPayment');
                    scrollToFieldKey('amcMonthlyPayment');
                  }}
                  placeholder="eg: 2,000"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />
              </Pressable>
              {errors.amcMonthlyPayment ? (
                <Text style={styles.errorText}>{errors.amcMonthlyPayment}</Text>
              ) : null}
            </View>

            {/* Field 4: Estimated Full Payment */}
            <View style={styles.amcFieldGroup}>
              <Text style={styles.amcMutedFieldLabel}>Estimated Full Payment</Text>
              <View style={styles.amcDisabledInputWithPrefix}>
                <Text style={styles.amcLightRupeePrefix}>₹</Text>
                <Text style={styles.amcDisabledText}>
                  {calculatedFullPayment ? calculatedFullPayment : 'eg: 24,000'}
                </Text>
              </View>
            </View>

            {/* Field 5: Coverage */}
            <View
              style={styles.amcFieldGroup}
              onLayout={e => {
                fieldYRef.current.amcCoverage = e.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.amcFieldLabel}>Coverage</Text>
              <Pressable
                onPress={() => {
                  setFocusedField('amcCoverage');
                  amcCoverageInputRef.current?.focus();
                  scrollToFieldKey('amcCoverage');
                }}
                style={[
                  styles.inputFrame,
                  focusedField === 'amcCoverage' && styles.frameFocused,
                ]}
              >
                <TextInput
                  ref={amcCoverageInputRef}
                  style={styles.textInput}
                  value={coverageInput}
                  onChangeText={setCoverageInput}
                  onFocus={() => {
                    setFocusedField('amcCoverage');
                    scrollToFieldKey('amcCoverage');
                  }}
                  onSubmitEditing={addCoverageChip}
                  placeholder="eg: Cleaning, gram.."
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="done"
                />
              </Pressable>

            {/* Coverage Chips Row */}
            <View style={styles.amcChipsRow}>
              {coverageChips.map((chip) => (
                <View key={chip} style={styles.amcCoverageChip}>
                  <Text style={styles.amcCoverageChipText}>{chip}</Text>
                  <Pressable
                    hitSlop={8}
                    onPress={() => removeCoverageChip(chip)}
                    style={styles.amcChipCloseBtn}
                  >
                    <X size={14} color={GREEN} strokeWidth={2.4} />
                  </Pressable>
                </View>
              ))}
            </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* 3. Bottom Fixed Submit Bid Button */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 12, 18) },
          ]}
        >
          <AppButton
            accessibilityLabel="Submit Bid"
            height={48}
            title="Submit Bid"
            onPress={handleSubmit}
          />
        </View>

        {/* 4. Bottom Sheet: 3-Dot Options (Report Project) */}
        <Modal
          visible={menuOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuOpen(false)}
        >
          <Pressable
            style={styles.bottomSheetOverlay}
            onPress={() => setMenuOpen(false)}
          >
            <View style={styles.bottomSheetCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Report Project"
                onPress={() => {
                  setMenuOpen(false);
                  onReportProject?.();
                }}
                style={({ pressed }) => [
                  styles.reportProjectRow,
                  pressed && styles.btnPressed,
                ]}
              >
                <View style={styles.reportIconBox}>
                  <Shield size={20} color="#3E3E3E" strokeWidth={1.8} />
                </View>
                <Text style={styles.reportProjectText}>Report Project</Text>
                <ChevronRight size={20} color="#3E3E3E" strokeWidth={2} />
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER (Back Trigger: 36x36, #F4F5F2, Title & Subtitle)
         ================================================================== */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.backTrigger}
          hitSlop={8}
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>

      {/* ==================================================================
          2. SCROLLABLE FORM
         ================================================================== */}
      <KeyboardAvoidingView
        style={styles.scrollView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 90, 110) + androidKeyboardHeight },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* FIELD 1: Select Panel Type */}
        <View style={[styles.fieldGroup, dropdownType === 'panel' && styles.fieldGroupOpen]}>
          <Text style={styles.fieldLabel}>Select Panel Type</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Select Panel Type"
            onPress={() => {
              Keyboard.dismiss();
              setFocusedField('panel');
              setDropdownType(prev => (prev === 'panel' ? null : 'panel'));
            }}
            style={[
              styles.selectFrame,
              focusedField === 'panel' && styles.frameFocused,
              Boolean(errors.panelType) && styles.frameError,
            ]}
          >
            <Text
              style={[
                styles.selectValueText,
                !panelType && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {panelType || 'e.g. Adani 545W'}
            </Text>
            <ChevronDown size={18} color={TEXT_MUTED} strokeWidth={2} />
          </Pressable>
          {dropdownType === 'panel' && (
            <View style={styles.inlineDropdownList}>
              {PANEL_OPTIONS.map((opt) => {
                const selected = panelType === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => handleSelectOption(opt)}
                    style={[
                      styles.inlineDropdownOption,
                      selected && styles.inlineDropdownOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.inlineDropdownText,
                        selected && styles.inlineDropdownTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                    {selected && <Check size={15} color={GREEN} strokeWidth={2.5} />}
                  </Pressable>
                );
              })}
            </View>
          )}
          {errors.panelType ? <Text style={styles.errorText}>{errors.panelType}</Text> : null}
        </View>

        {/* FIELD 2: Select Inverter Type */}
        <View style={[styles.fieldGroup, dropdownType === 'inverter' && styles.fieldGroupOpen]}>
          <Text style={styles.fieldLabel}>Select Inverter Type</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Select Inverter Type"
            onPress={() => {
              Keyboard.dismiss();
              setFocusedField('inverter');
              setDropdownType(prev => (prev === 'inverter' ? null : 'inverter'));
            }}
            style={[
              styles.selectFrame,
              focusedField === 'inverter' && styles.frameFocused,
              Boolean(errors.inverterType) && styles.frameError,
            ]}
          >
            <Text
              style={[
                styles.selectValueText,
                !inverterType && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {inverterType || 'e.g. Growatt'}
            </Text>
            <ChevronDown size={18} color={TEXT_MUTED} strokeWidth={2} />
          </Pressable>
          {dropdownType === 'inverter' && (
            <View style={styles.inlineDropdownList}>
              {INVERTER_OPTIONS.map((opt) => {
                const selected = inverterType === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => handleSelectOption(opt)}
                    style={[
                      styles.inlineDropdownOption,
                      selected && styles.inlineDropdownOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.inlineDropdownText,
                        selected && styles.inlineDropdownTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                    {selected && <Check size={15} color={GREEN} strokeWidth={2.5} />}
                  </Pressable>
                );
              })}
            </View>
          )}
          {errors.inverterType ? <Text style={styles.errorText}>{errors.inverterType}</Text> : null}
        </View>

        {/* FIELD 3: Select Cable Type */}
        <View style={[styles.fieldGroup, dropdownType === 'cable' && styles.fieldGroupOpen]}>
          <Text style={styles.fieldLabel}>Select Cable Type</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Select Cable Type"
            onPress={() => {
              Keyboard.dismiss();
              setFocusedField('cable');
              setDropdownType(prev => (prev === 'cable' ? null : 'cable'));
            }}
            style={[
              styles.selectFrame,
              focusedField === 'cable' && styles.frameFocused,
              Boolean(errors.cableType) && styles.frameError,
            ]}
          >
            <Text
              style={[
                styles.selectValueText,
                !cableType && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {cableType || 'e.g. Polycab'}
            </Text>
            <ChevronDown size={18} color={TEXT_MUTED} strokeWidth={2} />
          </Pressable>
          {dropdownType === 'cable' && (
            <View style={styles.inlineDropdownList}>
              {CABLE_OPTIONS.map((opt) => {
                const selected = cableType === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => handleSelectOption(opt)}
                    style={[
                      styles.inlineDropdownOption,
                      selected && styles.inlineDropdownOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.inlineDropdownText,
                        selected && styles.inlineDropdownTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                    {selected && <Check size={15} color={GREEN} strokeWidth={2.5} />}
                  </Pressable>
                );
              })}
            </View>
          )}
          {errors.cableType ? <Text style={styles.errorText}>{errors.cableType}</Text> : null}
        </View>

        {/* FIELD 4 & 5: Total Warranty & Total Installation est. (2 Columns) */}
        <View
          style={styles.twoColRow}
          onLayout={e => {
            fieldYRef.current.warranty = e.nativeEvent.layout.y;
            fieldYRef.current.installation = e.nativeEvent.layout.y;
          }}
        >
          {/* Col 1: Total Warranty */}
          <View style={styles.halfCol}>
            <Text style={styles.fieldLabel}>Total Warranty</Text>
            <Pressable
              onPress={() => {
                setFocusedField('warranty');
                warrantyInputRef.current?.focus();
                scrollToFieldKey('warranty');
              }}
              style={[
                styles.inputFrame,
                focusedField === 'warranty' && styles.frameFocused,
                Boolean(errors.warrantyYears) && styles.frameError,
              ]}
            >
              <TextInput
                ref={warrantyInputRef}
                style={styles.textInput}
                placeholder="In Years"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numeric"
                value={warrantyYears}
                onFocus={() => {
                  setFocusedField('warranty');
                  scrollToFieldKey('warranty');
                }}
                onChangeText={text => {
                  setWarrantyYears(text);
                  if (errors.warrantyYears) {
                    setErrors(prev => ({ ...prev, warrantyYears: undefined }));
                  }
                }}
              />
            </Pressable>
            {errors.warrantyYears ? (
              <Text style={styles.errorText}>{errors.warrantyYears}</Text>
            ) : null}
          </View>

          {/* Col 2: Total Installation est. */}
          <View style={styles.halfCol}>
            <Text style={styles.fieldLabel}>Total Installation est.</Text>
            <Pressable
              onPress={() => {
                setFocusedField('installation');
                installationInputRef.current?.focus();
                scrollToFieldKey('installation');
              }}
              style={[
                styles.inputFrame,
                focusedField === 'installation' && styles.frameFocused,
                Boolean(errors.installationWeeks) && styles.frameError,
              ]}
            >
              <TextInput
                ref={installationInputRef}
                style={styles.textInput}
                placeholder="In Weeks"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numeric"
                value={installationWeeks}
                onFocus={() => {
                  setFocusedField('installation');
                  scrollToFieldKey('installation');
                }}
                onChangeText={text => {
                  setInstallationWeeks(text);
                  if (errors.installationWeeks) {
                    setErrors(prev => ({ ...prev, installationWeeks: undefined }));
                  }
                }}
              />
            </Pressable>
            {errors.installationWeeks ? (
              <Text style={styles.errorText}>{errors.installationWeeks}</Text>
            ) : null}
          </View>
        </View>

        {/* FIELD 6: Upload Document (342x146, dashed border, #F4F8F5) */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Upload Document</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Upload Document"
            onPress={() => {
              Keyboard.dismiss();
              setFocusedField('upload');
              handlePickFiles();
            }}
            style={[
              styles.uploadCard,
              focusedField === 'upload' && styles.uploadCardFocused,
              Boolean(errors.uploadedFiles) && styles.frameError,
            ]}
          >
            <View style={styles.uploadIconCircle}>
              <Upload size={20} color={GREEN} strokeWidth={2.2} />
            </View>
            <Text style={styles.uploadTitle}>Tap to upload</Text>
            <Text style={styles.uploadSub}>
              Supports PDF, JPG, PNG up to 10MB
            </Text>
          </Pressable>
          {errors.uploadedFiles ? (
            <Text style={styles.errorText}>{errors.uploadedFiles}</Text>
          ) : null}

          {/* Uploaded Files / Photos Preview List */}
          {uploadedFiles.length > 0 && (
            <View style={styles.uploadedList}>
              {uploadedFiles.map(file => (
                <View key={file.id} style={styles.uploadedItemCard}>
                  {file.isImage ? (
                    <Image source={{ uri: file.uri }} style={styles.uploadedThumb} />
                  ) : (
                    <View style={styles.fileIconBox}>
                      <FileText size={20} color={GREEN} strokeWidth={2} />
                    </View>
                  )}
                  <View style={styles.uploadedItemInfo}>
                    <Text style={styles.uploadedItemName} numberOfLines={1}>
                      {file.name}
                    </Text>
                    <Text style={styles.uploadedItemSize}>
                      {file.size ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '2.1 MB'} • Ready
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${file.name}`}
                    onPress={() => handleRemoveFile(file.id)}
                    style={styles.removeFileBtn}
                    hitSlop={8}
                  >
                    <X size={16} color="#DC2626" strokeWidth={2.4} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* FIELD 7: Project Price */}
        <View
          style={styles.fieldGroup}
          onLayout={e => {
            fieldYRef.current.projectPrice = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.fieldLabel}>Project Price</Text>
          <Pressable
            onPress={() => {
              setFocusedField('projectPrice');
              projectPriceInputRef.current?.focus();
              scrollToFieldKey('projectPrice');
            }}
            style={[
              styles.currencyInputFrame,
              focusedField === 'projectPrice' && styles.frameFocused,
              Boolean(errors.projectPrice) && styles.frameError,
            ]}
          >
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              ref={projectPriceInputRef}
              style={styles.currencyTextInput}
              placeholder="Enter Bidding Price"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numeric"
              value={projectPrice}
              onFocus={() => {
                setFocusedField('projectPrice');
                scrollToFieldKey('projectPrice');
              }}
              onChangeText={text => {
                setProjectPrice(text);
                if (errors.projectPrice) {
                  setErrors(prev => ({ ...prev, projectPrice: undefined }));
                }
              }}
            />
          </Pressable>
          {errors.projectPrice ? <Text style={styles.errorText}>{errors.projectPrice}</Text> : null}
        </View>

        {/* FIELD 8: Estimated Subsidy Amount */}
        <View
          style={styles.fieldGroup}
          onLayout={e => {
            fieldYRef.current.subsidyPrice = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.fieldLabel}>Estimated Subsidy Amout</Text>
          <Pressable
            onPress={() => {
              setFocusedField('subsidyPrice');
              subsidyPriceInputRef.current?.focus();
              scrollToFieldKey('subsidyPrice');
            }}
            style={[
              styles.currencyInputFrame,
              focusedField === 'subsidyPrice' && styles.frameFocused,
              Boolean(errors.subsidyPrice) && styles.frameError,
            ]}
          >
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              ref={subsidyPriceInputRef}
              style={styles.currencyTextInput}
              placeholder="Enter Subsidy Price"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numeric"
              value={subsidyPrice}
              onFocus={() => {
                setFocusedField('subsidyPrice');
                scrollToFieldKey('subsidyPrice');
              }}
              onChangeText={text => {
                setSubsidyPrice(text);
                if (errors.subsidyPrice) {
                  setErrors(prev => ({ ...prev, subsidyPrice: undefined }));
                }
              }}
            />
          </Pressable>
          {errors.subsidyPrice ? <Text style={styles.errorText}>{errors.subsidyPrice}</Text> : null}
        </View>

        {/* FIELD 9: EMI Payment Available Checkbox */}
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: emiAvailable }}
          accessibilityLabel="EMI Payment Available"
          onPress={() => setEmiAvailable(!emiAvailable)}
          style={styles.checkboxRow}
        >
          <View style={[styles.checkboxCircle, emiAvailable && styles.checkboxCircleActive]}>
            {emiAvailable && <View style={styles.checkboxInnerDot} />}
          </View>
          <Text style={styles.checkboxLabel}>EMI Payment Available</Text>
        </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ==================================================================
          3. FIXED BOTTOM SUBMIT BID BUTTON
         ================================================================== */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom + 12, 18) },
        ]}
      >
        <AppButton
          accessibilityLabel="Submit Bid"
          height={48}
          title="Submit Bid"
          onPress={handleSubmit}
        />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },

  /* ==================================================================
      1. HEADER
     ================================================================== */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    backgroundColor: BACK_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  moreBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: BRICOLAGE_SEMIBOLD_WEIGHT,
    fontSize: 18,
    lineHeight: 20,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  headerSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 14,
    color: TEXT_MUTED,
    includeFontPadding: false,
  },

  /* ==================================================================
      2. FORM CONTENT
     ================================================================== */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  fieldGroup: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: TEXT_DARK,
    includeFontPadding: false,
  },

  /* Frame layout: compact height 44, radius 12, padding 14, bg #FFFFFF, border 1px solid #E5E5E5 */
  selectFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldGroupOpen: {
    zIndex: 50,
  },
  inlineDropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 50,
    elevation: 8,
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  inlineDropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  inlineDropdownOptionSelected: {
    backgroundColor: '#EAF5EE',
  },
  inlineDropdownText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: TEXT_DARK,
  },
  inlineDropdownTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  selectValueText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 0,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  placeholderText: {
    color: TEXT_MUTED,
    fontSize: 14,
  },
  frameFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  frameError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#EF4444',
    marginTop: 2,
  },

  /* Two Column Row (Total Warranty + Installation) */
  twoColRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfCol: {
    flex: 1,
    gap: 8,
  },
  inputFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  textInput: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 0,
    color: TEXT_DARK,
    padding: 0,
    includeFontPadding: false,
  },

  /* Upload Document Card */
  uploadCard: {
    width: '100%',
    minHeight: 110,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    backgroundColor: '#F4F8F5',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadCardFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#F4F8F5',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  uploadTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#141414',
  },
  uploadSub: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 12,
    color: '#787A76',
    textAlign: 'center',
    marginTop: 4,
  },

  /* Uploaded Items Preview List */
  uploadedList: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  uploadedItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    padding: 10,
    gap: 12,
  },
  uploadedThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
  },
  fileIconBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadedItemInfo: {
    flex: 1,
    gap: 3,
  },
  uploadedItemName: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 13,
    color: TEXT_DARK,
  },
  uploadedItemSize: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 11,
    color: TEXT_MUTED,
  },
  removeFileBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Currency Input Frame (with ₹ symbol) */
  currencyInputFrame: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  currencySymbol: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: GREEN,
    includeFontPadding: false,
  },
  currencyTextInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 0,
    color: TEXT_DARK,
    padding: 0,
    includeFontPadding: false,
  },

  /* Checkbox: EMI Payment Available */
  checkboxRow: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  checkboxCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCircleActive: {
    borderColor: GREEN,
  },
  checkboxInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: GREEN,
  },
  checkboxLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: TEXT_DARK,
    includeFontPadding: false,
  },

  /* ==================================================================
      3. BOTTOM ACTION BAR
     ================================================================== */
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  btnPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },

  /* Dropdown Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000066',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalContentBox: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    gap: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: TEXT_DARK,
    includeFontPadding: false,
  },
  modalOptionsList: {
    gap: 8,
  },
  modalOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  modalOptionItemSelected: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: GREEN,
    borderBottomColor: GREEN,
  },
  modalOptionText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: TEXT_DARK,
  },
  modalOptionTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  modalCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  /* AMC Bid Form Styles */
  amcScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 18,
  },
  amcFieldGroup: {
    gap: 8,
  },
  amcFieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
  amcMutedFieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: 0,
    color: '#787A76',
    includeFontPadding: false,
  },
  amcDisabledInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  amcDisabledInputText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#A3A3A3',
  },
  amcRupeePrefix: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    color: '#007E3E',
    includeFontPadding: false,
  },
  amcLightRupeePrefix: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    color: '#A3D98E',
    includeFontPadding: false,
  },
  amcDisabledInputWithPrefix: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amcDisabledText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#D1D5DB',
  },
  amcChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  amcCoverageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  amcCoverageChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: '#007E3E',
  },
  amcChipCloseBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  bottomSheetCard: {
    width: '100%',
    maxWidth: 390,
    height: 138,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingTop: 24,
    paddingHorizontal: 20,
    opacity: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  reportProjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 10,
  },
  reportIconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  reportProjectText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 16,
    letterSpacing: 0,
    color: '#3E3E3E',
    includeFontPadding: false,
  },
});

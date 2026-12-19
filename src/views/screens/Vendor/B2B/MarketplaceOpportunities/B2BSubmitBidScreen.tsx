import React, { useState } from 'react';
import {
  Keyboard,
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
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Upload,
  Zap,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardBottomScroll } from '../../../Customer/PostProjectCapacity/postRequirementShared';
import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';

const BRICOLAGE_SEMIBOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-SemiBold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const PANEL_BRANDS = ['Waaree Energies', 'Adani Solar', 'Tata Power Solar', 'Vikram Solar'];
const INVERTER_BRANDS = ['Luminous', 'Growatt', 'Havells', 'Sungrow'];

export interface B2BSubmitBidScreenProps {
  onBack?: () => void;
  onSubmitSuccess?: () => void;
}

export default function B2BSubmitBidScreen({
  onBack,
  onSubmitSuccess,
}: B2BSubmitBidScreenProps) {
  const insets = useSafeAreaInsets();
  const [panelBrand, setPanelBrand] = useState('Waaree Energies');
  const [panelPrice, setPanelPrice] = useState('12,000');
  const [inverterBrand, setInverterBrand] = useState('');
  const [inverterPrice, setInverterPrice] = useState('');
  const [openDropdown, setOpenDropdown] = useState<'panel' | 'inverter' | null>(null);
  const [documentName, setDocumentName] = useState('');
  const [notes, setNotes] = useState('');
  const [focusedField, setFocusedField] = useState<
    'panelBrand' | 'panelPrice' | 'inverterBrand' | 'inverterPrice' | 'notes' | null
  >(null);
  const {
    scrollRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  } = useKeyboardBottomScroll();

  const handleUploadPress = async () => {
    try {
      const [res] = await pick({
        type: [types.pdf, types.images],
      });
      if (res?.name) {
        setDocumentName(res.name);
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      setDocumentName('Quotation_Details.pdf');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={handleRootLayout}
      style={[
        styles.root,
        { paddingTop: insets.top },
        Platform.OS === 'android' &&
          androidKeyboardInset > 0 && { paddingBottom: androidKeyboardInset },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {/* Navigation Bar */}
      <View style={styles.navBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <ArrowLeft size={16} color="#141414" strokeWidth={2.6} />
        </Pressable>

        <View style={styles.navTitleCol}>
          <Text style={styles.navTitle}>Submit Bid</Text>
          <Text style={styles.navSubtitle}>5 Unit • Chandigarh</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Card 1: Solar Panels */}
        <View style={[styles.reviewCard, openDropdown === 'panel' && { zIndex: 50 }]}>
          <Text style={styles.productReqLabel}>PRODUCT REQUIRED</Text>

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <Zap size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Solar Panels</Text>
              <Text style={styles.itemSubtitle}>55 Kwh</Text>
            </View>
          </View>

          <View style={[styles.fieldGroup, openDropdown === 'panel' && { zIndex: 50 }]}>
            <Text style={styles.fieldLabel}>Select Brand</Text>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setFocusedField('panelBrand');
                setOpenDropdown((prev) => (prev === 'panel' ? null : 'panel'));
              }}
              style={[
                styles.selectFrame,
                focusedField === 'panelBrand' && styles.frameFocused,
              ]}
            >
              <Text style={styles.selectText} numberOfLines={1}>
                {panelBrand || 'eg: Waaree Energies'}
              </Text>
              <ChevronDown size={16} color="#787A76" strokeWidth={2} />
            </Pressable>

            {openDropdown === 'panel' && (
              <View style={styles.inlineDropdownList}>
                {PANEL_BRANDS.map((opt) => {
                  const selected = panelBrand === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        setPanelBrand(opt);
                        setOpenDropdown(null);
                      }}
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
                      {selected && <Check size={14} color={GREEN} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Add Per Unit Price</Text>
            <View
              style={[
                styles.currencyFrame,
                focusedField === 'panelPrice' && styles.frameFocused,
              ]}
            >
              <Text style={styles.rupee}>₹</Text>
              <TextInput
                keyboardType="numeric"
                onBlur={() => setFocusedField(null)}
                onChangeText={setPanelPrice}
                onFocus={() => {
                  setOpenDropdown(null);
                  setFocusedField('panelPrice');
                }}
                placeholder="eg: 12,000"
                placeholderTextColor="#9A9A9A"
                style={styles.currencyInput}
                value={panelPrice}
              />
            </View>
          </View>

          <Text style={styles.estimatedTotal}>~ESTIMATED TOTAL : ₹66,0000</Text>
        </View>

        {/* Card 2: Inverter */}
        <View style={[styles.reviewCard, openDropdown === 'inverter' && { zIndex: 50 }]}>
          <Text style={styles.productReqLabel}>PRODUCT REQUIRED</Text>

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <Zap size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Inverter</Text>
              <Text style={styles.itemSubtitle}>10 Unit</Text>
            </View>
          </View>

          <View style={[styles.fieldGroup, openDropdown === 'inverter' && { zIndex: 50 }]}>
            <Text style={styles.fieldLabel}>Select Brand</Text>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setFocusedField('inverterBrand');
                setOpenDropdown((prev) => (prev === 'inverter' ? null : 'inverter'));
              }}
              style={[
                styles.selectFrame,
                focusedField === 'inverterBrand' && styles.frameFocused,
              ]}
            >
              <Text
                style={[styles.selectText, !inverterBrand && styles.placeholderText]}
                numberOfLines={1}
              >
                {inverterBrand || 'eg: Luminous'}
              </Text>
              <ChevronDown size={16} color="#787A76" strokeWidth={2} />
            </Pressable>

            {openDropdown === 'inverter' && (
              <View style={styles.inlineDropdownList}>
                {INVERTER_BRANDS.map((opt) => {
                  const selected = inverterBrand === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        setInverterBrand(opt);
                        setOpenDropdown(null);
                      }}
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
                      {selected && <Check size={14} color={GREEN} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Add Per Unit Price</Text>
            <View
              style={[
                styles.currencyFrame,
                focusedField === 'inverterPrice' && styles.frameFocused,
              ]}
            >
              <Text style={styles.rupee}>₹</Text>
              <TextInput
                keyboardType="numeric"
                onBlur={() => setFocusedField(null)}
                onChangeText={setInverterPrice}
                onFocus={() => {
                  setOpenDropdown(null);
                  setFocusedField('inverterPrice');
                }}
                placeholder="eg: 8,000"
                placeholderTextColor="#9A9A9A"
                style={styles.currencyInput}
                value={inverterPrice}
              />
            </View>
          </View>

          <Text style={styles.estimatedTotal}>~ESTIMATED TOTAL : ₹66,0000</Text>
        </View>

        {/* Upload Document */}
        <View style={styles.sectionBlock}>
          <Text style={styles.fieldLabel}>Upload Document</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tap to upload document"
            onPress={handleUploadPress}
            style={({ pressed }) => [styles.uploadCard, pressed && styles.pressed]}
          >
            <View style={styles.uploadIconCircle}>
              {documentName ? (
                <CheckCircle2 size={20} color={GREEN} strokeWidth={2.2} />
              ) : (
                <Upload size={20} color="#1B7A3D" strokeWidth={2.2} />
              )}
            </View>
            <Text style={styles.uploadTitle}>
              {documentName || 'Tap to upload'}
            </Text>
            <Text style={styles.uploadSubtitle}>
              Supports PDF, JPG, PNG up to 10MB
            </Text>
          </Pressable>
        </View>

        {/* Additional Notes */}
        <View style={styles.sectionBlock}>
          <Text style={styles.notesHeader}>ADDITIONAL NOTES</Text>
          <TextInput
            multiline
            numberOfLines={4}
            onBlur={() => setFocusedField(null)}
            onChangeText={setNotes}
            onFocus={() => {
              setOpenDropdown(null);
              setFocusedField('notes');
              scheduleScrollToBottom();
            }}
            placeholder="Anything else vendors should know? (optional)"
            placeholderTextColor="#9A9A9A"
            style={[
              styles.textArea,
              focusedField === 'notes' && styles.frameFocused,
            ]}
            textAlignVertical="top"
            value={notes}
          />
        </View>
      </ScrollView>

      {/* Bottom Submit Bid Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit Bid"
          onPress={onSubmitSuccess}
          style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
        >
          <Text style={styles.submitBtnText}>Submit Bid</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  pressed: {
    opacity: 0.8,
  },
  navBar: {
    width: 390,
    maxWidth: '100%',
    minHeight: 50,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_COLOR,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 20,
    padding: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitleCol: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  navTitle: {
    fontFamily: BRICOLAGE_SEMIBOLD_FONT,
    fontWeight: '600',
    fontSize: 18,
    color: '#3E3E3E',
  },
  navSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 16,
  },
  reviewCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 260,
    alignSelf: 'center',
    gap: 10,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  productReqLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    color: '#787A76',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: 16,
    color: '#141414',
  },
  itemSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    color: '#787A76',
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
  },
  selectFrame: {
    width: '100%',
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 13,
    color: '#141414',
  },
  placeholderText: {
    color: '#9A9A9A',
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
    color: '#141414',
  },
  inlineDropdownTextSelected: {
    fontWeight: '700',
    color: GREEN,
  },
  currencyFrame: {
    width: '100%',
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rupee: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: GREEN,
  },
  currencyInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
    paddingVertical: 0,
  },
  estimatedTotal: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: GREEN,
  },
  sectionBlock: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    gap: 10,
  },
  uploadCard: {
    width: 342,
    maxWidth: '100%',
    height: 146,
    alignSelf: 'center',
    gap: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#1B7A3D',
    backgroundColor: '#F4F8F5',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#141414',
  },
  uploadSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  notesHeader: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.8,
    color: '#3E3E3E',
  },
  textArea: {
    width: '100%',
    height: 110,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2ECE6',
    backgroundColor: '#FFFFFF',
    padding: 16,
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#141414',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  frameFocused: {
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  submitBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  submitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 15,
    color: '#FFFFFF',
  },
});

import React, { useState } from 'react';
import {
  Image,
  Keyboard,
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
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  MapPin,
  MoreHorizontal,
  Shield,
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

export interface B2BReviewOpportunityScreenProps {
  onBack?: () => void;
  onSubmitBid?: () => void;
}

const REPORT_REASONS = [
  'Misleading / Fake Listing',
  'Incorrect Specs or Quantity',
  'Spam or Duplicate Post',
  'Other Reason',
];

export default function B2BReviewOpportunityScreen({
  onBack,
  onSubmitBid,
}: B2BReviewOpportunityScreenProps) {
  const insets = useSafeAreaInsets();
  const [saved, setSaved] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reasonOpen, setReasonOpen] = useState(false);
  const [reportDesc, setReportDesc] = useState('');
  const [focusedField, setFocusedField] = useState<'reason' | 'desc' | null>(null);

  if (reportOpen) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.navBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => {
              setReportOpen(false);
              setReasonOpen(false);
              setFocusedField(null);
            }}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <ArrowLeft size={16} color="#141414" strokeWidth={2.6} />
          </Pressable>
          <View style={styles.navTitleCol}>
            <Text style={styles.navTitle}>Report Project</Text>
            <Text style={styles.navSubtitle}>Rooftop Solar 5kW</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.reportBody}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.reportFieldGroup, reasonOpen && { zIndex: 50 }]}>
            <Text style={styles.reportLabel}>Report Reason</Text>
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setFocusedField('reason');
                setReasonOpen((p) => !p);
              }}
              style={[
                styles.reportSelectFrame,
                focusedField === 'reason' && styles.reportFrameFocused,
              ]}
            >
              <Text
                style={[
                  styles.reportSelectText,
                  !reportReason && styles.reportPlaceholder,
                ]}
                numberOfLines={1}
              >
                {reportReason || 'Select'}
              </Text>
              <ChevronDown size={18} color="#787A76" strokeWidth={2} />
            </Pressable>
            {reasonOpen && (
              <View style={styles.inlineDropdownList}>
                {REPORT_REASONS.map((opt) => {
                  const selected = reportReason === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        setReportReason(opt);
                        setReasonOpen(false);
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
                      {selected && <Check size={15} color={GREEN} strokeWidth={2.5} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.reportFieldGroup}>
            <Text style={styles.reportLabel}>Description</Text>
            <TextInput
              multiline
              numberOfLines={5}
              onBlur={() => setFocusedField(null)}
              onChangeText={setReportDesc}
              onFocus={() => {
                setReasonOpen(false);
                setFocusedField('desc');
              }}
              placeholder="Explain us here..."
              placeholderTextColor="#9A9A9A"
              style={[
                styles.reportTextArea,
                focusedField === 'desc' && styles.reportFrameFocused,
              ]}
              textAlignVertical="top"
              value={reportDesc}
            />
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom + 16, 24) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Submit"
            onPress={() => {
              setReportOpen(false);
              setReportReason('');
              setReportDesc('');
              setFocusedField(null);
            }}
            style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
          >
            <Text style={styles.submitBtnText}>Submit</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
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
          <Text style={styles.navTitle}>Review Opportunity</Text>
          <Text style={styles.navSubtitle}>5 Unit • Chandigarh</Text>
        </View>

        <Pressable
          hitSlop={8}
          onPress={() => setMenuVisible(true)}
          style={styles.moreBtn}
        >
          <MoreHorizontal size={20} color="#3E3E3E" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Card 1: POSTED BY */}
        <View style={styles.reviewCard}>
          <Text style={styles.cardLabel}>POSTED BY</Text>
          <View style={styles.postedRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
              }}
              style={styles.posterAvatar}
            />
            <View style={styles.posterTextCol}>
              <Text style={styles.itemTitle}>A*****h</Text>
              <Text style={styles.itemSubtitle}>Member Since 2018</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save opportunity"
              onPress={() => setSaved((prev) => !prev)}
              style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
            >
              <Bookmark
                size={15}
                color="#F7B53A"
                fill={saved ? '#F7B53A' : 'transparent'}
                strokeWidth={2}
              />
            </Pressable>
          </View>
        </View>

        {/* Card 2: LOCATION */}
        <View style={styles.reviewCard}>
          <Text style={styles.cardLabel}>LOCATION</Text>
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

        {/* Card 3: REQUIREMENT */}
        <View style={styles.reviewCard}>
          <Text style={styles.cardLabel}>REQUIREMENT</Text>
          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <Zap size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Solar Panels</Text>
              <Text style={styles.itemSubtitle}>06 Units</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <Zap size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>Inverters</Text>
              <Text style={styles.itemSubtitle}>10 Units</Text>
            </View>
          </View>
        </View>

        {/* Card 4: DOCUMENTS */}
        <View style={[styles.reviewCard, styles.documentsCard]}>
          <Text style={styles.cardLabel}>DOCUMENTS</Text>
          <View style={styles.docsThumbRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&q=80',
              }}
              style={styles.docThumb}
            />
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&q=80',
              }}
              style={styles.docThumb}
            />
            <View style={styles.moreDocsBox}>
              <FileText size={18} color={GREEN} strokeWidth={2} />
              <Text style={styles.moreDocsText}>+4 More</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <FileText size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.notesTitle}>Additional notes</Text>
              <Text style={styles.notesText}>
                Looking for competitive pricing from verified suppliers with reliable delivery timelines. Please include available brands, product specifications, warranty, and payment terms.
              </Text>
            </View>
          </View>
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
          onPress={onSubmitBid}
          style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
        >
          <Text style={styles.submitBtnText}>Submit Bid</Text>
        </Pressable>
      </View>

      {/* Three-dot Bottom Sheet */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.sheetCard}>
            <Pressable
              onPress={() => {
                setMenuVisible(false);
                setReportOpen(true);
              }}
              style={styles.sheetRow}
            >
              <View style={styles.sheetIconBox}>
                <Shield size={16} color="#141414" strokeWidth={2} />
              </View>
              <Text style={styles.sheetRowText}>Report Project</Text>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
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
    justifyContent: 'space-between',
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
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#141414',
  },
  navSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  moreBtn: {
    padding: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 14,
  },
  reviewCard: {
    width: 342,
    maxWidth: '100%',
    minHeight: 111,
    alignSelf: 'center',
    gap: 14,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 2,
  },
  documentsCard: {
    minHeight: 220,
    padding: 14,
    gap: 10,
  },
  cardLabel: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: '#787A76',
    letterSpacing: 0.5,
  },
  postedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  posterAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  posterTextCol: {
    flex: 1,
    gap: 2,
  },
  saveBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFF1D6',
    borderWidth: 1,
    borderColor: '#F7B53A',
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 16,
    color: '#3E3E3E',
  },
  notesTitle: {
    fontFamily: 'Instrument Sans',
    fontWeight: '600',
    fontSize: 15,
    color: '#3E3E3E',
  },
  itemSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  docsThumbRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  docThumb: {
    width: '32%',
    height: 96,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  moreDocsBox: {
    width: '32%',
    height: 96,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  moreDocsText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: GREEN,
  },
  notesText: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    color: '#787A76',
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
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
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: 390,
    maxWidth: '100%',
    minHeight: 138,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    justifyContent: 'center',
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  sheetIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRowText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 15,
    color: '#141414',
  },
  reportBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 18,
  },
  reportFieldGroup: {
    gap: 8,
  },
  reportLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#3E3E3E',
  },
  reportSelectFrame: {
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
  reportSelectText: {
    flex: 1,
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 14,
    color: '#141414',
  },
  reportPlaceholder: {
    color: '#9A9A9A',
  },
  reportTextArea: {
    width: '100%',
    minHeight: 112,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    padding: 14,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#141414',
  },
  reportFrameFocused: {
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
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
});

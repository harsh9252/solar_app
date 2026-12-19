import React, { useState } from 'react';
import {
  Image,
  Modal,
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
  Award,
  ChevronRight,
  FileText,
  HelpCircle,
  MapPin,
  MoreHorizontal,
  Pencil,
  SquarePen,
  Sun,
  Trash2,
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

export interface B2BPendingReviewScreenProps {
  onBack?: () => void;
  onEditBid?: () => void;
}

export default function B2BPendingReviewScreen({
  onBack,
  onEditBid,
}: B2BPendingReviewScreenProps) {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);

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
        {/* Card 1: BIDDING DETAILS */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>BIDDING DETAILS</Text>
            <View style={styles.pendingPill}>
              <Text style={styles.pendingPillText}>APPROVAL PENDING</Text>
            </View>
          </View>

          <View style={styles.amountRow}>
            <Text style={styles.bidAmount}>₹2.72 L</Text>
            <View style={styles.levelPill}>
              <Award size={12} color="#D97706" strokeWidth={2.2} />
              <Text style={styles.levelText}>LEVEL 1</Text>
            </View>
          </View>

          <View style={styles.chipsRow}>
            <View style={styles.specChip}>
              <Zap size={12} color={GREEN} strokeWidth={2} />
              <Text style={styles.specChipText}>Inverter (10)</Text>
            </View>
            <View style={styles.specChip}>
              <Sun size={12} color={GREEN} strokeWidth={2} />
              <Text style={styles.specChipText}>Rooftop Solar (2kWh)</Text>
            </View>
          </View>
        </View>

        {/* Card 2: PRODUCT REQUIRED */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>PRODUCT REQUIRED</Text>
            <Pressable
              onPress={onEditBid}
              style={({ pressed }) => [styles.editGreenPill, pressed && styles.pressed]}
            >
              <Pencil size={12} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.editGreenText}>Edit</Text>
            </Pressable>
          </View>

          <View style={styles.productBlock}>
            <View style={styles.productTopRow}>
              <View style={styles.iconBox}>
                <Zap size={18} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.productTitleCol}>
                <Text style={styles.itemTitle}>Solar Panels</Text>
                <Text style={styles.itemSubtitle}>x 10</Text>
              </View>
              <Text style={styles.totalText}>Total ₹66,000</Text>
            </View>
            <View style={styles.metaChipsRow}>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Brand : Warree Energies</Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Price Per Unit : ₹12,000</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.productBlock}>
            <View style={styles.productTopRow}>
              <View style={styles.iconBox}>
                <Zap size={18} color={GREEN} strokeWidth={2} />
              </View>
              <View style={styles.productTitleCol}>
                <Text style={styles.itemTitle}>Inverter</Text>
                <Text style={styles.itemSubtitle}>x 06</Text>
              </View>
              <Text style={styles.totalText}>Total ₹42,000</Text>
            </View>
            <View style={styles.metaChipsRow}>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Brand : Luminous Enegry</Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>Price Per Unit : ₹8,000</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Card 3: REQUIRED DOCUMENTS */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>REQUIRED DOCUMENTS</Text>
            <Pressable
              onPress={onEditBid}
              style={({ pressed }) => [styles.editGreyPill, pressed && styles.pressed]}
            >
              <Pencil size={12} color="#3E3E3E" strokeWidth={2.2} />
              <Text style={styles.editGreyText}>Edit</Text>
            </Pressable>
          </View>

          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&q=80',
            }}
            style={styles.singleDocThumb}
          />

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <View style={styles.iconBox}>
              <FileText size={18} color={GREEN} strokeWidth={2} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.notesTitle}>Our Additional notes</Text>
              <Text style={styles.notesText}>
                Ut vel tincidunt lorem. Duis urna lacus, pharetra sed interdum nec, volutpat condimentum felis. Ut justo ipsum, sodales a dictum id, faucibus nec quam.
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeading}>MORE INFORMATION</Text>

        {/* Card 4: POSTED BY */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>POSTED BY</Text>
          <View style={styles.itemRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
              }}
              style={styles.posterAvatar}
            />
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>A*****h</Text>
              <Text style={styles.itemSubtitle}>Member Since 2018</Text>
            </View>
          </View>
        </View>

        {/* Card 5: LOCATION */}
        <View style={styles.card}>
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

        {/* Card 6: DOCUMENTS */}
        <View style={styles.card}>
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
          <View
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom + 12, 24) },
            ]}
          >
            <Pressable
              onPress={() => {
                setMenuVisible(false);
                onEditBid?.();
              }}
              style={styles.sheetRow}
            >
              <View style={styles.sheetIconBox}>
                <SquarePen size={16} color="#141414" strokeWidth={2} />
              </View>
              <Text style={styles.sheetRowText}>Edit Bid</Text>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>

            <View style={styles.sheetDivider} />

            <Pressable
              onPress={() => {
                setMenuVisible(false);
                setDeleteConfirmVisible(true);
              }}
              style={styles.sheetRow}
            >
              <View style={styles.sheetIconBox}>
                <Trash2 size={16} color="#141414" strokeWidth={2} />
              </View>
              <Text style={styles.sheetRowText}>Delete Bid</Text>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>

            <View style={styles.sheetDivider} />

            <Pressable
              onPress={() => setMenuVisible(false)}
              style={styles.sheetRow}
            >
              <View style={styles.sheetIconBox}>
                <HelpCircle size={16} color="#141414" strokeWidth={2} />
              </View>
              <Text style={styles.sheetRowText}>Need Help</Text>
              <ChevronRight size={18} color="#3E3E3E" />
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Delete Bid Confirmation Bottom Sheet */}
      <Modal
        visible={deleteConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteConfirmVisible(false)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setDeleteConfirmVisible(false)}
        >
          <View
            style={[
              styles.deleteSheetCard,
              { paddingBottom: Math.max(insets.bottom + 16, 24) },
            ]}
          >
            <Text style={styles.deleteTitle}>
              Are you sure want to Delete Bid?
            </Text>
            <Text style={styles.deleteSubtitle}>
              Deleted bids can't be restore, Take Your Decision Wisely.
            </Text>
            <View style={styles.deleteBtnsRow}>
              <Pressable
                onPress={() => setDeleteConfirmVisible(false)}
                style={({ pressed }) => [
                  styles.deleteNoBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.deleteNoText}>NO</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setDeleteConfirmVisible(false);
                  onBack?.();
                }}
                style={({ pressed }) => [
                  styles.deleteYesBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.deleteYesText}>Yes, Delete</Text>
              </Pressable>
            </View>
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
  card: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    gap: 12,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1B7A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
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
    letterSpacing: 0.5,
    color: '#787A76',
  },
  pendingPill: {
    backgroundColor: '#FFF1D6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingPillText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#D97706',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bidAmount: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 24,
    color: '#141414',
  },
  levelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 10,
    color: '#3E3E3E',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specChip: {
    height: 24,
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 26,
    backgroundColor: '#007E3E1A',
    flexDirection: 'row',
    alignItems: 'center',
  },
  specChipText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 10,
    color: GREEN,
  },
  editGreenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  editGreenText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: GREEN,
  },
  editGreyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  editGreyText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 11,
    color: '#3E3E3E',
  },
  productBlock: {
    gap: 8,
  },
  productTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  productTitleCol: {
    flex: 1,
    gap: 2,
  },
  totalText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 12,
    color: GREEN,
  },
  metaChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaChip: {
    backgroundColor: '#F4F5F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaChipText: {
    fontFamily: 'Manrope',
    fontWeight: '500',
    fontSize: 11,
    color: '#3E3E3E',
  },
  singleDocThumb: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  sectionHeading: {
    width: 342,
    maxWidth: '100%',
    alignSelf: 'center',
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    color: '#141414',
    marginTop: 4,
  },
  posterAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
  itemSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 12,
    color: '#787A76',
  },
  notesTitle: {
    fontFamily: 'Instrument Sans',
    fontWeight: '600',
    fontSize: 15,
    color: '#3E3E3E',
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
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: 390,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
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
  sheetDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  deleteSheetCard: {
    width: 390,
    maxWidth: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 10,
  },
  deleteTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 18,
    color: '#141414',
    textAlign: 'center',
  },
  deleteSubtitle: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: '#787A76',
    textAlign: 'center',
    marginBottom: 8,
  },
  deleteBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteNoBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteNoText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: GREEN,
  },
  deleteYesBtn: {
    flex: 1.4,
    height: 46,
    borderRadius: 23,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteYesText: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 14,
    color: '#FFFFFF',
  },
});

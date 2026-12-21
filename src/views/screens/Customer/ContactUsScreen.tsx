import React, { useEffect, useState, useRef } from 'react';
import {
  Platform,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  StatusBar,
  TextInput,
} from 'react-native';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { raiseTicket, getMyTickets } from '../../../api/support';
import { ApiError } from '../../../api/errors';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E7EB';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export type ContactUsScreenProps = {
  onBack?: () => void;
  onSubmitSuccess?: () => void;
};

export default function ContactUsScreen({
  onBack,
  onSubmitSuccess,
}: ContactUsScreenProps) {
  const insets = useSafeAreaInsets();
  const [subject, setSubject] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [type, setType] = useState<'help' | 'contact' | 'complaint'>('help');
  const [category, setCategory] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [myTicketsLoading, setMyTicketsLoading] = useState(true);
  const [focusedField, setFocusedField] = useState<'subject' | 'description' | null>(null);
  const subjectInputRef = useRef<any>(null);
  const descriptionInputRef = useRef<any>(null);

  // Fetch my tickets on mount
  useEffect(() => {
    async function fetchTickets() {
      setMyTicketsLoading(true);
      setError(null);
      try {
        const result = await getMyTickets();
        if (result.success && result.tickets) {
          setTickets(result.tickets);
        }
      } catch (err: any) {
        console.error('Failed to fetch tickets:', err);
        setError(err.message || 'Failed to load tickets');
      } finally {
        setMyTicketsLoading(false);
      }
    }
    fetchTickets();
  }, []);

  const handleSubmit = async () => {
    if (!subject.trim() || !description.trim()) {
      setError('Please fill in all fields (subject and description)');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await raiseTicket({
        type,
        category,
        subject: subject.trim(),
        message: description.trim(),
        attachments: [],
      });

      if (result.success) {
        setSubmitting(false);
        setSubject('');
        setDescription('');
        setType('help');
        setCategory('');
        onSubmitSuccess?.();
      } else if (result.error) {
        setError(result.error.message || 'Failed to submit ticket');
      } else {
        setError('Failed to submit ticket. Please try again.');
      }
    } catch (err: any) {
      console.error('Ticket submission error:', err);
      setError(err.message || 'Failed to submit ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Load type options based on category
  const typeOptions: Array<{
    label: string;
    value: 'help' | 'contact' | 'complaint';
    description: string;
  }> = [
    { label: 'Help/Support', value: 'help', description: 'General help and support' },
    { label: 'Contact Us', value: 'contact', description: 'Get in touch with us' },
    { label: 'Complaint', value: 'complaint', description: ' lodge a complaint' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (Dark Background with Back Button & Title)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          { paddingTop: insets.top },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back Button */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButtonBox, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          {/* Title: Contact Us */}
          <Text style={styles.headerTitle}>Contact Us</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Field 1: Type Selection */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Issue Type</Text>
          <View style={styles.typeSelector}>
            {typeOptions.map((opt) => (
              <Pressable
                key={opt.value}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
                onPress={() => setType(opt.value)}
                style={({ pressed }) => [
                  styles.typeOption,
                  pressed && styles.typeOptionPressed,
                ]}
              >
                <Text style={[{ ...styles.typeOptionText, color: type === opt.value ? GREEN : MUTED_GRAY }]}>{opt.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Field 2: Category */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Category</Text>
          <TextInput
            style={styles.textInputSingle}
            placeholder="Category (optional)"
            value={category || ''}
            onChangeText={setCategory}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Field 3: Subject */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Subject</Text>
          <Pressable
            onPress={() => subjectInputRef.current?.focus()}
            style={[styles.inputBox, focusedField === 'subject' && styles.frameFocused]}
          >
            <TextInput
              ref={subjectInputRef}
              style={styles.textInputSingle}
              placeholder="Subject"
              placeholderTextColor="#9CA3AF"
              value={subject}
              onFocus={() => setFocusedField('subject')}
              onBlur={() => setFocusedField((prev) => (prev === 'subject' ? null : prev))}
              onChangeText={setSubject}
            />
          </Pressable>
        </View>

        {/* Field 4: Description */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Description</Text>
          <Pressable
            onPress={() => descriptionInputRef.current?.focus()}
            style={[styles.descriptionBox, focusedField === 'description' && styles.frameFocused]}
          >
            <TextInput
              ref={descriptionInputRef}
              style={styles.textInputMulti}
              multiline
              numberOfLines={6}
              placeholder="Explain us here..."
              placeholderTextColor="#9CA3AF"
              value={description}
              onFocus={() => setFocusedField('description')}
              onBlur={() =>
                setFocusedField((prev) => (prev === 'description' ? null : prev))
              }
              onChangeText={setDescription}
              textAlignVertical="top"
            />
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom Submit Button */}
      <View
        style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit"
          onPress={handleSubmit}
          style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
        >
          <Text style={styles.submitBtnText}>
            {submitting ? 'Submitting...' : 'Submit'}
          </Text>
        </Pressable>
      </View>

      {/* Error State */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* My Tickets List */}
      {tickets.length > 0 && (
        <View style={styles.ticketsSection}>
          <Text style={styles.ticketsHeading}>My Tickets</Text>
          <View style={styles.ticketsList}>
            {tickets.map((ticket) => (
              <View key={ticket.id} style={styles.ticketItem}>
                <Text style={styles.ticketSubject}>{ticket.subject || 'No subject'}</Text>
                <Text style={styles.ticketStatus}>{ticket.status.toUpperCase()}</Text>
                <Text style={styles.ticketDate}>{ticket.filedDate}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block (width: 390, height: 125, background: #111111) */
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
    opacity: 1,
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
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 24,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Form Scroll Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 20,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 18,
    color: INK_DARK,
  },
  inputBox: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  textInputSingle: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK_DARK,
    padding: 0,
  },
  descriptionBox: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  textInputMulti: {
    fontFamily: 'Manrope',
    fontSize: 14,
    lineHeight: 20,
    color: INK_DARK,
    minHeight: 108,
  },

  /* Type Selector */
  typeSelector: {
    gap: 6,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: '#FFFFFF',
  },
  typeOption: {
    padding: 8,
    borderRadius: 8,
  },
  typeOptionPressed: {
    backgroundColor: GREEN,
  },
  typeOptionText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#787A76',
  },
  typeOptionTextActive: {
    color: GREEN,
    fontWeight: '600',
  },

  /* Bottom Submit Bar */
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
  bottomBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    backgroundColor: '#FAFAFA',
  },
  submitBtn: {
    width: '100%',
    height: 48,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#007E3E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007E3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  submitBtnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    color: '#FFFFFF',
  },

  /* Error Banner */
  errorBanner: {
    marginHorizontal: 20,
    marginVertical: 12,
    padding: 12,
    backgroundColor: '#FFF0F0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontFamily: 'Manrope',
    fontSize: 14,
  },

  /* My Tickets Section */
  ticketsSection: {
    marginHorizontal: 20,
    marginVertical: 12,
  },
  ticketsHeading: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: INK_DARK,
    marginBottom: 8,
  },
  ticketsList: {
    gap: 8,
  },
  ticketItem: {
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketSubject: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: INK_DARK,
  },
  ticketStatus: {
    fontFamily: 'Manrope',
    fontSize: 11,
    fontWeight: '500',
    color: GREEN,
    marginLeft: 8,
  },
  ticketDate: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED_GRAY,
  },
});

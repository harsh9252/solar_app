import React, { useState } from 'react';
import {
  Image,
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
import { ArrowLeft, Paperclip, Send } from 'lucide-react-native';

const GREEN = '#007E3E';
const BORDER_COLOR = '#E5E5E5';
const BRICOLAGE_BOLD_FONT =
  Platform.OS === 'ios' ? 'Bricolage Grotesque' : 'BricolageGrotesque-Bold';
const BRICOLAGE_BOLD_WEIGHT = Platform.OS === 'ios' ? '700' : 'normal';

const AVATAR_URI =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200';

export interface B2BChatDetailScreenProps {
  onBack?: () => void;
}

export default function B2BChatDetailScreen({
  onBack,
}: B2BChatDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<{ id: string; text: string }[]>([]);

  const handleSend = () => {
    const trimmed = messageText.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), text: trimmed },
    ]);
    setMessageText('');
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

        <Image source={{ uri: AVATAR_URI }} style={styles.avatar} />

        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>Akash Sangwan</Text>
          <Text style={styles.headerProject}>Battery Storage - 5kW</Text>
        </View>
      </View>

      {/* Messages Area */}
      <ScrollView
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View key={msg.id} style={styles.sentBubble}>
            <Text style={styles.sentText}>{msg.text}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Input Bar */}
      <View
        style={[
          styles.inputBar,
          { paddingBottom: 2 },
        ]}
      >
        <View style={styles.inputPill}>
          <TextInput
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Type message here..."
            placeholderTextColor="#9A9C98"
            style={styles.input}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Attach file"
            hitSlop={8}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <Paperclip size={18} color="#787A76" strokeWidth={2} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          onPress={handleSend}
          style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]}
        >
          <Send size={18} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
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
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EAEAEA',
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  headerName: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 16,
    color: '#3E3E3E',
  },
  headerProject: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    color: GREEN,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
    gap: 10,
  },
  sentBubble: {
    alignSelf: 'flex-end',
    backgroundColor: GREEN,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: '78%',
  },
  sentText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#FFFFFF',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: BORDER_COLOR,
    gap: 10,
  },
  inputPill: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#3E3E3E',
    paddingVertical: 0,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});

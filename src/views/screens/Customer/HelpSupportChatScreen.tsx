import React, { useEffect, useRef, useState } from 'react';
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
import { ArrowLeft, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

const GREEN = '#007E3E';
const INK_DARK = '#141414';
const TEXT_DARK = '#3E3E3E';
const MUTED_GRAY = '#9CA3AF';
const BORDER_DIVIDER = '#F0F0F0';

export type HelpChatMessage = {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
};

export type HelpSupportChatScreenProps = {
  onBack?: () => void;
  userName?: string;
};

export default function HelpSupportChatScreen({
  onBack,
  userName = 'Chandra',
}: HelpSupportChatScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const initialHeightRef = useRef<number | null>(null);
  const currentHeightRef = useRef<number>(0);
  const keyboardOpenRef = useRef(false);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);
  const [inputText, setInputText] = useState('');
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    let timer: ReturnType<typeof setTimeout> | null = null;
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      if (keyboardOpenRef.current) {
        return;
      }
      keyboardOpenRef.current = true;
      const kbHeight = event.endCoordinates.height;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        if (!keyboardOpenRef.current) {
          return;
        }
        const initialH = initialHeightRef.current;
        const currentH = currentHeightRef.current;
        const shrunkBy =
          initialH !== null ? Math.max(0, initialH - currentH) : 0;
        const needed = Math.max(0, kbHeight - shrunkBy);
        setAndroidKeyboardHeight(needed);
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 60);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      keyboardOpenRef.current = false;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      setAndroidKeyboardHeight(0);
    });
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  const [messages, setMessages] = useState<HelpChatMessage[]>([
    {
      id: '1',
      sender: 'user',
      text: 'Can you share the pricing including installation and warranty?',
      time: '12:00 PM',
    },
    {
      id: '2',
      sender: 'ai',
      text: `Hi ${userName}, thank you for selecting us. We can offer you high-efficiency Tier-1 panels.`,
      time: '12:00 PM',
    },
  ]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    const currentTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: HelpChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      time: currentTime,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 80);

    // Simulated helpful AI response
    setTimeout(() => {
      const aiReply: HelpChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Our team will review your requirement and share the detailed subsidy breakdown shortly.',
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, aiReply]);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 80);
    }, 800);
  };

  return (
    <View
      style={styles.root}
      onLayout={(event) => {
        const h = event.nativeEvent.layout.height;
        currentHeightRef.current = h;
        if (initialHeightRef.current === null || !keyboardOpenRef.current) {
          initialHeightRef.current = Math.max(initialHeightRef.current ?? 0, h);
        }
      }}
    >
      <StatusBar barStyle="dark-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top + 8,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back Button */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backTrigger,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.4} />
          </Pressable>

          {/* AI Logo Icon (Green circle with light-green leaf & white electric plug) */}
          <View style={styles.avatarWrap}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 3.5C8.5 6.8 6.8 9.8 6.8 12.6C6.8 15.6 9.1 17.8 12 17.8C14.9 17.8 17.2 15.6 17.2 12.6C17.2 9.8 15.5 6.8 12 3.5Z"
                fill="#95C947"
              />
              <Rect x={9.6} y={9.2} width={1.7} height={3.2} rx={0.85} fill="#FFFFFF" />
              <Rect x={12.7} y={9.2} width={1.7} height={3.2} rx={0.85} fill="#FFFFFF" />
              <Path
                d="M7.6 12.2H16.4V13.2C16.4 15.63 14.43 17.6 12 17.6C9.57 17.6 7.6 15.63 7.6 13.2V12.2Z"
                fill="#FFFFFF"
              />
              <Rect x={10.7} y={17.2} width={2.6} height={1.6} rx={0.6} fill="#FFFFFF" />
              <Rect x={11.3} y={18.6} width={1.4} height={2.4} rx={0.7} fill="#FFFFFF" />
            </Svg>
          </View>

          {/* Header Title: Zero Bill Energy AI */}
          <Text style={styles.headerTitle}>Zero Bill Energy AI</Text>
        </View>
      </View>

      {/* ==================================================================
          2. CHAT MESSAGES SCROLL VIEW
         ================================================================== */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 20 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {messages.map((item) => {
            const isUser = item.sender === 'user';
            return (
              <View
                key={item.id}
                style={[
                  styles.messageRow,
                  isUser ? styles.messageRowUser : styles.messageRowAi,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    isUser ? styles.bubbleUser : styles.bubbleAi,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      isUser ? styles.messageTextUser : styles.messageTextAi,
                    ]}
                  >
                    {item.text}
                  </Text>
                </View>

                {/* Timestamp */}
                <Text
                  style={[
                    styles.timeText,
                    isUser ? styles.timeTextUser : styles.timeTextAi,
                  ]}
                >
                  {item.time}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        {/* ==================================================================
            3. BOTTOM INPUT BAR
           ================================================================== */}
        <View
          style={[
            styles.bottomBar,
            {
              paddingBottom:
                androidKeyboardHeight > 0
                  ? 10
                  : Math.max(insets.bottom, 12) + 6,
              marginBottom: androidKeyboardHeight,
            },
          ]}
        >
          <View style={styles.inputRow}>
            {/* Input field */}
            <View
              style={[
                styles.inputWrap,
                (inputFocused || inputText.length > 0) &&
                  styles.inputWrapFocused,
              ]}
            >
              <TextInput
                style={styles.textInput}
                placeholder="Type message here..."
                placeholderTextColor={MUTED_GRAY}
                value={inputText}
                onChangeText={setInputText}
                onFocus={() => {
                  setInputFocused(true);
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 80);
                }}
                onBlur={() => setInputFocused(false)}
                blurOnSubmit={false}
                returnKeyType="send"
                onSubmitEditing={handleSend}
              />
            </View>

            {/* Send Button */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send message"
              onPress={handleSend}
              style={({ pressed }) => [
                styles.sendBtn,
                pressed && styles.pressed,
              ]}
            >
              <Send size={20} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardView: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header */
  headerBlock: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDER_DIVIDER,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backTrigger: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Manrope',
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 20,
    color: INK_DARK,
  },

  /* Scroll Messages */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  messageRow: {
    width: '100%',
  },
  messageRowUser: {
    alignItems: 'flex-end',
  },
  messageRowAi: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  bubbleUser: {
    backgroundColor: GREEN,
    borderRadius: 18,
    borderTopRightRadius: 4,
  },
  bubbleAi: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  messageText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    lineHeight: 20,
  },
  messageTextUser: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  messageTextAi: {
    color: TEXT_DARK,
    fontWeight: '400',
  },
  timeText: {
    fontFamily: 'Manrope',
    fontSize: 11,
    color: MUTED_GRAY,
    marginTop: 4,
    marginHorizontal: 4,
  },
  timeTextUser: {
    alignSelf: 'flex-end',
  },
  timeTextAi: {
    alignSelf: 'flex-start',
  },

  /* Bottom Input Bar */
  bottomBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: BORDER_DIVIDER,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWrap: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  inputWrapFocused: {
    borderWidth: 2,
    borderColor: GREEN,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  textInput: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK_DARK,
    padding: 0,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
});

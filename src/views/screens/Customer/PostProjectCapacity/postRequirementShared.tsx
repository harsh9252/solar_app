import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

export const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

export const BRICOLAGE_BOLD_WEIGHT = Platform.select<TextStyle['fontWeight']>({
  ios: '700',
  default: undefined,
});

/** Consistent notch-to-header spacing across all Post Requirement steps. */
export const POST_REQUIREMENT_HEADER_TOP = 22;
export const POST_REQUIREMENT_HEADER_BOTTOM = 18;

/** Shared "Post Requirement" header title typography across requirement steps. */
export const POST_REQUIREMENT_HEADER_TITLE: TextStyle = {
  color: '#1F2937',
  fontFamily: BRICOLAGE_BOLD_FONT,
  fontSize: 22,
  fontWeight: BRICOLAGE_BOLD_WEIGHT,
  lineHeight: 24,
  letterSpacing: 0,
  textAlign: 'center',
  includeFontPadding: false,
};

/** Shared progress track layout across Steps 1–4. */
export const POST_REQUIREMENT_PROGRESS_TRACK: ViewStyle = {
  width: 342,
  maxWidth: '100%',
  height: 6,
  opacity: 1,
  borderRadius: 3,
  backgroundColor: '#E0EDE6',
  overflow: 'hidden',
  alignSelf: 'center',
};

/** Shared step heading typography ("What solar solutions are you looking for?", etc.). */
export const POST_REQUIREMENT_HEADING: TextStyle = {
  color: '#141414',
  fontFamily: BRICOLAGE_BOLD_FONT,
  fontSize: 28,
  fontWeight: BRICOLAGE_BOLD_WEIGHT,
  lineHeight: 34,
  letterSpacing: 0,
  includeFontPadding: false,
};

/** Shared green focus border & glow shadow for Post Requirement text inputs. */
export const POST_REQUIREMENT_INPUT_FOCUSED: ViewStyle = {
  borderColor: '#007E3E',
  borderWidth: 1.5,
  shadowColor: '#007E3E',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.16,
  shadowRadius: 20,
  elevation: 4,
};

/**
 * Keeps bottom-positioned form inputs scrolled into view above the software
 * keyboard across iOS and both resize / edge-to-edge Android configurations.
 */
export function useKeyboardBottomScroll() {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const maxRootHeightRef = useRef(0);
  const currentRootHeightRef = useRef(0);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [androidKeyboardInset, setAndroidKeyboardInset] = useState(0);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const scheduleScrollToBottom = useCallback(
    (delayMs = 140) => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = setTimeout(scrollToBottom, delayMs);
    },
    [scrollToBottom],
  );

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    let resizeCheckTimer: ReturnType<typeof setTimeout> | null = null;
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;

    const showSub = Keyboard.addListener(showEvent, e => {
      if (Platform.OS === 'android') {
        const kbHeight = e.endCoordinates?.height ?? 0;
        resizeCheckTimer = setTimeout(() => {
          const wasResized =
            maxRootHeightRef.current > 0 &&
            currentRootHeightRef.current < maxRootHeightRef.current - 80;
          setAndroidKeyboardInset(wasResized ? 0 : kbHeight);
          scrollTimer = setTimeout(scrollToBottom, 60);
        }, 50);
      } else {
        scrollTimer = setTimeout(scrollToBottom, 60);
      }
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      if (resizeCheckTimer) clearTimeout(resizeCheckTimer);
      if (scrollTimer) clearTimeout(scrollTimer);
      if (Platform.OS === 'android') {
        setAndroidKeyboardInset(0);
      }
    });

    return () => {
      if (resizeCheckTimer) clearTimeout(resizeCheckTimer);
      if (scrollTimer) clearTimeout(scrollTimer);
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollToBottom]);

  const handleRootLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    currentRootHeightRef.current = height;
    if (height > maxRootHeightRef.current) {
      maxRootHeightRef.current = height;
    }
  };

  return {
    scrollRef,
    androidKeyboardInset,
    handleRootLayout,
    scheduleScrollToBottom,
  };
}

/**
 * Circular white back trigger (#FFFFFF, 1px #E5E5E5 border, radius 20)
 * containing an arrow-left vector (8x8 at top: 6, left: 6) with 2px #3E3E3E stroke.
 */
export function PostRequirementBackButton({
  onPress,
  style,
}: {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityLabel="Go back"
      accessibilityRole="button"
      hitSlop={12}
      onPress={onPress}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}
    >
      <Svg
        width={20}
        height={20}
        viewBox="0 0 20 20"
        fill="none"
        style={styles.icon}
      >
        <Path
          d="M14 10H6M10 6L6 10L10 14"
          stroke="#3E3E3E"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 26,
    height: 26,
    opacity: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    opacity: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});

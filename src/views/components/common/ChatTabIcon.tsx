import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MessageSquare } from 'lucide-react-native';
import { useOptionalChat } from '../../../controllers/ChatContext';
import { Colors } from '../../../theme/colors';

export interface ChatTabIconProps {
  color: string;
  size?: number;
  strokeWidth?: number;
  unreadCount?: number;
}

/**
 * Chats tab icon with live sum(unread) badge from ChatContext.
 * Safe to render standalone in tests without ChatProvider.
 */
export default function ChatTabIcon({
  color,
  size = 20,
  strokeWidth = 1.9,
  unreadCount,
}: ChatTabIconProps) {
  const chat = useOptionalChat();
  const count = Math.max(0, unreadCount ?? chat?.totalUnread ?? 0);

  return (
    <View style={styles.wrap}>
      <MessageSquare size={size} color={color} strokeWidth={strokeWidth} />
      {count > 0 ? (
        <View
          style={styles.badge}
          accessibilityLabel={`${count} unread messages`}
        >
          <Text style={styles.badgeText}>
            {count > 99 ? '99+' : String(count)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: Colors.primary,
    borderWidth: 1.5,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
    includeFontPadding: false,
  },
});

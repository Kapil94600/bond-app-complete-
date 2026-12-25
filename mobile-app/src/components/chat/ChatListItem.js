// ============================================
// Chat List Item Component
// ============================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../ui/Avatar';
import colors from '../../utils/colors';
import { truncate, timeAgo } from '../../utils/format';

export default function ChatListItem({ chat, currentUserId, onPress }) {
  // Get other participant (for direct chats)
  const otherUser = chat.type === 'DIRECT'
    ? chat.participants?.find((p) => p.userId !== currentUserId)?.user
    : null;

  const chatName = chat.type === 'GROUP' ? chat.name : otherUser?.name || 'Chat';
  const chatImage = chat.type === 'GROUP' ? chat.image : otherUser?.profileImage;
  const isOnline = otherUser?.isOnline || false;

  const lastMessage = chat.lastMessage;
  const isMyLastMessage = lastMessage?.senderId === currentUserId;

  const unreadCount = chat.unreadCount || 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.container}
    >
      <Avatar
        source={chatImage}
        name={chatName}
        size="lg"
        online={isOnline}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {chatName}
          </Text>
          <Text style={styles.time}>
            {chat.lastMessageAt ? timeAgo(chat.lastMessageAt) : ''}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.messageRow}>
            {isMyLastMessage && (
              <Ionicons
                name={lastMessage?.isRead ? 'checkmark-done' : 'checkmark'}
                size={14}
                color={lastMessage?.isRead ? colors.info : colors.textLight}
                style={styles.checkIcon}
              />
            )}
            <Text
              style={[styles.message, unreadCount > 0 && styles.messageUnread]}
              numberOfLines={1}
            >
              {lastMessage?.content || 'Start a conversation'}
            </Text>
          </View>

          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 11,
    color: colors.textLight,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  checkIcon: {
    marginRight: 4,
  },
  message: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  messageUnread: {
    color: colors.text,
    fontWeight: '600',
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textWhite,
  },
});
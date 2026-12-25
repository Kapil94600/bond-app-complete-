// ============================================
// Notifications Screen
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../src/components/common/AppHeader';
import { Loader, EmptyState } from '../src/components/ui';
import notificationService from '../src/services/notification.service';
import useUIStore from '../src/store/uiStore';
import colors from '../src/utils/colors';
import { timeAgo } from '../src/utils/format';

const TYPE_CONFIG = {
  CHAT: { icon: 'chatbubble', color: colors.primary },
  CALL: { icon: 'call', color: colors.info },
  COIN: { icon: 'diamond', color: colors.warning },
  SYSTEM: { icon: 'information-circle', color: colors.secondary },
  PROMO: { icon: 'pricetag', color: colors.success },
  REWARD: { icon: 'trophy', color: colors.warning },
};

export default function NotificationsScreen() {
  const setNotificationCount = useUIStore((s) => s.setNotificationCount);
  const resetNotificationCount = useUIStore((s) => s.resetNotificationCount);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationService.getNotifications({
        page: 1,
        limit: 50,
      });
      setNotifications(res.data?.data || []);
    } catch (error) {
      console.error('Fetch notifications error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      resetNotificationCount();
      await fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteAll = () => {
    Alert.alert('Clear All', 'Delete all notifications?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await notificationService.deleteAll();
            setNotifications([]);
            resetNotificationCount();
          } catch (error) {
            console.error(error);
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.SYSTEM;

    return (
      <TouchableOpacity
        onPress={async () => {
          if (!item.isRead) {
            try {
              await notificationService.markAsRead(item.id);
              setNotifications((prev) =>
                prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
              );
              const remaining = notifications.filter(
                (n) => !n.isRead && n.id !== item.id
              ).length;
              setNotificationCount(remaining);
            } catch (e) {}
          }
        }}
        activeOpacity={0.7}
        style={[
          styles.notificationItem,
          !item.isRead && styles.notificationUnread,
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: config.color + '15' },
          ]}
        >
          <Ionicons name={config.icon} size={20} color={config.color} />
        </View>

        <View style={styles.notificationContent}>
          <View style={styles.notificationTopRow}>
            <Text style={styles.notificationTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notificationBody} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={styles.notificationTime}>
            {timeAgo(item.createdAt)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Notifications"
        showBack
        rightIcon="trash-outline"
        onRightPress={handleDeleteAll}
      />

      {notifications.some((n) => !n.isRead) && (
        <TouchableOpacity
          onPress={handleMarkAllRead}
          style={styles.markAllBtn}
        >
          <Ionicons name="checkmark-done" size={16} color={colors.primary} />
          <Text style={styles.markAllText}>Mark all as read</Text>
        </TouchableOpacity>
      )}

      {loading ? (
        <Loader text="Loading..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon="notifications-outline"
          title="No notifications"
          description="You're all caught up!"
        />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 10,
    backgroundColor: colors.primaryBg,
    borderRadius: 12,
    marginBottom: 12,
  },
  markAllText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  list: { paddingBottom: 40 },
  notificationItem: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  notificationUnread: { backgroundColor: colors.primaryBg + '50' },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: { flex: 1, gap: 2 },
  notificationTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  notificationBody: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  notificationTime: {
    fontSize: 11,
    color: colors.textLight,
    marginTop: 2,
  },
});
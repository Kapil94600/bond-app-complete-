// ============================================
// Blocked Users Screen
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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../src/components/common/AppHeader';
import { Avatar, EmptyState, ListSkeleton } from '../src/components/ui';
import api from '../src/services/api';
import colors from '../src/utils/colors';
import { timeAgo } from '../src/utils/format';

export default function BlockedScreen() {
  const router = useRouter();
  const [blocked, setBlocked] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBlocked = useCallback(async () => {
    try {
      const res = await api.get('/blocks');
      setBlocked(res.data?.data?.data || res.data?.data || []);
    } catch (error) {
      console.error('Fetch blocked error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlocked();
  }, [fetchBlocked]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBlocked();
    setRefreshing(false);
  };

  const handleUnblock = (item) => {
    Alert.alert(
      'Unblock User',
      `Unblock ${item.blocked?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unblock',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/blocks/${item.blockedId}`);
              setBlocked((prev) => prev.filter((b) => b.id !== item.id));
            } catch (e) {
              Alert.alert('Error', 'Failed to unblock');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const u = item.blocked;
    return (
      <View style={styles.item}>
        <Avatar source={u?.profileImage} name={u?.name} size="md" />
        <View style={styles.itemContent}>
          <Text style={styles.itemName}>{u?.name}</Text>
          <Text style={styles.itemMeta}>
            Blocked {timeAgo(item.createdAt)}
          </Text>
          {item.reason && (
            <Text style={styles.itemReason} numberOfLines={1}>
              Reason: {item.reason}
            </Text>
          )}
        </View>
        <TouchableOpacity
          onPress={() => handleUnblock(item)}
          style={styles.unblockBtn}
        >
          <Ionicons name="lock-open-outline" size={16} color={colors.primary} />
          <Text style={styles.unblockText}>Unblock</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Blocked Users" showBack />

      {loading ? (
        <ListSkeleton count={5} />
      ) : blocked.length === 0 ? (
        <EmptyState
          icon="ban-outline"
          title="No blocked users"
          description="Users you block will appear here"
        />
      ) : (
        <FlatList
          data={blocked}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  itemContent: { flex: 1, gap: 2 },
  itemName: { fontSize: 15, fontWeight: '700', color: colors.text },
  itemMeta: { fontSize: 11, color: colors.textLight },
  itemReason: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  unblockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.primaryBg,
  },
  unblockText: { fontSize: 11, fontWeight: '700', color: colors.primary },
});
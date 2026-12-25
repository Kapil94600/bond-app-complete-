// ============================================
// Calls Screen — Dark Purple Gradient Header
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, EmptyState, ListSkeleton } from '../../src/components/ui';
import callService from '../../src/services/call.service';
import useAuthStore from '../../src/store/authStore';
import colors from '../../src/utils/colors';
import { timeAgo, formatDuration } from '../../src/utils/format';

export default function CallsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCalls = useCallback(async () => {
    try {
      const res = await callService.getCallHistory({ page: 1, limit: 50 });
      setCalls(res.data?.data || []);
    } catch (error) {
      console.error('Fetch calls error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCalls();
  }, [fetchCalls]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCalls();
    setRefreshing(false);
  };

  const handleCallBack = (item) => {
    const isOutgoing = item.callerId === user?._id || item.callerId === user?.id;
    const targetUser = isOutgoing ? item.receiver : item.caller;
    router.push({
      pathname: item.type === 'VIDEO' ? '/call/video' : '/call/voice',
      params: {
        targetUserId: targetUser?.id,
        targetName: targetUser?.name,
        targetImage: targetUser?.profileImage,
        isCaller: 'true',
        type: item.type || 'VOICE',
      },
    });
  };

  const renderCall = ({ item }) => {
    const isMissed = item.status === 'MISSED';
    const isOutgoing = item.callerId === user?._id || item.callerId === user?.id;
    const iconName = isMissed ? 'call' : isOutgoing ? 'arrow-up' : 'arrow-down';
    const iconColor = isMissed
      ? colors.error
      : isOutgoing
      ? colors.success
      : colors.info;

    const targetUser = isOutgoing ? item.receiver : item.caller;

    return (
      <View style={styles.callItem}>
        <Avatar
          source={targetUser?.profileImage}
          name={targetUser?.name}
          size="md"
        />
        <View style={styles.callContent}>
          <Text style={styles.callName} numberOfLines={1}>
            {targetUser?.name || 'Unknown'}
          </Text>
          <View style={styles.callMeta}>
            <Ionicons name={iconName} size={12} color={iconColor} />
            <Text style={[styles.callStatus, { color: iconColor }]}>
              {item.status}
            </Text>
            {item.duration > 0 && (
              <>
                <Text style={styles.callDot}>•</Text>
                <Text style={styles.callDuration}>
                  {formatDuration(item.duration)}
                </Text>
              </>
            )}
          </View>
          <Text style={styles.callTime}>{timeAgo(item.createdAt)}</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleCallBack(item)}
          style={styles.callBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name={item.type === 'VIDEO' ? 'videocam' : 'call'}
            size={18}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Calls</Text>
            <TouchableOpacity
              onPress={() => router.push('/search')}
              style={styles.headerIconBtn}
              activeOpacity={0.7}
            >
              <Ionicons
                name="search-outline"
                size={22}
                color={colors.textWhite}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {loading ? (
        <ListSkeleton count={6} />
      ) : calls.length === 0 ? (
        <EmptyState
          icon="call-outline"
          title="No calls yet"
          description="Your call history will appear here"
        />
      ) : (
        <FlatList
          data={calls}
          keyExtractor={(item) => item.id}
          renderItem={renderCall}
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
  header: {
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textWhite,
    letterSpacing: -0.5,
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  list: { paddingTop: 12, paddingBottom: 100 },
  callItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  callContent: { flex: 1, gap: 2 },
  callName: { fontSize: 15, fontWeight: '700', color: colors.text },
  callMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  callStatus: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  callDot: { fontSize: 12, color: colors.textLight },
  callDuration: { fontSize: 12, color: colors.textSecondary },
  callTime: { fontSize: 11, color: colors.textLight, marginTop: 2 },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
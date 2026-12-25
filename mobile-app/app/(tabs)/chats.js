// ============================================
// Chats Screen — Bond (FULLY FIXED)
// ============================================

import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SearchBar, EmptyState, ListSkeleton } from '../../src/components/ui';
import ChatListItem from '../../src/components/chat/ChatListItem';
import useAuthStore from '../../src/store/authStore';
import useChatStore from '../../src/store/chatStore';
import chatService from '../../src/services/chat.service';
import colors from '../../src/utils/colors';

export default function ChatsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const myId = user?.id || user?._id;

  const chats = useChatStore((s) => s.chats) || [];
  const setChats = useChatStore((s) => s.setChats);
  const unreadCount = useChatStore((s) => s.unreadCount) || 0;
  const setUnreadCount = useChatStore((s) => s.setUnreadCount);
  const hasLoadedOnce = useChatStore((s) => s.hasLoadedOnce);

  const [loading, setLoading] = useState(!hasLoadedOnce);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const isMountedRef = useRef(true);
  const fetchingRef = useRef(false);
  const lastFetchRef = useRef(0);

  // ============================================
  // ✅ Fetch Chats — SAFE (no wipe on error)
  // ============================================
  const fetchChats = useCallback(
    async (force = false) => {
      // ✅ Prevent duplicate calls (throttle 500ms)
      const now = Date.now();
      if (!force && now - lastFetchRef.current < 500) {
        return;
      }
      if (fetchingRef.current) return;

      fetchingRef.current = true;
      lastFetchRef.current = now;

      try {
        const res = await chatService.getChats({ limit: 50 });
        if (!isMountedRef.current) return;

        // ✅ Robust response handling
        let chatsData =
          res?.data?.data?.data ||
          res?.data?.data ||
          res?.data ||
          [];

        if (!Array.isArray(chatsData)) {
          chatsData = [];
        }

        // ✅ ONLY update if we got valid data
        setChats(chatsData);
      } catch (error) {
        console.error('❌ Fetch chats error:', error);
        // ❌ DON'T setChats([]) — keep existing chats
        // ✅ Just log the error
      } finally {
        fetchingRef.current = false;
      }
    },
    [setChats]
  );

  // ============================================
  // Fetch Unread Count
  // ============================================
  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await chatService.getUnreadCount();
      if (!isMountedRef.current) return;
      setUnreadCount(res?.data?.data?.unread || res?.data?.unread || 0);
    } catch (error) {
      console.error('❌ Unread error:', error);
    }
  }, [setUnreadCount]);

  // ============================================
  // Initial load
  // ============================================
  useEffect(() => {
    isMountedRef.current = true;

    const init = async () => {
      if (!hasLoadedOnce) {
        await fetchChats(true);
      }
      if (isMountedRef.current) setLoading(false);
    };

    init();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchChats, hasLoadedOnce]);

  // ============================================
  // ✅ Refresh on focus — WORKS when back from chat
  // ============================================
  useFocusEffect(
    useCallback(() => {
      // ✅ Force refresh (skip throttle) when returning to screen
      fetchChats(true);
      fetchUnreadCount();
    }, [fetchChats, fetchUnreadCount])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchChats(true), fetchUnreadCount()]);
    setRefreshing(false);
  };

  // ============================================
  // Filtered chats
  // ============================================
  const filteredChats = useMemo(() => {
    const safeChats = Array.isArray(chats) ? chats : [];
    if (!search) return safeChats;

    return safeChats.filter((chat) => {
      if (!chat) return false;
      const name =
        chat.type === 'GROUP'
          ? chat.name
          : chat.participants?.find((p) => p.userId !== myId)?.user?.name;
      return name?.toLowerCase().includes(search.toLowerCase());
    });
  }, [chats, search, myId]);

  // ============================================
  // Render Item
  // ============================================
  const renderItem = ({ item }) => (
    <ChatListItem
      chat={item}
      currentUserId={myId}
      onPress={() => router.push(`/chat/${item.id}`)}
    />
  );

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
            <View>
              <Text style={styles.headerTitle}>Chats</Text>
              {unreadCount > 0 && (
                <Text style={styles.headerSubtitle}>
                  {unreadCount} unread message{unreadCount > 1 ? 's' : ''}
                </Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => router.push('/search')}
              style={styles.headerIconBtn}
              activeOpacity={0.7}
            >
              <Ionicons
                name="create-outline"
                size={22}
                color={colors.textWhite}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.searchWrapper}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search chats..."
        />
      </View>

      {loading ? (
        <ListSkeleton count={6} />
      ) : filteredChats.length === 0 ? (
        <EmptyState
          icon="chatbubbles-outline"
          title={search ? 'No results found' : 'No chats yet'}
          description={
            search
              ? 'Try a different search term'
              : 'Start a conversation with someone special'
          }
          actionLabel={!search ? 'Discover People' : undefined}
          onAction={!search ? () => router.push('/girl') : undefined}
        />
      ) : (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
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
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginTop: 2,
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
  searchWrapper: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  list: { paddingBottom: 100 },
});
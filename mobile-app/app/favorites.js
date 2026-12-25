// ============================================
// Favorites Screen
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

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await api.get('/favorites');
      setFavorites(res.data?.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchFavorites();
    setRefreshing(false);
  };

  const handleRemove = (id) => {
    Alert.alert('Remove Favorite', 'Remove from favorites?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/favorites/${id}`);
            setFavorites((prev) => prev.filter((f) => f.id !== id));
          } catch (e) {}
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const u = item.favorite;
    return (
      <View style={styles.item}>
        <Avatar
          source={u?.profileImage}
          name={u?.name}
          size="md"
          online={u?.isOnline}
        />
        <View style={styles.itemContent}>
          <Text style={styles.itemName}>{u?.name}</Text>
          <Text style={styles.itemMeta}>
            {item.notes || u?.phone || 'Favorite'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => handleRemove(item.id)}
          style={styles.removeBtn}
        >
          <Ionicons name="heart" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Favorites" showBack />

      {loading ? (
        <ListSkeleton count={5} />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No favorites"
          description="Add people to your favorites to see them here"
        />
      ) : (
        <FlatList
          data={favorites}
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
  },
  itemContent: { flex: 1, gap: 2 },
  itemName: { fontSize: 15, fontWeight: '700', color: colors.text },
  itemMeta: { fontSize: 12, color: colors.textSecondary },
  removeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
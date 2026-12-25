// ============================================
// Search Screen — Uses backend search
// ============================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../src/components/common/AppHeader';
import {
  SearchBar,
  Avatar,
  EmptyState,
  ListSkeleton,
} from '../src/components/ui';
import userService from '../src/services/user.service';
import colors from '../src/utils/colors';
import { useDebounce } from '../src/hooks/useDebounce';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 400);

  const search = useCallback(async () => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const res = await userService.searchUsers(debouncedQuery, { limit: 20 });
      setResults(res.data?.data || res.data || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    search();
  }, [search]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/profile/${item.id}`)}
      style={styles.item}
      activeOpacity={0.7}
    >
      <Avatar
        source={item.profileImage}
        name={item.name}
        size="md"
        online={item.isOnline}
      />
      <View style={styles.itemContent}>
        <View style={styles.itemNameRow}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.isVerified && (
            <Ionicons
              name="checkmark-circle"
              size={14}
              color={colors.info}
            />
          )}
        </View>
        <Text style={styles.itemMeta} numberOfLines={1}>
          {item.bio || item.city || 'Vibe user'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Search" showBack />

      <View style={styles.searchWrapper}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name..."
          autoFocus
        />
      </View>

      {loading ? (
        <ListSkeleton count={5} />
      ) : results.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title={query ? 'No results found' : 'Start typing to search'}
          description={
            query
              ? 'Try a different name'
              : 'Search for people by their name'
          }
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchWrapper: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  itemContent: { flex: 1, gap: 2 },
  itemNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemName: { fontSize: 15, fontWeight: '700', color: colors.text },
  itemMeta: { fontSize: 12, color: colors.textSecondary },
});
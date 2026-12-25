// ============================================
// Girls List Screen — Discover
// Only Image Layout Changed (Full-bleed)
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import AppHeader from '../../src/components/common/AppHeader';
import { SearchBar, EmptyState, ListSkeleton } from '../../src/components/ui';
import girlService from '../../src/services/girl.service';
import colors from '../../src/utils/colors';

export default function GirlsListScreen() {
  const router = useRouter();

  const [girls, setGirls] = useState([]);
  const [filteredGirls, setFilteredGirls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // ═══ Fetch ═══
  const fetchGirls = useCallback(async () => {
    try {
      const res = await girlService.getAvailableGirls({ limit: 50 });
      const data = res.data?.data || res.data || [];
      setGirls(data);
      setFilteredGirls(data);
    } catch (error) {
      console.error('Fetch girls error:', error);
      setGirls([]);
      setFilteredGirls([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGirls();
  }, [fetchGirls]);

  // ═══ Filter + Search ═══
  useEffect(() => {
    let result = [...girls];

    if (filter === 'available') {
      result = result.filter((g) => g.isAvailable);
    } else if (filter === 'online') {
      result = result.filter((g) => g.isOnline);
    }

    if (search.trim()) {
      result = result.filter((g) =>
        g.user?.name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredGirls(result);
  }, [search, filter, girls]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchGirls();
    setRefreshing(false);
  };

  // ═══ Render ═══
  const renderItem = ({ item }) => (
    <GirlCardWithImage
      girl={item}
      onPress={() => router.push(`/girl/${item.id}`)}
      onCallPress={() =>
        router.push({
          pathname: '/call/voice',
          params: {
            targetUserId: item.userId,
            targetName: item.user?.name,
            targetImage: item.user?.profileImage,
            isCaller: 'true',
            type: 'VOICE',
          },
        })
      }
    />
  );

  const filters = [
    { id: 'all', label: 'All', icon: 'people' },
    { id: 'online', label: 'Online', icon: 'radio-button-on' },
    { id: 'available', label: 'Available', icon: 'checkmark-circle' },
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="Discover" showBack />

      <View style={styles.searchWrapper}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search girls..."
        />
      </View>

      <View style={styles.filtersWrapper}>
        <FlatList
          horizontal
          data={filters}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
          renderItem={({ item }) => {
            const isActive = filter === item.id;
            return (
              <TouchableOpacity
                onPress={() => setFilter(item.id)}
                style={[
                  styles.filterChip,
                  isActive && styles.filterChipActive,
                ]}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={item.icon}
                  size={14}
                  color={isActive ? colors.textWhite : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {loading ? (
        <ListSkeleton count={4} />
      ) : filteredGirls.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title={search ? 'No results found' : 'No girls available'}
          description={
            search
              ? 'Try a different search term'
              : 'Check back later for new profiles'
          }
        />
      ) : (
        <FlatList
          data={filteredGirls}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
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

// ═══════════════════════════════════════════
// GIRL CARD — SAME AS BEFORE, Only Image Full-Bleed
// ═══════════════════════════════════════════
function GirlCardWithImage({ girl, onPress, onCallPress }) {
  const user = girl.user || {};
  const imageUri = user.profileImage || null;
  const initials = (user.name || '?')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={styles.card}
    >
      {/* ═══ IMAGE — Full bleed (New) ═══ */}
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.imageFull}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>{initials}</Text>
          </View>
        )}

        {/* LIVE badge top-left */}
        {girl.isOnline && (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}

        {/* Verified badge top-right */}
        {girl.isVerified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
          </View>
        )}

        {/* Rating pill bottom-left */}
        <View style={styles.ratingPill}>
          <Ionicons name="star" size={10} color={colors.gold} />
          <Text style={styles.ratingPillText}>
            {girl.rating?.toFixed(1) || '0.0'}
          </Text>
        </View>
      </View>

      {/* ═══ INFO — Same as before ═══ */}
      <View style={styles.cardInfo}>
        <Text style={styles.cardName} numberOfLines={1}>
          {user.name || 'Girl'}
        </Text>

        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: girl.isAvailable
                  ? colors.success
                  : colors.textLight,
              },
            ]}
          />
          <Text style={styles.statusText}>
            {girl.isAvailable ? 'Available' : 'Busy'}
          </Text>
        </View>

        {/* ═══ Call Button — Same as before ═══ */}
        <TouchableOpacity
          onPress={onCallPress}
          style={styles.callBtn}
          activeOpacity={0.85}
          disabled={!girl.isAvailable}
        >
          <LinearGradient
            colors={colors.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.callBtnGradient,
              !girl.isAvailable && styles.callBtnDisabled,
            ]}
          >
            <Ionicons name="call" size={14} color="#FFFFFF" />
            <Text style={styles.callBtnText}>
              {girl.hourlyRate ? `₹${girl.hourlyRate}/hr` : 'Call'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

// ═══════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // ═══ SEARCH ═══
  searchWrapper: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },

  // ═══ FILTERS ═══
  filtersWrapper: { paddingBottom: 12 },
  filtersList: { paddingHorizontal: 20, gap: 8 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: { color: colors.textWhite },

  // ═══ GRID ═══
  grid: { paddingHorizontal: 16, paddingBottom: 100 },
  row: { justifyContent: 'space-between', gap: 12, marginBottom: 12 },

  // ═══ CARD ═══
  card: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#5e167a26',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },

  // ─── Image — Full bleed ───
  imageContainer: {
    width: '100%',
    height: 150,
    backgroundColor: '#FFFFFF',
    position: 'relative',
    overflow: 'hidden',
    borderBottomColor: '#5e167a26',
    borderBottomWidth: 3,
  },
  imageFull: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: '900',
  },

  // ─── Badges ───
  liveBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.success,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  liveText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  verifiedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  ratingPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratingPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // ─── Info — SAME AS BEFORE ───
  cardInfo: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 6,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  // ─── Call Button — SAME AS BEFORE ───
  callBtn: {
    marginTop: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  callBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  callBtnDisabled: {
    opacity: 0.5,
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
});
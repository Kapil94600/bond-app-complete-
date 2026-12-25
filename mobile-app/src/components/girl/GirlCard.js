// ============================================
// Girl Card Component
// ============================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import colors from '../../utils/colors';

export default function GirlCard({ girl, onPress, onCallPress }) {
  const user = girl.user || {};

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={styles.container}
    >
      {/* Cover/Image area */}
      <View style={styles.imageArea}>
        <LinearGradient
          colors={colors.gradientMixed}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.avatarWrapper}>
          <Avatar
            source={user.profileImage}
            name={user.name}
            size="xl"
            online={girl.isOnline}
            showRing
          />
        </View>

        {/* Status badges */}
        <View style={styles.topBadges}>
          {girl.isVerified && (
            <Badge label="✓ Verified" variant="success" size="sm" />
          )}
        </View>

        {/* Online status */}
        {girl.isOnline && (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Online</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {user.name || 'Girl'}
        </Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color={colors.warning} />
          <Text style={styles.ratingText}>
            {girl.rating?.toFixed(1) || '0.0'}
          </Text>
          <Text style={styles.reviewText}>
            ({girl.totalReviews || 0})
          </Text>
        </View>

        {/* Categories */}
        {girl.categories?.length > 0 && (
          <View style={styles.categories}>
            {girl.categories.slice(0, 2).map((cat, i) => (
              <View key={i} style={styles.categoryTag}>
                <Text style={styles.categoryText}>{cat}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Availability */}
        <View style={styles.statusRow}>
          <Badge
            label={girl.isAvailable ? 'Available' : 'Busy'}
            variant={girl.isAvailable ? 'success' : 'warning'}
            size="sm"
            dot
          />
        </View>

        {/* Call button */}
        <TouchableOpacity
          onPress={onCallPress}
          style={styles.callBtn}
          activeOpacity={0.8}
          disabled={!girl.isAvailable}
        >
          <LinearGradient
            colors={colors.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.callBtnGradient}
          >
            <Ionicons name="call" size={16} color={colors.textWhite} />
            <Text style={styles.callBtnText}>
              {girl.hourlyRate ? `₹${girl.hourlyRate}/hr` : 'Call'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  imageArea: {
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarWrapper: {
    marginTop: 20,
  },
  topBadges: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  liveBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textWhite,
  },
  info: {
    padding: 12,
    gap: 6,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  reviewText: {
    fontSize: 11,
    color: colors.textLight,
  },
  categories: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  categoryTag: {
    backgroundColor: colors.primaryBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
  },
  statusRow: {
    alignItems: 'center',
    marginTop: 2,
  },
  callBtn: {
    marginTop: 6,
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
  callBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textWhite,
  },
});
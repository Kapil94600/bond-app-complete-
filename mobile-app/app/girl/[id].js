// ============================================
// Girl Detail Screen
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Badge, Button, Loader, Card, Divider } from '../../src/components/ui';
import girlService from '../../src/services/girl.service';
import chatService from '../../src/services/chat.service';
import colors from '../../src/utils/colors';
import { formatCurrency, formatNumber } from '../../src/utils/format';

const { width } = Dimensions.get('window');

export default function GirlDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [girl, setGirl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  // ============================================
  // Fetch Girl Details
  // ============================================
  const fetchGirl = useCallback(async () => {
    try {
      const res = await girlService.getGirlById(id);
      setGirl(res.data);
    } catch (error) {
      console.error('Fetch girl error:', error);
      Alert.alert('Error', 'Could not load profile');
      router.back();
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchGirl();
  }, [fetchGirl]);

  // ============================================
  // Start Chat
  // ============================================
  const handleStartChat = async () => {
    if (starting) return;
    setStarting(true);
    try {
      const res = await chatService.createDirectChat(girl.userId);
      router.push(`/chat/${res.data.id}`);
    } catch (error) {
      Alert.alert('Error', 'Could not start chat');
    } finally {
      setStarting(false);
    }
  };

  // ============================================
  // Start Voice Call
  // ============================================
  const handleVoiceCall = () => {
    router.push({
      pathname: '/call/voice',
      params: {
        targetUserId: girl.userId,
        targetName: girl.user?.name,
        targetImage: girl.user?.profileImage,
        isCaller: 'true',
        type: 'VOICE',
      },
    });
  };

  // ============================================
  // Start Video Call
  // ============================================
  const handleVideoCall = () => {
    router.push({
      pathname: '/call/video',
      params: {
        targetUserId: girl.userId,
        targetName: girl.user?.name,
        targetImage: girl.user?.profileImage,
        isCaller: 'true',
        type: 'VIDEO',
      },
    });
  };

  // ============================================
  // Send Gift
  // ============================================
  const handleSendGift = () => {
    router.push({
      pathname: '/gifts',
      params: { receiverId: girl.userId },
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Loader text="Loading profile..." />
      </SafeAreaView>
    );
  }

  if (!girl) {
    return null;
  }

  const user = girl.user || {};

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ============================================
            Cover / Header
            ============================================ */}
        <LinearGradient
          colors={colors.gradientMixed}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cover}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textWhite} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.moreBtn}>
            <Ionicons name="ellipsis-vertical" size={24} color={colors.textWhite} />
          </TouchableOpacity>

          <View style={styles.avatarWrapper}>
            <Avatar
              source={user.profileImage}
              name={user.name}
              size="2xl"
              online={girl.isOnline}
              showRing
            />
          </View>
        </LinearGradient>

        {/* ============================================
            Name & Badges
            ============================================ */}
        <View style={styles.nameSection}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{user.name}</Text>
            {girl.isVerified && (
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.info}
              />
            )}
          </View>

          <View style={styles.badgesRow}>
            <Badge
              label={girl.isOnline ? 'Online' : 'Offline'}
              variant={girl.isOnline ? 'success' : 'neutral'}
              size="sm"
              dot
            />
            <Badge
              label={girl.isAvailable ? 'Available' : 'Busy'}
              variant={girl.isAvailable ? 'primary' : 'warning'}
              size="sm"
            />
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={colors.warning} />
            <Text style={styles.ratingValue}>
              {girl.rating?.toFixed(1) || '0.0'}
            </Text>
            <Text style={styles.ratingCount}>
              ({girl.totalReviews || 0} reviews)
            </Text>
          </View>
        </View>

        {/* ============================================
            Stats
            ============================================ */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {formatNumber(girl.totalCalls || 0)}
            </Text>
            <Text style={styles.statLabel}>Calls</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {formatNumber(girl.totalMessages || 0)}
            </Text>
            <Text style={styles.statLabel}>Messages</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {girl.hourlyRate ? formatCurrency(girl.hourlyRate) : '—'}
            </Text>
            <Text style={styles.statLabel}>Per Hour</Text>
          </View>
        </View>

        {/* ============================================
            About
            ============================================ */}
        {girl.about && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.aboutText}>{girl.about}</Text>
          </View>
        )}

        {/* ============================================
            Categories & Languages
            ============================================ */}
        {girl.categories?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <View style={styles.tagRow}>
              {girl.categories.map((cat, i) => (
                <View key={i} style={styles.tag}>
                  <Text style={styles.tagText}>{cat}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {girl.languages?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Languages</Text>
            <View style={styles.tagRow}>
              {girl.languages.map((lang, i) => (
                <View key={i} style={[styles.tag, styles.tagSecondary]}>
                  <Text style={[styles.tagText, styles.tagTextSecondary]}>
                    {lang}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ============================================
            Specialties
            ============================================ */}
        {girl.specialties?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Specialties</Text>
            <View style={styles.tagRow}>
              {girl.specialties.map((sp, i) => (
                <View key={i} style={[styles.tag, styles.tagPurple]}>
                  <Text style={[styles.tagText, styles.tagTextPurple]}>
                    {sp}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* ============================================
          Bottom Action Bar (Sticky)
          ============================================ */}
      <SafeAreaView edges={['bottom']} style={styles.actionBar}>
        <View style={styles.actionRow}>
          {/* Chat */}
          <TouchableOpacity
            onPress={handleStartChat}
            style={styles.iconAction}
            activeOpacity={0.8}
            disabled={starting}
          >
            <View style={styles.iconCircle}>
              <Ionicons
                name="chatbubble"
                size={22}
                color={colors.textWhite}
              />
            </View>
            <Text style={styles.iconActionLabel}>Chat</Text>
          </TouchableOpacity>

          {/* Gift */}
          <TouchableOpacity
            onPress={handleSendGift}
            style={styles.iconAction}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.warning }]}>
              <Ionicons name="gift" size={22} color={colors.textWhite} />
            </View>
            <Text style={styles.iconActionLabel}>Gift</Text>
          </TouchableOpacity>

          {/* Video Call */}
          <TouchableOpacity
            onPress={handleVideoCall}
            style={styles.iconAction}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.secondary }]}>
              <Ionicons name="videocam" size={22} color={colors.textWhite} />
            </View>
            <Text style={styles.iconActionLabel}>Video</Text>
          </TouchableOpacity>

          {/* Voice Call (Primary) */}
          <TouchableOpacity
            onPress={handleVoiceCall}
            style={styles.primaryAction}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryActionGradient}
            >
              <Ionicons name="call" size={20} color={colors.textWhite} />
              <Text style={styles.primaryActionText}>Call</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cover: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 30,
  },
  backBtn: {
    position: 'absolute',
    top: 12,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtn: {
    position: 'absolute',
    top: 12,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapper: {
    marginBottom: -50,
  },
  nameSection: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    gap: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  ratingCount: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 24,
    marginHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.primaryBg,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  tagSecondary: {
    backgroundColor: colors.backgroundSecondary,
  },
  tagTextSecondary: {
    color: colors.textSecondary,
  },
  tagPurple: {
    backgroundColor: colors.secondaryBg,
  },
  tagTextPurple: {
    color: colors.secondary,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconAction: {
    alignItems: 'center',
    gap: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  primaryAction: {
    flex: 1,
    marginLeft: 8,
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 16,
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textWhite,
  },
});
// ============================================
// Home Screen — Premium Redesign (Role-Based) — FIXED
// ============================================

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Switch,
  Dimensions,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Loader, Card } from '../../src/components/ui';
import BannerCarousel from '../../src/components/common/BannerCarousel';
import UserMenuOverlay from '../../src/components/UserMenuOverlay';
import useAuthStore from '../../src/store/authStore';
import useChatStore from '../../src/store/chatStore';
import useUIStore from '../../src/store/uiStore';
import girlService from '../../src/services/girl.service';
import bannerService from '../../src/services/banner.service';
import walletService from '../../src/services/wallet.service';
import colors from '../../src/utils/colors';
import { formatNumber, formatCurrency } from '../../src/utils/format';
import { getImageUrl } from '../../src/utils/image';

const { width: SCREEN_W } = Dimensions.get('window');
const PROFILE_CARD_WIDTH = 160;

// ============================================
// Root (role switch)
// ============================================
export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  if (user?.role === 'GIRL') {
    return <GirlDashboard user={user} router={router} />;
  }
  return <UserHome user={user} router={router} />;
}

// ═══════════════════════════════════════════
// USER HOME — Premium
// ═══════════════════════════════════════════
function UserHome({ user, router }) {
  const unreadCount = useChatStore((s) => s.unreadCount);
  const notificationCount = useUIStore((s) => s.notificationCount);

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState([]);
  const [banners, setBanners] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const fetchData = useCallback(async () => {
    try {
      console.log('📥 Fetching home data...');

      const [bannersRes, profilesRes] = await Promise.allSettled([
        bannerService.getActiveBanners(),
        girlService.getTopGirls(10),
      ]);

      // ✅ Robust banners handling
      if (bannersRes.status === 'fulfilled') {
        const data =
          bannersRes.value?.data?.data ||
          bannersRes.value?.data ||
          [];
        console.log('🖼️ Banners:', data.length);
        setBanners(Array.isArray(data) ? data : []);
      } else {
        console.error('❌ Banners error:', bannersRes.reason);
      }

      // ✅ Robust profiles handling
      if (profilesRes.status === 'fulfilled') {
        const data =
          profilesRes.value?.data?.data ||
          profilesRes.value?.data ||
          [];
        console.log('👧 Girls:', data.length);
        console.log('👧 First girl:', JSON.stringify(data[0], null, 2));
        setProfiles(Array.isArray(data) ? data : []);
      } else {
        console.error('❌ Girls error:', profilesRes.reason);
      }
    } catch (error) {
      console.error('❌ Home fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const quickActions = [
    {
      id: 'chats',
      icon: 'chatbubbles',
      label: 'Chats',
      colors: ['#4C1D95', '#7C3AED'],
      route: '/(tabs)/chats',
      badge: unreadCount,
    },
    {
      id: 'calls',
      icon: 'call',
      label: 'Calls',
      colors: ['#3B82F6', '#2563EB'],
      route: '/(tabs)/calls',
    },
    {
      id: 'wallet',
      icon: 'wallet',
      label: 'Wallet',
      colors: ['#10B981', '#059669'],
      route: '/(tabs)/wallet',
    },
    {
      id: 'gifts',
      icon: 'gift',
      label: 'Gifts',
      colors: ['#F59E0B', '#D97706'],
      route: '/gifts',
    },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" backgroundColor="#1E1B4B" />
        <Loader text="Loading..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#1E1B4B" />

      {/* Header */}
      <LinearGradient
        colors={colors.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerBlob1} />
        <View style={styles.headerBlob2} />

        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <TouchableOpacity
                onPress={() => setMenuVisible(true)}
                style={styles.menuIconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="menu" size={22} color="#fff" />
              </TouchableOpacity>

              <View style={styles.headerTextWrapper}>
                <Text style={styles.greeting} numberOfLines={1}>
                  Good {getTimeOfDay()} 👋
                </Text>
                <Text style={styles.userName} numberOfLines={1}>
                  {user?.name || 'User'}
                </Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              <TouchableOpacity
                onPress={() => router.push('/search')}
                style={styles.headerIconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="search-outline" size={20} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/notifications')}
                style={styles.headerIconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="notifications-outline" size={20} color="#fff" />
                {notificationCount > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Banners */}
        {banners.length > 0 && (
          <View style={styles.bannerWrapper}>
            <BannerCarousel banners={banners} />
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Explore</Text>
          </View>
          <View style={styles.quickActionsRow}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                onPress={() => router.push(action.route)}
                style={styles.quickAction}
                activeOpacity={0.85}
              >
                <View style={styles.quickActionIconWrapper}>
                  <LinearGradient
                    colors={action.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.quickActionIcon}
                  >
                    <Ionicons
                      name={action.icon}
                      size={26}
                      color={colors.textWhite}
                    />
                  </LinearGradient>
                  {action.badge > 0 && (
                    <View style={styles.actionBadge}>
                      <Text style={styles.actionBadgeText}>
                        {action.badge > 9 ? '9+' : action.badge}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Featured Profiles */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleWrapper}>
              <Text style={styles.sectionTitle}>Featured</Text>
              <Text style={styles.sectionSubtitle}>
                Handpicked profiles for you
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/girl')}
              style={styles.seeAllBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAll}>See All</Text>
              <Ionicons
                name="arrow-forward"
                size={12}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          {profiles.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrapper}>
                <Ionicons
                  name="sparkles-outline"
                  size={28}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.emptyTitle}>No profiles yet</Text>
              <Text style={styles.emptySubtitle}>
                Girls will appear here once approved
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.profilesScroll}
              decelerationRate="fast"
              snapToInterval={PROFILE_CARD_WIDTH + 12}
            >
              {profiles.slice(0, 10).map((profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  onPress={() => router.push(`/girl/${profile.id}`)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>

      <UserMenuOverlay
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
      />
    </View>
  );
}

// ═══════════════════════════════════════════
// PROFILE CARD — Premium (with fixed image URL)
// ═══════════════════════════════════════════
function ProfileCard({ profile, onPress }) {
  const user = profile.user || {};
  const rawImage = user.profileImage || null;

  // ✅ FIXED: Use getImageUrl to get absolute URL
  const imageUri = getImageUrl(rawImage);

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
      style={styles.profileCard}
    >
      {/* Image Section */}
      <View style={styles.profileImageContainer}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.profileImageFull}
            resizeMode="cover"
            onError={(e) => {
              console.log('❌ Profile image failed:', imageUri);
            }}
          />
        ) : (
          <View style={styles.imagePlaceholderFull}>
            <Text style={styles.imagePlaceholderTextFull}>{initials}</Text>
          </View>
        )}

        {/* LIVE badge */}
        {profile.isOnline && (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}

        {/* Verified */}
        {profile.isVerified && (
          <View style={styles.verifiedBadge}>
            <Ionicons
              name="checkmark-circle"
              size={14}
              color={colors.textWhite}
            />
          </View>
        )}

        {/* Rating */}
        <View style={styles.ratingPillOverlay}>
          <Ionicons name="star" size={10} color={colors.gold} />
          <Text style={styles.ratingPillTextOverlay}>
            {profile.rating?.toFixed(1) || '0.0'}
          </Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.profileInfoNew}>
        <Text style={styles.profileNameNew} numberOfLines={1}>
          {user.name || 'Profile'}
        </Text>

        <View style={styles.statusRowNew}>
          <View
            style={[
              styles.statusDotNew,
              {
                backgroundColor: profile.isAvailable
                  ? colors.success
                  : colors.textLight,
              },
            ]}
          />
          <Text style={styles.statusTextNew}>
            {profile.isAvailable ? 'Available' : 'Busy'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ═══════════════════════════════════════════
// GIRL DASHBOARD
// ═══════════════════════════════════════════
function GirlDashboard({ user, router }) {
  const notificationCount = useUIStore((s) => s.notificationCount);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState({ coins: 0, balance: 0 });
  const [stats, setStats] = useState({});
  const [isAvailable, setIsAvailable] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const fetchData = useCallback(async () => {
    try {
      const [profileRes, walletRes] = await Promise.allSettled([
        girlService.getMyProfile(),
        walletService.getWallet(),
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        const p = profileRes.value.data?.data || profileRes.value.data;
        setProfile(p);
        setIsAvailable(p.isAvailable || false);
        setStats({
          calls: p.totalCalls || 0,
          messages: p.totalMessages || 0,
          rating: p.rating || 0,
          reviews: p.totalReviews || 0,
        });
      }

      if (walletRes.status === 'fulfilled' && walletRes.value?.data) {
        const w = walletRes.value.data?.data || walletRes.value.data;
        setWallet(w);
      }
    } catch (error) {
      console.error('Girl dashboard error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const toggleAvailability = async (value) => {
    setUpdating(true);
    setIsAvailable(value);
    try {
      await girlService.updateAvailability(value);
    } catch (error) {
      setIsAvailable(!value);
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" backgroundColor="#1E1B4B" />
        <Loader text="Loading dashboard..." />
      </View>
    );
  }

  const earnings = {
    total: profile?.earningsTotal || 0,
    today: profile?.earningsToday || 0,
    week: profile?.earningsThisWeek || 0,
    month: profile?.earningsThisMonth || 0,
  };

  // ✅ FIXED: Use getImageUrl
  const imageUri = getImageUrl(user?.profileImage);
  const initials = (user?.name || '?')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#1E1B4B" />

      <LinearGradient
        colors={colors.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerBlob1} />
        <View style={styles.headerBlob2} />

        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <TouchableOpacity
                onPress={() => setMenuVisible(true)}
                style={styles.menuIconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="menu" size={22} color="#fff" />
              </TouchableOpacity>

              <View style={styles.headerTextWrapper}>
                <View style={styles.nameRowHeader}>
                  <Text style={styles.greeting} numberOfLines={1}>
                    Girl Dashboard
                  </Text>
                  <Ionicons
                    name="checkmark-circle"
                    size={12}
                    color="#fff"
                  />
                </View>
                <Text style={styles.userName} numberOfLines={1}>
                  {user?.name || 'Girl'}
                </Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              <TouchableOpacity
                onPress={() => router.push('/notifications')}
                style={styles.headerIconBtn}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={colors.textWhite}
                />
                {notificationCount > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Profile Header Card */}
        <View style={styles.section}>
          <Card style={styles.profileHeaderCard}>
            <View style={styles.profileHeaderRow}>
              <View style={styles.profileImageWrapperLarge}>
                {imageUri ? (
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.profileImageLarge}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.profileImagePlaceholderLarge}>
                    <Text style={styles.profileImagePlaceholderText}>
                      {initials}
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.availabilityDot,
                    {
                      backgroundColor: isAvailable
                        ? colors.success
                        : colors.textLight,
                    },
                  ]}
                />
              </View>

              <View style={styles.profileHeaderInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.profileNameLarge} numberOfLines={1}>
                    {user?.name || 'Girl'}
                  </Text>
                  {profile?.isVerified && (
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={colors.info}
                    />
                  )}
                </View>

                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={12} color={colors.gold} />
                  <Text style={styles.ratingText}>
                    {profile?.rating?.toFixed(1) || '0.0'}
                  </Text>
                  <Text style={styles.ratingCount}>
                    ({profile?.totalReviews || 0} reviews)
                  </Text>
                </View>

                <Badge
                  label={isAvailable ? 'Available' : 'Not Available'}
                  variant={isAvailable ? 'success' : 'neutral'}
                  size="sm"
                  dot
                />
              </View>
            </View>
          </Card>
        </View>

        {/* Availability Toggle */}
        <View style={styles.section}>
          <Card style={styles.availabilityCard}>
            <View style={styles.availabilityRow}>
              <View style={styles.availabilityLeft}>
                <View
                  style={[
                    styles.availabilityIconBox,
                    {
                      backgroundColor: isAvailable
                        ? colors.successBg
                        : colors.backgroundSecondary,
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      isAvailable ? 'radio-button-on' : 'radio-button-off'
                    }
                    size={20}
                    color={isAvailable ? colors.success : colors.textLight}
                  />
                </View>
                <View style={styles.availabilityTextWrapper}>
                  <Text style={styles.availabilityTitle}>
                    {isAvailable ? 'You are available' : 'You are offline'}
                  </Text>
                  <Text style={styles.availabilitySubtitle}>
                    {isAvailable
                      ? 'Users can see and contact you'
                      : 'Turn on to receive requests'}
                  </Text>
                </View>
              </View>

              <Switch
                value={isAvailable}
                onValueChange={toggleAvailability}
                disabled={updating}
                trackColor={{
                  false: colors.border,
                  true: colors.success,
                }}
                thumbColor={colors.white}
              />
            </View>
          </Card>
        </View>

        {/* Earnings */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Earnings</Text>
          </View>

          <LinearGradient
            colors={colors.gradientMixed}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.earningsCard}
          >
            <View style={styles.earningsTop}>
              <View>
                <Text style={styles.earningsLabel}>Total Earnings</Text>
                <Text style={styles.earningsAmount}>
                  {formatCurrency(earnings.total)}
                </Text>
              </View>
              <View style={styles.coinBadge}>
                <Ionicons name="diamond" size={14} color={colors.gold} />
                <Text style={styles.coinBadgeText}>
                  {formatNumber(wallet.coins || 0)}
                </Text>
              </View>
            </View>

            <View style={styles.earningsStats}>
              <View style={styles.earningsStatItem}>
                <Text style={styles.earningsStatValue}>
                  {formatCurrency(earnings.today)}
                </Text>
                <Text style={styles.earningsStatLabel}>Today</Text>
              </View>
              <View style={styles.earningsDivider} />
              <View style={styles.earningsStatItem}>
                <Text style={styles.earningsStatValue}>
                  {formatCurrency(earnings.week)}
                </Text>
                <Text style={styles.earningsStatLabel}>This Week</Text>
              </View>
              <View style={styles.earningsDivider} />
              <View style={styles.earningsStatItem}>
                <Text style={styles.earningsStatValue}>
                  {formatCurrency(earnings.month)}
                </Text>
                <Text style={styles.earningsStatLabel}>This Month</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Performance */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Your Performance</Text>
          </View>

          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <View
                style={[styles.statIcon, { backgroundColor: colors.infoBg }]}
              >
                <Ionicons name="call" size={20} color={colors.info} />
              </View>
              <Text style={styles.statValue}>
                {formatNumber(stats.calls || 0)}
              </Text>
              <Text style={styles.statLabel}>Total Calls</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[styles.statIcon, { backgroundColor: colors.primaryBg }]}
              >
                <Ionicons
                  name="chatbubbles"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.statValue}>
                {formatNumber(stats.messages || 0)}
              </Text>
              <Text style={styles.statLabel}>Messages</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[styles.statIcon, { backgroundColor: colors.warningBg }]}
              >
                <Ionicons name="star" size={20} color={colors.warning} />
              </View>
              <Text style={styles.statValue}>
                {stats.rating?.toFixed(1) || '0.0'}
              </Text>
              <Text style={styles.statLabel}>Rating</Text>
            </Card>

            <Card style={styles.statCard}>
              <View
                style={[styles.statIcon, { backgroundColor: colors.successBg }]}
              >
                <Ionicons name="people" size={20} color={colors.success} />
              </View>
              <Text style={styles.statValue}>
                {formatNumber(stats.reviews || 0)}
              </Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </Card>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>

          <View style={styles.actionsList}>
            <ActionRow
              icon="cash"
              iconBg={colors.successBg}
              iconColor={colors.success}
              title="Withdraw Earnings"
              subtitle="Transfer to bank/UPI"
              onPress={() => router.push('/(tabs)/wallet')}
            />
            <ActionRow
              icon="create"
              iconBg={colors.infoBg}
              iconColor={colors.info}
              title="Edit Profile"
              subtitle="Update about, categories, rates"
              onPress={() => router.push('/profile/edit')}
            />
            <ActionRow
              icon="chatbubbles"
              iconBg={colors.primaryBg}
              iconColor={colors.primary}
              title="My Chats"
              subtitle="Continue conversations"
              onPress={() => router.push('/(tabs)/chats')}
            />
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>

      <UserMenuOverlay
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
      />
    </View>
  );
}

// ============================================
// Action Row
// ============================================
function ActionRow({ icon, iconBg, iconColor, title, subtitle, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.actionListItem}
      activeOpacity={0.7}
    >
      <View style={[styles.actionListIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.actionListContent}>
        <Text style={styles.actionListTitle}>{title}</Text>
        <Text style={styles.actionListSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
    </TouchableOpacity>
  );
}

// ============================================
// Get time of day
// ============================================
function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

// ═══════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  header: {
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  headerBlob1: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerBlob2: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  headerTextWrapper: { flex: 1 },
  nameRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  greeting: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  userName: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -0.3,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  notifBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: '#4C1D95',
  },
  notifBadgeText: { fontSize: 9, fontWeight: '900', color: colors.text },

  scrollContent: { paddingTop: 16 },
  bannerWrapper: { marginBottom: 8 },
  section: { marginTop: 16, paddingHorizontal: 16 },
  sectionHeaderRow: { marginBottom: 12 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  sectionTitleWrapper: { flex: 1 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.primaryBg,
    borderRadius: 999,
  },
  seeAll: { fontSize: 12, color: colors.primary, fontWeight: '700' },

  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIconWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  quickActionIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  actionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: colors.white,
  },
  actionBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textWhite,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 0.1,
  },

  profilesScroll: { gap: 12, paddingRight: 16 },
  profileCard: {
    width: PROFILE_CARD_WIDTH,
    backgroundColor: colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  profileImageContainer: {
    width: '100%',
    height: 120,
    backgroundColor: colors.backgroundSecondary,
    position: 'relative',
    overflow: 'hidden',
  },
  profileImageFull: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholderFull: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderTextFull: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: '900',
  },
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
  },
  ratingPillOverlay: {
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
  ratingPillTextOverlay: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileInfoNew: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 4,
  },
  profileNameNew: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  statusRowNew: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  statusDotNew: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusTextNew: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  profileHeaderCard: { padding: 16 },
  profileHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  profileImageWrapperLarge: { position: 'relative' },
  profileImageLarge: { width: 72, height: 72, borderRadius: 20 },
  profileImagePlaceholderLarge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileImagePlaceholderText: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
  },
  availabilityDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: colors.white,
  },
  profileHeaderInfo: { flex: 1, gap: 6 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  profileNameLarge: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 13, fontWeight: '800', color: colors.text },
  ratingCount: { fontSize: 11, color: colors.textLight, fontWeight: '500' },

  availabilityCard: { padding: 14 },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  availabilityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  availabilityIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  availabilityTextWrapper: { flex: 1 },
  availabilityTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  availabilitySubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },

  earningsCard: {
    padding: 22,
    borderRadius: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  earningsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  earningsLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  earningsAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textWhite,
    letterSpacing: -1,
    marginTop: 4,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
  },
  coinBadgeText: { fontSize: 13, fontWeight: '800', color: colors.textWhite },
  earningsStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  earningsStatItem: { alignItems: 'center', flex: 1 },
  earningsStatValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textWhite,
  },
  earningsStatLabel: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 3,
    fontWeight: '600',
  },
  earningsDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  statCard: { width: '48.5%', padding: 14, gap: 6, alignItems: 'flex-start' },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },

  actionsList: { gap: 10 },
  actionListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  actionListIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionListContent: { flex: 1, gap: 2 },
  actionListTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  actionListSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  emptyCard: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderStyle: 'dashed',
  },
  emptyIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  emptySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  bottomPadding: { height: 100 },
});
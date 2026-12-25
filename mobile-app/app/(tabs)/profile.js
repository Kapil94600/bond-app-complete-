// ============================================
// Profile Screen — Role aware + Become a Girl CTA
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Card, Button, Divider } from '../../src/components/ui';
import GirlRequestStatusCard from '../../src/components/girl/GirlRequestStatusCard';
import useAuthStore from '../../src/store/authStore';
import userService from '../../src/services/user.service';
import walletService from '../../src/services/wallet.service';
import colors from '../../src/utils/colors';
import { formatNumber, formatCurrency, formatDate } from '../../src/utils/format';

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const [wallet, setWallet] = useState({ coins: 0, balance: 0 });
  const [stats, setStats] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [walletRes, statsRes] = await Promise.allSettled([
        walletService.getWallet(),
        userService.getStats(),
      ]);
      if (walletRes.status === 'fulfilled') {
        setWallet(walletRes.value?.data || { coins: 0, balance: 0 });
      }
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value?.data || {});
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchData(), refreshProfile()]);
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const menuItems = [
    { id: 'edit', icon: 'person-outline', label: 'Edit Profile', color: colors.info, onPress: () => router.push('/profile/edit') },
    { id: 'favorites', icon: 'heart-outline', label: 'My Favorites', color: colors.primary, onPress: () => router.push('/favorites') },
    { id: 'blocked', icon: 'ban-outline', label: 'Blocked Users', color: colors.error, onPress: () => router.push('/blocked') },
    { id: 'referral', icon: 'share-social-outline', label: 'Refer & Earn', color: colors.success, onPress: () => router.push('/referral') },
    { id: 'subscription', icon: 'crown', label: 'Subscription', color: colors.warning, onPress: () => router.push('/subscription') },
    { id: 'settings', icon: 'settings-outline', label: 'Settings', color: colors.textSecondary, onPress: () => router.push('/settings') },
    { id: 'support', icon: 'help-circle-outline', label: 'Help & Support', color: colors.secondary, onPress: () => router.push('/support') },
  ];

  return (
    <View style={styles.container}>
      {/* FIXED TOP */}
      <View style={styles.fixedTop}>
        <LinearGradient
          colors={colors.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <SafeAreaView edges={['top']}>
            <View style={styles.headerTop}>
              <Text style={styles.headerTitle}>Profile</Text>
              <TouchableOpacity
                onPress={() => router.push('/settings')}
                style={styles.headerIconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="settings-outline" size={20} color={colors.textWhite} />
              </TouchableOpacity>
            </View>

            <View style={styles.profileSection}>
              <Avatar
                source={user?.profileImage}
                name={user?.name}
                size="2xl"
                showRing
              />

              <View style={styles.nameRow}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {user?.name || 'User'}
                </Text>
                {user?.isVerified && (
                  <Ionicons name="checkmark-circle" size={16} color={colors.textWhite} />
                )}
              </View>

              <Text style={styles.profilePhone}>+91 {user?.phone || '—'}</Text>

              {user?.role === 'GIRL' && (
                <View style={styles.girlBadgeHeader}>
                  <Ionicons name="sparkles" size={11} color={colors.textWhite} />
                  <Text style={styles.girlBadgeHeaderText}>GIRL</Text>
                </View>
              )}
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.statsWrapper}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatNumber(stats.totalCalls || 0)}</Text>
              <Text style={styles.statLabel}>Calls</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatNumber(stats.totalMessages || 0)}</Text>
              <Text style={styles.statLabel}>Messages</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatNumber(stats.totalReferrals || 0)}</Text>
              <Text style={styles.statLabel}>Referrals</Text>
            </View>
          </View>
        </View>
      </View>

      {/* SCROLLABLE */}
      <ScrollView
        style={styles.scrollArea}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
        }
      >
        {/* BECOME A GIRL — Only for USER role */}
        {user?.role === 'USER' && (
          <View style={styles.section}>
            <GirlRequestStatusCard />
          </View>
        )}

        {/* GIRL DASHBOARD LINK — Only for GIRL role */}
        {user?.role === 'GIRL' && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.girlDashboardCTA}
              onPress={() => router.push('/(tabs)/home')}
              activeOpacity={0.9}
            >
              <View style={styles.girlDashboardIcon}>
                <Ionicons name="sparkles" size={22} color={colors.textWhite} />
              </View>
              <View style={styles.girlDashboardContent}>
                <Text style={styles.girlDashboardTitle}>Girl Dashboard</Text>
                <Text style={styles.girlDashboardSubtitle}>
                  View earnings, manage availability
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Wallet */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wallet</Text>
          <Card style={styles.walletCard}>
            <View style={styles.walletRow}>
              <View style={styles.walletItem}>
                <View style={[styles.walletIcon, { backgroundColor: colors.warningBg }]}>
                  <Ionicons name="diamond" size={18} color={colors.warning} />
                </View>
                <View style={styles.walletTextWrapper}>
                  <Text style={styles.walletValue}>{formatNumber(wallet.coins || 0)}</Text>
                  <Text style={styles.walletLabel}>Coins</Text>
                </View>
              </View>

              <View style={styles.walletDivider} />

              <View style={styles.walletItem}>
                <View style={[styles.walletIcon, { backgroundColor: colors.successBg }]}>
                  <Ionicons name="cash" size={18} color={colors.success} />
                </View>
                <View style={styles.walletTextWrapper}>
                  <Text style={styles.walletValue}>{formatCurrency(wallet.balance || 0)}</Text>
                  <Text style={styles.walletLabel}>Balance</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/(tabs)/wallet')}
              style={styles.walletAction}
              activeOpacity={0.7}
            >
              <Text style={styles.walletActionText}>Manage Wallet</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.primary} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Card style={styles.menuCard}>
            {menuItems.map((item, index) => (
              <View key={item.id}>
                <TouchableOpacity
                  onPress={item.onPress}
                  style={styles.menuItem}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuLeft}>
                    <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                      <Ionicons name={item.icon} size={18} color={item.color} />
                    </View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
                </TouchableOpacity>
                {index < menuItems.length - 1 && <Divider spacing={0} />}
              </View>
            ))}
          </Card>
        </View>

        {user?.createdAt && (
          <View style={styles.memberSince}>
            <Ionicons name="calendar-outline" size={12} color={colors.textLight} />
            <Text style={styles.memberSinceText}>
              Member since {formatDate(user.createdAt, 'MMMM yyyy')}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Button
            title="Logout"
            variant="outline"
            icon="log-out-outline"
            onPress={handleLogout}
            fullWidth
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  fixedTop: { backgroundColor: colors.background, zIndex: 10 },
  header: {
    paddingBottom: 60,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 12, elevation: 8,
  },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 8, marginBottom: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: colors.textWhite, letterSpacing: -0.3 },
  headerIconBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  profileSection: { alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingBottom: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  profileName: { fontSize: 18, fontWeight: '800', color: colors.textWhite, letterSpacing: -0.3 },
  profilePhone: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  girlBadgeHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999, marginTop: 4,
  },
  girlBadgeHeaderText: { fontSize: 10, fontWeight: '800', color: colors.textWhite, letterSpacing: 1 },

  statsWrapper: { paddingHorizontal: 20, marginTop: -50, marginBottom: 8 },
  statsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    backgroundColor: colors.card, borderRadius: 16, paddingVertical: 14,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 3,
    borderWidth: 1, borderColor: colors.borderLight,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2, fontWeight: '600' },
  statDivider: { width: 1, height: 26, backgroundColor: colors.border },

  scrollArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingTop: 8 },

  section: { marginTop: 16, paddingHorizontal: 20 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
  },

  // Girl Dashboard CTA
  girlDashboardCTA: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 16, backgroundColor: colors.primaryBg,
    borderRadius: 18, borderWidth: 1.5, borderColor: colors.primary + '40',
  },
  girlDashboardIcon: {
    width: 48, height: 48, borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  girlDashboardContent: { flex: 1 },
  girlDashboardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  girlDashboardSubtitle: { fontSize: 11, color: colors.textSecondary, marginTop: 2, fontWeight: '500' },

  // Wallet
  walletCard: { padding: 14, gap: 12 },
  walletRow: { flexDirection: 'row', alignItems: 'center' },
  walletItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  walletIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  walletTextWrapper: { flex: 1 },
  walletValue: { fontSize: 16, fontWeight: '800', color: colors.text },
  walletLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },
  walletDivider: { width: 1, height: 28, backgroundColor: colors.border, marginHorizontal: 10 },
  walletAction: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.borderLight,
  },
  walletActionText: { fontSize: 12, fontWeight: '700', color: colors.primary },

  // Menu
  menuCard: { padding: 0, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 12,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  menuIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { fontSize: 14, fontWeight: '600', color: colors.text },

  memberSince: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginTop: 16,
  },
  memberSinceText: { fontSize: 12, color: colors.textLight, fontWeight: '500' },
});
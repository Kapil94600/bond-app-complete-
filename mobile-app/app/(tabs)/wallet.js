// ============================================
// Wallet Screen — Premium Redesign
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Loader } from '../../src/components/ui';
import TransactionItem from '../../src/components/wallet/TransactionItem';
import walletService from '../../src/services/wallet.service';
import useAuthStore from '../../src/store/authStore';
import colors from '../../src/utils/colors';
import { formatNumber } from '../../src/utils/format';

const { width: SCREEN_W } = Dimensions.get('window');

export default function WalletScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isGirl = user?.role === 'GIRL';

  const [wallet, setWallet] = useState({ coins: 0, balance: 0 });
  const [stats, setStats] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(20)).current;

  const fetchData = useCallback(async () => {
    try {
      const [walletRes, statsRes, txRes] = await Promise.all([
        walletService.getWallet(),
        walletService.getStats(),
        walletService.getTransactions({ page: 1, limit: 10 }),
      ]);
      setWallet(walletRes.data || { coins: 0, balance: 0 });
      setStats(statsRes.data || {});
      setTransactions(txRes.data?.data || []);
    } catch (error) {
      console.error('Wallet fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Entrance animation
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

  // ============================================
  // Quick Actions Data
  // ============================================
  const quickActions = [
    {
      id: 'buy',
      icon: 'add-circle',
      label: 'Buy Coins',
      sublabel: 'Top up wallet',
      colors: ['#4C1D95', '#7C3AED'],
      route: '/wallet/buy-coins',
    },
    {
      id: 'history',
      icon: 'time-outline',
      label: 'History',
      sublabel: 'All transactions',
      colors: ['#3B82F6', '#2563EB'],
      route: '/wallet/transactions',
    },
    {
      id: 'redeem',
      icon: 'ticket',
      label: 'Redeem',
      sublabel: 'Promo code',
      colors: ['#E11D48', '#BE123C'],
      route: '/wallet/redeem',
    },
    {
      id: 'gift',
      icon: 'gift',
      label: 'Send Gift',
      sublabel: 'Spread love',
      colors: ['#F59E0B', '#D97706'],
      route: '/gifts',
    },
  ];

  // ============================================
  // Stats Grid
  // ============================================
  const statsData = [
    {
      icon: 'trending-up',
      label: 'Earned',
      value: formatNumber(stats.coinsEarned || 0),
      bg: colors.successBg,
      color: colors.success,
    },
    {
      icon: 'trending-down',
      label: 'Spent',
      value: formatNumber(stats.coinsSpent || 0),
      bg: colors.errorBg,
      color: colors.error,
    },
    {
      icon: 'cart',
      label: 'Purchased',
      value: formatNumber(stats.coinsPurchased || 0),
      bg: colors.infoBg,
      color: colors.info,
    },
    {
      icon: 'receipt',
      label: 'Transactions',
      value: formatNumber(stats.totalTransactions || 0),
      bg: colors.warningBg,
      color: colors.warning,
    },
  ];

  return (
    <View style={styles.container}>
      {/* ============================================
          Header
      ============================================ */}
      <LinearGradient
        colors={colors.gradientHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {/* Decorative blobs */}
        <View style={styles.headerBlob1} />
        <View style={styles.headerBlob2} />

        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerSubtitle}>
                {isGirl ? 'Your Earnings' : 'Your Wallet'}
              </Text>
              <Text style={styles.headerTitle}>
                {isGirl ? 'Earnings' : 'Wallet'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/wallet/transactions')}
              style={styles.headerIconBtn}
              activeOpacity={0.7}
            >
              <Ionicons
                name="time-outline"
                size={22}
                color={colors.textWhite}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {loading ? (
        <Loader text="Loading wallet..." />
      ) : (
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
          {/* ============================================
              Main Balance Card
          ============================================ */}
          <View style={styles.balanceWrapper}>
            <LinearGradient
              colors={['#4C1D95', '#7C3AED', '#A78BFA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.balanceCard}
            >
              {/* Decorative circle */}
              <View style={styles.balanceDecor1} />
              <View style={styles.balanceDecor2} />

              {/* Label + Icon */}
              <View style={styles.balanceTop}>
                <View style={styles.coinIconWrap}>
                  <Ionicons name="diamond" size={26} color={colors.gold} />
                </View>
                <View>
                  <Text style={styles.balanceLabel}>Total Balance</Text>
                  <Text style={styles.balanceSublabel}>
                    {isGirl ? 'Your coin earnings' : 'Available coins'}
                  </Text>
                </View>
              </View>

              {/* Amount */}
              <View style={styles.amountRow}>
                <Text style={styles.coinAmount}>
                  {formatNumber(wallet.coins || 0)}
                </Text>
                <Text style={styles.coinUnit}>coins</Text>
              </View>

              {/* Earnings pill (girl) */}
              {isGirl && wallet.balance > 0 && (
                <View style={styles.earningsPill}>
                  <Ionicons name="cash" size={14} color={colors.textWhite} />
                  <Text style={styles.earningsPillText}>
                    ₹{formatNumber(wallet.balance)} in earnings
                  </Text>
                </View>
              )}

              {/* Withdraw button for girls */}
              {isGirl && wallet.balance > 0 && (
                <TouchableOpacity
                  onPress={() => router.push('/wallet/withdraw')}
                  style={styles.withdrawInlineBtn}
                  activeOpacity={0.85}
                >
                  <Ionicons name="cash-outline" size={18} color="#7C3AED" />
                  <Text style={styles.withdrawInlineText}>Withdraw</Text>
                  <Ionicons name="arrow-forward" size={16} color="#7C3AED" />
                </TouchableOpacity>
              )}
            </LinearGradient>
          </View>

          {/* ============================================
              Quick Actions
          ============================================ */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
            </View>

            <View style={styles.quickActionsGrid}>
              {quickActions.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  onPress={() => router.push(action.route)}
                  style={styles.quickActionCard}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={action.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.quickActionIcon}
                  >
                    <Ionicons
                      name={action.icon}
                      size={24}
                      color={colors.textWhite}
                    />
                  </LinearGradient>
                  <Text style={styles.quickActionLabel}>{action.label}</Text>
                  <Text style={styles.quickActionSub}>{action.sublabel}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ============================================
              Stats Grid
          ============================================ */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Stats</Text>
            </View>

            <View style={styles.statsGrid}>
              {statsData.map((stat, index) => (
                <View key={index} style={styles.statCard}>
                  <View
                    style={[
                      styles.statIcon,
                      { backgroundColor: stat.bg },
                    ]}
                  >
                    <Ionicons
                      name={stat.icon}
                      size={18}
                      color={stat.color}
                    />
                  </View>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ============================================
              Recent Transactions
          ============================================ */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <TouchableOpacity
                onPress={() => router.push('/wallet/transactions')}
                style={styles.seeAllBtn}
              >
                <Text style={styles.seeAll}>See All</Text>
                <Ionicons
                  name="arrow-forward"
                  size={12}
                  color={colors.primary}
                />
              </TouchableOpacity>
            </View>

            {transactions.length === 0 ? (
              <Card style={styles.emptyCard}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons
                    name="receipt-outline"
                    size={32}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.emptyTitle}>No transactions yet</Text>
                <Text style={styles.emptySubtitle}>
                  Your activity will appear here
                </Text>
              </Card>
            ) : (
              <Card style={styles.transactionsCard}>
                {transactions.map((tx, i) => (
                  <View key={tx.id}>
                    <TransactionItem transaction={tx} />
                    {i < transactions.length - 1 && (
                      <View style={styles.divider} />
                    )}
                  </View>
                ))}
              </Card>
            )}
          </View>

          <View style={{ height: 120 }} />
        </Animated.ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // ============================================
  // Header
  // ============================================
  header: {
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  headerBlob1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerBlob2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -0.5,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  scrollContent: { paddingTop: 16 },

  // ============================================
  // Balance Card
  // ============================================
  balanceWrapper: {
    marginHorizontal: 20,
    marginBottom: 8,
  },
  balanceCard: {
    padding: 24,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 12,
  },
  balanceDecor1: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  balanceDecor2: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  balanceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  coinIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  balanceLabel: {
    fontSize: 15,
    color: colors.textWhite,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  balanceSublabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginTop: 2,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 8,
  },
  coinAmount: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -2,
  },
  coinUnit: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 6,
  },
  earningsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  earningsPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textWhite,
  },
  withdrawInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.textWhite,
    borderRadius: 14,
    paddingVertical: 12,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  withdrawInlineText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#7C3AED',
    letterSpacing: 0.2,
  },

  // ============================================
  // Sections
  // ============================================
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.primaryBg,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },

  // ============================================
  // Quick Actions
  // ============================================
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    width: (SCREEN_W - 40 - 12) / 2,
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'flex-start',
    gap: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.2,
  },
  quickActionSub: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: -4,
  },

  // ============================================
  // Stats Grid
  // ============================================
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: (SCREEN_W - 40 - 12) / 2,
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 8,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: -2,
  },

  // ============================================
  // Transactions
  // ============================================
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    gap: 6,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  transactionsCard: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
  },
});
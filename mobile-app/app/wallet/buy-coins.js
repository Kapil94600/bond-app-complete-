// ============================================
// Buy Coins Screen — Coins Only
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// ✅ CORRECT PATHS — '../../src/' because we're in app/wallet/
import AppHeader from '../../src/components/common/AppHeader';
import { Loader, EmptyState } from '../../src/components/ui';
import CoinPackageCard from '../../src/components/wallet/CoinPackageCard';
import walletService from '../../src/services/wallet.service';
import usePayment from '../../src/hooks/usePayment';
import useAuthStore from '../../src/store/authStore';
import colors from '../../src/utils/colors';
import { formatNumber } from '../../src/utils/format';

export default function BuyCoinsScreen() {
  const router = useRouter();
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const user = useAuthStore((s) => s.user);
  const { initiatePayment, processing } = usePayment();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentCoins, setCurrentCoins] = useState(user?.coins || 0);

  const fetchPackages = useCallback(async () => {
    try {
      const [pkgRes, walletRes] = await Promise.all([
        walletService.getCoinPackages(),
        walletService.getWallet(),
      ]);
      setPackages(pkgRes.data || []);
      setCurrentCoins(walletRes.data?.coins || 0);
    } catch (error) {
      console.error('Fetch packages error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handlePurchase = async (pkg) => {
    if (processing) return;

    const total = (pkg.coins || 0) + (pkg.bonusCoins || 0);

    Alert.alert(
      'Confirm Purchase',
      `Buy ${formatNumber(total)} coins for ₹${pkg.price}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Buy Now',
          onPress: async () => {
            const result = await initiatePayment(pkg);
            if (result.success) {
              await refreshProfile();
              await fetchPackages();
              setTimeout(() => router.back(), 500);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Buy Coins" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.currentBalanceCard}>
          <View style={styles.currentIconBox}>
            <Ionicons name="diamond" size={24} color={colors.gold} />
          </View>
          <View style={styles.currentContent}>
            <Text style={styles.currentLabel}>Your Balance</Text>
            <Text style={styles.currentAmount}>
              {formatNumber(currentCoins)}{' '}
              <Text style={styles.currentAmountUnit}>coins</Text>
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons name="shield-checkmark" size={20} color={colors.success} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Secure Payment</Text>
            <Text style={styles.infoText}>
              Powered by Razorpay. UPI, cards, netbanking supported.
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Choose a Package</Text>

        {loading ? (
          <Loader text="Loading packages..." />
        ) : packages.length === 0 ? (
          <EmptyState
            icon="cube-outline"
            title="No packages available"
            description="Check back later"
          />
        ) : (
          <View style={styles.packagesList}>
            {packages.map((pkg) => (
              <CoinPackageCard
                key={pkg.id}
                package={pkg}
                onPress={handlePurchase}
                isPopular={pkg.isPopular}
              />
            ))}
          </View>
        )}

        <View style={styles.methodsCard}>
          <Text style={styles.methodsTitle}>Payment Methods</Text>
          <View style={styles.methodsRow}>
            {['UPI', 'Card', 'Netbanking', 'Wallet'].map((method, i) => (
              <View key={i} style={styles.methodChip}>
                <Text style={styles.methodChipText}>{method}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.noteCard}>
          <Ionicons name="information-circle" size={16} color={colors.info} />
          <Text style={styles.noteText}>
            Coins are non-refundable. They will be credited instantly after
            payment.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 16 },
  currentBalanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    backgroundColor: colors.warningBg,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.warning + '40',
    marginBottom: 16,
  },
  currentIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentContent: { flex: 1 },
  currentLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.3,
  },
  currentAmount: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    marginTop: 2,
    letterSpacing: -0.5,
  },
  currentAmountUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  infoCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    backgroundColor: colors.successBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.success + '30',
    marginBottom: 24,
  },
  infoIcon: { paddingTop: 2 },
  infoContent: { flex: 1, gap: 4 },
  infoTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  infoText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 12,
  },
  packagesList: { marginBottom: 8 },
  methodsCard: {
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginTop: 16,
  },
  methodsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  methodsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  methodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 999,
  },
  methodChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: colors.infoBg,
    borderRadius: 12,
    marginTop: 16,
  },
  noteText: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
    fontWeight: '500',
  },
});
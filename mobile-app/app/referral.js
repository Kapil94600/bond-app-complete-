// ============================================
// Refer & Earn Screen
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';

import AppHeader from '../src/components/common/AppHeader';
import { Loader, Button } from '../src/components/ui';
import api from '../src/services/api';
import colors from '../src/utils/colors';
import { formatNumber } from '../src/utils/format';

export default function ReferralScreen() {
  const [code, setCode] = useState('');
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [codeRes, statsRes] = await Promise.all([
        api.get('/referrals/my-code'),
        api.get('/referrals/my-stats'),
      ]);
      setCode(codeRes.data?.data?.referralCode || '');
      setStats(statsRes.data?.data || {});
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join me on Vibe! Use my referral code: ${code}\n\nDownload: https://vibe.app/download`,
      });
    } catch (e) {}
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Refer & Earn" showBack />
        <Loader text="Loading..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Refer & Earn" showBack />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={colors.gradientMixed} style={styles.heroCard}>
          <Ionicons name="gift" size={48} color={colors.textWhite} />
          <Text style={styles.heroTitle}>Earn 50 Coins</Text>
          <Text style={styles.heroSubtitle}>
            For every friend who joins using your code
          </Text>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Your Referral Code</Text>

        <TouchableOpacity
          onPress={handleCopy}
          activeOpacity={0.8}
          style={styles.codeCard}
        >
          <Text style={styles.codeText}>{code}</Text>
          <View style={styles.copyBtn}>
            <Ionicons
              name={copied ? 'checkmark' : 'copy-outline'}
              size={20}
              color={colors.textWhite}
            />
          </View>
        </TouchableOpacity>

        <Button
          title="Share Referral Code"
          onPress={handleShare}
          icon="share-social"
          fullWidth
          size="lg"
        />

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {formatNumber(stats.total || 0)}
            </Text>
            <Text style={styles.statLabel}>Total Referrals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {formatNumber(stats.rewarded || 0)}
            </Text>
            <Text style={styles.statLabel}>Rewarded</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.warning }]}>
              {formatNumber(stats.totalCoinsEarned || 0)}
            </Text>
            <Text style={styles.statLabel}>Coins Earned</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={20} color={colors.info} />
          <Text style={styles.infoText}>
            Your friend gets 25 coins on signup, and you get 50 coins when they complete their first transaction.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  heroCard: {
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.textWhite,
    marginTop: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  codeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.primary,
    marginBottom: 16,
  },
  codeText: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 2,
  },
  copyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '900', color: colors.text },
  statLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    backgroundColor: colors.infoBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.info + '30',
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
});
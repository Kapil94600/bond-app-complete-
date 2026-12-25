// ============================================
// Girl Request Status Card
// Shows on Profile — PENDING / APPROVED / REJECTED / CTA
// ============================================

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import colors from '../../utils/colors';
import girlRequestService from '../../services/girlRequest.service';
import useAuthStore from '../../store/authStore';

export default function GirlRequestStatusCard() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await girlRequestService.getMyRequest();
        if (mounted) setStatus(res.data?.status || null);
      } catch (e) {
        if (mounted) setStatus(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (user?.role === 'GIRL') return null;
  if (loading) return null;

  // APPROVED
  if (status === 'APPROVED') {
    return (
      <TouchableOpacity
        style={[styles.card, styles.cardSuccess]}
        onPress={() => router.push('/(tabs)/home')}
        activeOpacity={0.8}
      >
        <View style={[styles.iconBox, { backgroundColor: colors.successBg }]}>
          <Ionicons name="checkmark-circle" size={22} color={colors.success} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>You're Approved! 🎉</Text>
          <Text style={styles.subtitle}>
            Restart the app to activate girl dashboard
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
      </TouchableOpacity>
    );
  }

  // PENDING
  if (status === 'PENDING') {
    return (
      <View style={[styles.card, styles.cardWarning]}>
        <View style={[styles.iconBox, { backgroundColor: colors.warningBg }]}>
          <Ionicons name="time" size={22} color={colors.warning} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Request Pending ⏳</Text>
          <Text style={styles.subtitle}>
            Admin is reviewing. Approval usually within 24 hours.
          </Text>
        </View>
      </View>
    );
  }

  // REJECTED
  if (status === 'REJECTED') {
    return (
      <TouchableOpacity
        style={[styles.card, styles.cardError]}
        onPress={() => router.push('/girl/onboarding')}
        activeOpacity={0.8}
      >
        <View style={[styles.iconBox, { backgroundColor: colors.errorBg }]}>
          <Ionicons name="close-circle" size={22} color={colors.error} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Request Rejected</Text>
          <Text style={styles.subtitle}>Tap to apply again</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
      </TouchableOpacity>
    );
  }

  // NO REQUEST — Show CTA
  return (
    <TouchableOpacity
      style={styles.ctaCard}
      onPress={() => router.push('/girl/onboarding')}
      activeOpacity={0.9}
    >
      <View style={styles.ctaIconBox}>
        <Ionicons name="sparkles" size={22} color={colors.textWhite} />
      </View>
      <View style={styles.content}>
        <Text style={styles.ctaTitle}>Become a Girl</Text>
        <Text style={styles.ctaSubtitle}>
          Earn money by chatting, calling & more
        </Text>
      </View>
      <Ionicons name="arrow-forward" size={20} color={colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 12,
  },
  cardSuccess: {
    backgroundColor: colors.successBg + '40',
    borderColor: colors.success + '30',
  },
  cardWarning: {
    backgroundColor: colors.warningBg + '40',
    borderColor: colors.warning + '30',
  },
  cardError: {
    backgroundColor: colors.errorBg + '40',
    borderColor: colors.error + '30',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, gap: 2 },
  title: { fontSize: 14, fontWeight: '800', color: colors.text },
  subtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  ctaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: colors.primaryBg,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.primary + '40',
    marginBottom: 12,
  },
  ctaIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  ctaSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
});
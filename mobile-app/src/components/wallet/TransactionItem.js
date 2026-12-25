// ============================================
// Transaction Item — Coins focused
// ============================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../utils/colors';
import { formatNumber, timeAgo } from '../../utils/format';

const ICON_MAP = {
  SIGNUP_BONUS: { name: 'gift', color: colors.success },
  REFERRAL_BONUS: { name: 'people', color: colors.info },
  DAILY_BONUS: { name: 'sunny', color: colors.warning },
  COIN_PURCHASE: { name: 'cart', color: colors.primary },
  SUBSCRIPTION: { name: 'crown', color: colors.warning },
  VOICE_CALL: { name: 'call', color: colors.info },
  VIDEO_CALL: { name: 'videocam', color: colors.secondary },
  GIFT_SENT: { name: 'gift', color: colors.error },
  GIFT_RECEIVED: { name: 'gift', color: colors.success },
  WITHDRAWAL: { name: 'arrow-up', color: colors.warning },
  REFUND: { name: 'refresh', color: colors.info },
  PROMO_CODE: { name: 'ticket', color: colors.secondary },
  REWARD: { name: 'trophy', color: colors.warning },
  ADMIN_ADD: { name: 'shield-checkmark', color: colors.info },
  EARNING: { name: 'cash', color: colors.success },
};

export default function TransactionItem({ transaction }) {
  const isCredit = transaction.type === 'CREDIT';
  const config = ICON_MAP[transaction.category] || {
    name: 'swap-horizontal',
    color: colors.textSecondary,
  };

  // Only show coins — never show money amount
  const hasCoins = transaction.coins && transaction.coins > 0;

  return (
    <View style={styles.container}>
      <View
        style={[styles.iconCircle, { backgroundColor: config.color + '15' }]}
      >
        <Ionicons name={config.name} size={20} color={config.color} />
      </View>

      <View style={styles.content}>
        <Text style={styles.description} numberOfLines={1}>
          {transaction.description}
        </Text>
        <Text style={styles.date}>{timeAgo(transaction.createdAt)}</Text>
      </View>

      <View style={styles.right}>
        {hasCoins ? (
          <View
            style={[
              styles.coinsRow,
              {
                backgroundColor: isCredit
                  ? colors.successBg
                  : colors.errorBg,
              },
            ]}
          >
            <Text
              style={[
                styles.coins,
                { color: isCredit ? colors.success : colors.error },
              ]}
            >
              {isCredit ? '+' : '-'}
              {formatNumber(transaction.coins)}
            </Text>
            <Ionicons
              name="diamond"
              size={11}
              color={isCredit ? colors.success : colors.error}
            />
          </View>
        ) : (
          <Text style={styles.noAmount}>—</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, gap: 2 },
  description: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  date: { fontSize: 11, color: colors.textLight },
  right: { alignItems: 'flex-end' },
  coinsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  coins: {
    fontSize: 14,
    fontWeight: '800',
  },
  noAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textLight,
  },
});
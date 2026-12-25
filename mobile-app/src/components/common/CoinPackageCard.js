// ============================================
// Coin Package Card
// ============================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../../utils/colors';
import { formatNumber, formatCurrency } from '../../utils/format';

export default function CoinPackageCard({ package: pkg, onPress, isPopular }) {
  const totalCoins = (pkg.coins || 0) + (pkg.bonusCoins || 0);

  return (
    <TouchableOpacity
      onPress={() => onPress(pkg)}
      activeOpacity={0.9}
      style={styles.wrapper}
    >
      {isPopular && (
        <View style={styles.popularBadge}>
          <Ionicons name="flame" size={12} color={colors.textWhite} />
          <Text style={styles.popularText}>POPULAR</Text>
        </View>
      )}

      <View style={[styles.container, isPopular && styles.containerPopular]}>
        <View style={styles.iconArea}>
          <LinearGradient
            colors={
              isPopular
                ? colors.gradientPrimary
                : [colors.backgroundSecondary, colors.border]
            }
            style={styles.iconCircle}
          >
            <Ionicons
              name="diamond"
              size={28}
              color={isPopular ? colors.textWhite : colors.primary}
            />
          </LinearGradient>
        </View>

        <View style={styles.content}>
          {/* Coins — main number */}
          <View style={styles.coinsRow}>
            <Text style={styles.coins}>{formatNumber(totalCoins)}</Text>
            <Text style={styles.coinsLabel}>coins</Text>
          </View>

          {pkg.bonusCoins > 0 && (
            <View style={styles.bonusRow}>
              <Ionicons name="gift" size={12} color={colors.success} />
              <Text style={styles.bonusText}>
                +{formatNumber(pkg.bonusCoins)} bonus
              </Text>
            </View>
          )}

          {/* Price is only display — actual currency */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCurrency(pkg.price)}</Text>
            {pkg.discount > 0 && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{pkg.discount}% OFF</Text>
              </View>
            )}
          </View>
        </View>

        {/* Buy button visual */}
        <View style={styles.buyBtn}>
          <Ionicons name="add" size={20} color={colors.primary} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative', marginBottom: 12 },
  popularBadge: {
    position: 'absolute',
    top: -6,
    right: 12,
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: colors.warning,
    borderRadius: 999,
  },
  popularText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: 0.5,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    gap: 14,
  },
  containerPopular: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  iconArea: { width: 64 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, gap: 4 },
  coinsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  coins: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  coinsLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  bonusRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bonusText: { fontSize: 12, fontWeight: '700', color: colors.success },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  price: { fontSize: 16, fontWeight: '800', color: colors.primary },
  discountBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: colors.successBg,
    borderRadius: 6,
  },
  discountText: { fontSize: 10, fontWeight: '800', color: colors.success },
  buyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
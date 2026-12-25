// ============================================
// Promo Code Redeem Screen
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import AppHeader from '../../src/components/common/AppHeader';
import { Input, Button, Card } from '../../src/components/ui';
import promoService from '../../src/services/promo.service';
import colors from '../../src/utils/colors';

export default function RedeemPromoScreen() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(null);

  const handleApply = async () => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      Alert.alert('Error', 'Please enter a promo code');
      return;
    }

    setLoading(true);
    try {
      const res = await promoService.validatePromo(cleanCode, 0);
      setApplied(res.data.data);
    } catch (error) {
      Alert.alert(
        'Invalid Code',
        error.response?.data?.message || 'This promo code is invalid or expired'
      );
      setApplied(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!applied) return;
    setLoading(true);
    try {
      await promoService.applyPromo(applied.promo.code, 0, null);
      Alert.alert(
        'Success! 🎉',
        `Promo code applied successfully!`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert(
        'Failed',
        error.response?.data?.message || 'Could not apply promo code'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Redeem Promo Code" showBack />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content}>
          {/* Hero */}
          <LinearGradient
            colors={colors.gradientMixed}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroIcon}>
              <Ionicons name="ticket" size={40} color={colors.textWhite} />
            </View>
            <Text style={styles.heroTitle}>Have a Promo Code?</Text>
            <Text style={styles.heroSubtitle}>
              Enter your code below to unlock exclusive rewards
            </Text>
          </LinearGradient>

          {/* Input */}
          <View style={styles.inputWrapper}>
            <Input
              label="Promo Code"
              value={code}
              onChangeText={(v) => {
                setCode(v.toUpperCase());
                setApplied(null);
              }}
              placeholder="e.g., SAVE10"
              autoCapitalize="characters"
              maxLength={30}
            />

            <Button
              title="Apply Code"
              onPress={handleApply}
              loading={loading && !applied}
              disabled={!code.trim()}
              fullWidth
              size="lg"
              style={{ marginTop: 8 }}
            />
          </View>

          {/* Applied Preview */}
          {applied && (
            <Card style={styles.previewCard}>
              <View style={styles.previewHeader}>
                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                <Text style={styles.previewTitle}>Valid Code!</Text>
              </View>

              <View style={styles.previewBody}>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Code</Text>
                  <Text style={styles.previewValue}>{applied.promo.code}</Text>
                </View>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Description</Text>
                  <Text style={styles.previewValue} numberOfLines={2}>
                    {applied.promo.description}
                  </Text>
                </View>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Type</Text>
                  <Text style={styles.previewValue}>{applied.promo.type}</Text>
                </View>
                {applied.discount > 0 && (
                  <View style={styles.previewRow}>
                    <Text style={styles.previewLabel}>Discount</Text>
                    <Text style={[styles.previewValue, styles.previewDiscount]}>
                      ₹{applied.discount}
                    </Text>
                  </View>
                )}
              </View>

              <Button
                title="Redeem Now"
                onPress={handleRedeem}
                loading={loading}
                fullWidth
                variant="primary"
                icon="gift"
                style={{ marginTop: 12 }}
              />
            </Card>
          )}

          {/* Info */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={18} color={colors.info} />
            <Text style={styles.infoText}>
              Promo codes can be applied at checkout. Some codes have expiry
              dates or usage limits.
            </Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 20 },
  heroCard: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textWhite,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  inputWrapper: { marginBottom: 16 },
  previewCard: {
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.success + '40',
    backgroundColor: colors.successBg + '40',
    marginBottom: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.success,
  },
  previewBody: { gap: 8 },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  previewLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  previewValue: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '700',
    maxWidth: '60%',
    textAlign: 'right',
  },
  previewDiscount: { color: colors.success, fontSize: 16 },
  infoCard: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    backgroundColor: colors.infoBg,
    borderRadius: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
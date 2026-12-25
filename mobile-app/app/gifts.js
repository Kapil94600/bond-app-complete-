// ============================================
// Gifts Screen — Catalog + Send
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { getImageUrl } from '../src/utils/image';

import AppHeader from '../src/components/common/AppHeader';
import { Loader, EmptyState } from '../src/components/ui';
import giftService from '../src/services/gift.service';
import walletService from '../src/services/wallet.service';
import colors from '../src/utils/colors';
import { formatNumber } from '../src/utils/format';

const CATEGORIES = [
  { id: null, label: 'All', icon: 'grid' },
  { id: 'FLOWERS', label: 'Flowers', icon: 'flower-outline' },
  { id: 'HEARTS', label: 'Hearts', icon: 'heart' },
  { id: 'STARS', label: 'Stars', icon: 'star' },
  { id: 'ANIMALS', label: 'Animals', icon: 'paw-outline' },
  { id: 'LUXURY', label: 'Luxury', icon: 'diamond' },
  { id: 'SPECIAL', label: 'Special', icon: 'sparkles' },
];

const RARITY_COLORS = {
  COMMON: colors.textSecondary,
  UNCOMMON: colors.info,
  RARE: colors.secondary,
  EPIC: colors.warning,
  LEGENDARY: colors.primary,
};

export default function GiftsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { receiverId } = params;

  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [selectedGift, setSelectedGift] = useState(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [wallet, setWallet] = useState({ coins: 0 });

  const fetchData = useCallback(async () => {
    try {
      const [giftsRes, walletRes] = await Promise.all([
        giftService.getActiveGifts(category),
        walletService.getWallet(),
      ]);
      setGifts(giftsRes.data || []);
      setWallet(walletRes.data || { coins: 0 });
    } catch (error) {
      console.error('Fetch gifts error:', error);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]);

  const handleSendGift = async () => {
    if (!selectedGift || !receiverId) return;
    if (wallet.coins < selectedGift.coins) {
      Alert.alert('Insufficient Coins', `You need ${selectedGift.coins} coins`);
      return;
    }

    setSending(true);
    try {
      await giftService.sendGift({
        receiverId,
        giftId: selectedGift.id,
        message: message.trim(),
      });

      Alert.alert('Gift Sent! 🎁', `${selectedGift.name} sent successfully`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert(
        'Failed to Send',
        error.response?.data?.message || 'Please try again'
      );
    } finally {
      setSending(false);
      setSelectedGift(null);
      setMessage('');
    }
  };

  const renderGift = ({ item }) => {
    const canAfford = wallet.coins >= item.coins;

    return (
      <TouchableOpacity
        onPress={() => receiverId && setSelectedGift(item)}
        activeOpacity={0.8}
        style={[styles.giftCard, !canAfford && styles.giftCardDisabled]}
        disabled={!receiverId}
      >
        <View style={styles.giftImageWrapper}>
          {item.image ? (
        <Image
  source={{ uri: getImageUrl(item.image) }}
  style={styles.giftImage}
  resizeMode="contain"
  onError={(e) => {
    console.log('❌ Gift image error:', item.image);
  }}
/>
          ) : (
            <View style={styles.giftPlaceholder}>
              <Ionicons name="gift" size={40} color={colors.primary} />
            </View>
          )}

          <View
            style={[
              styles.rarityDot,
              { backgroundColor: RARITY_COLORS[item.rarity] || colors.textSecondary },
            ]}
          />
        </View>

        <Text style={styles.giftName} numberOfLines={1}>
          {item.name}
        </Text>

        <View style={styles.giftPriceRow}>
          <Ionicons name="diamond" size={11} color={colors.warning} />
          <Text style={styles.giftCoins}>{formatNumber(item.coins)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Gifts"
        showBack
        rightComponent={
          <View style={styles.coinsBadge}>
            <Ionicons name="diamond" size={14} color={colors.warning} />
            <Text style={styles.coinsBadgeText}>
              {formatNumber(wallet.coins)}
            </Text>
          </View>
        }
      />

      <View style={styles.categoriesWrapper}>
        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(item) => item.id || 'all'}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
          renderItem={({ item }) => {
            const isActive = category === item.id;
            return (
              <TouchableOpacity
                onPress={() => setCategory(item.id)}
                style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={item.icon}
                  size={14}
                  color={isActive ? colors.textWhite : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.categoryText,
                    isActive && styles.categoryTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {loading ? (
        <Loader text="Loading gifts..." />
      ) : gifts.length === 0 ? (
        <EmptyState
          icon="gift-outline"
          title="No gifts available"
          description="Check back later for new gifts"
        />
      ) : (
        <FlatList
          data={gifts}
          keyExtractor={(item) => item.id}
          renderItem={renderGift}
          numColumns={3}
          columnWrapperStyle={styles.giftRow}
          contentContainerStyle={styles.giftList}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={!!selectedGift}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedGift(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedGift && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Send Gift</Text>
                  <TouchableOpacity onPress={() => setSelectedGift(null)}>
                    <Ionicons name="close" size={24} color={colors.text} />
                  </TouchableOpacity>
                </View>

                <View style={styles.modalGiftPreview}>
                  <View style={styles.modalGiftImage}>
                    <Ionicons name="gift" size={64} color={colors.primary} />
                  </View>
                  <Text style={styles.modalGiftName}>{selectedGift.name}</Text>
                  <View style={styles.modalGiftPrice}>
                    <Ionicons name="diamond" size={14} color={colors.warning} />
                    <Text style={styles.modalGiftCoins}>
                      {formatNumber(selectedGift.coins)} coins
                    </Text>
                  </View>
                </View>

                <TextInput
                  placeholder="Add a message (optional)"
                  placeholderTextColor={colors.textLight}
                  value={message}
                  onChangeText={setMessage}
                  maxLength={200}
                  multiline
                  style={styles.modalInput}
                />

                <View style={styles.modalBalanceRow}>
                  <Text style={styles.modalBalanceLabel}>Your balance:</Text>
                  <View style={styles.modalBalanceValue}>
                    <Ionicons name="diamond" size={12} color={colors.warning} />
                    <Text style={styles.modalBalanceText}>
                      {formatNumber(wallet.coins)}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleSendGift}
                  disabled={sending || wallet.coins < selectedGift.coins}
                  activeOpacity={0.8}
                  style={styles.modalSendBtn}
                >
                  <LinearGradient
                    colors={colors.gradientPrimary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.modalSendGradient}
                  >
                    {sending ? (
                      <Text style={styles.modalSendText}>Sending...</Text>
                    ) : (
                      <>
                        <Ionicons name="send" size={18} color={colors.textWhite} />
                        <Text style={styles.modalSendText}>Send Gift</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  coinsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
  },
  coinsBadgeText: { fontSize: 13, fontWeight: '800', color: colors.textWhite },
  categoriesWrapper: { paddingTop: 16, paddingBottom: 12 },
  categoriesList: { paddingHorizontal: 16, gap: 8 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryTextActive: { color: colors.textWhite },
  giftList: { paddingHorizontal: 16, paddingBottom: 100 },
  giftRow: { justifyContent: 'space-between', marginBottom: 12 },
  giftCard: {
    width: '31%',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 10,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  giftCardDisabled: { opacity: 0.5 },
  giftImageWrapper: { position: 'relative' },
  giftImage: { width: 64, height: 64 },
  giftPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rarityDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.white,
  },
  giftName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  giftPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  giftCoins: { fontSize: 11, fontWeight: '800', color: colors.warning },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  modalGiftPreview: { alignItems: 'center', gap: 8, marginBottom: 20 },
  modalGiftImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalGiftName: { fontSize: 18, fontWeight: '800', color: colors.text },
  modalGiftPrice: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  modalGiftCoins: { fontSize: 14, fontWeight: '700', color: colors.warning },
  modalInput: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalBalanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.warningBg,
    borderRadius: 12,
    marginBottom: 16,
  },
  modalBalanceLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  modalBalanceValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  modalBalanceText: { fontSize: 15, fontWeight: '800', color: colors.warning },
  modalSendBtn: { borderRadius: 16, overflow: 'hidden' },
  modalSendGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  modalSendText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textWhite,
  },
});
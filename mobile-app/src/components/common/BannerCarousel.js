// ============================================
// Banner Carousel — Taller + Better UI
// ============================================

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../../utils/colors';
import { getImageUrl } from '../../utils/image';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - 40;
const BANNER_HEIGHT = 200;  // ✅ Taller banner

export default function BannerCarousel({ banners = [], onBannerPress }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const autoScrollRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    if (banners.length <= 1) return;

    autoScrollRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % banners.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);

    return () => {
      if (autoScrollRef.current) clearInterval(autoScrollRef.current);
    };
  }, [banners.length]);

  if (!banners || banners.length === 0) return null;

  const renderBanner = ({ item }) => (
    <TouchableOpacity
      onPress={() => onBannerPress?.(item)}
      activeOpacity={0.9}
      style={styles.bannerWrapper}
    >
      <Image
  source={{ uri: getImageUrl(item.image) }}
  style={styles.bannerImage}
  resizeMode="cover"
  onError={(e) => {
    console.log('❌ Banner image error:', item.image, '→', getImageUrl(item.image));
  }}
/>

      {/* Gradient overlay for text readability */}
      {item.title && (
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.75)']}
          style={styles.bannerOverlay}
        >
          {item.subtitle && (
            <View style={styles.bannerTag}>
              <Text style={styles.bannerTagText}>{item.subtitle}</Text>
            </View>
          )}
          <Text style={styles.bannerTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.bannerCta}>
            <Text style={styles.bannerCtaText}>Explore</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.textWhite} />
          </View>
        </LinearGradient>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={banners}
        keyExtractor={(item) => item.id}
        renderItem={renderBanner}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={BANNER_WIDTH + 16}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / (BANNER_WIDTH + 16)
          );
          setCurrentIndex(index);
        }}
        getItemLayout={(_, index) => ({
          length: BANNER_WIDTH + 16,
          offset: (BANNER_WIDTH + 16) * index,
          index,
        })}
      />

      {/* Dots */}
      {banners.length > 1 && (
        <View style={styles.dots}>
          {banners.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  bannerWrapper: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 18,
    justifyContent: 'flex-end',
  },
  bannerTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    marginBottom: 8,
    backdropFilter: 'blur(10px)',
  },
  bannerTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textWhite,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -0.3,
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  bannerCtaText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textWhite,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
});
import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import colors from '../../utils/colors';
import { getInitials } from '../../utils/format';
import { getImageUrl } from '../../utils/image';

export default function Avatar({
  source,
  name = '',
  size = 'md',
  online = false,
  showRing = false,
  ringColors = null,
  style,
}) {
  const sizeConfig = {
    xs: { avatar: 28, fontSize: 11, dot: 8, borderWidth: 2 },
    sm: { avatar: 36, fontSize: 13, dot: 10, borderWidth: 2.5 },
    md: { avatar: 48, fontSize: 16, dot: 12, borderWidth: 3 },
    lg: { avatar: 64, fontSize: 22, dot: 14, borderWidth: 3.5 },
    xl: { avatar: 88, fontSize: 30, dot: 18, borderWidth: 4 },
    '2xl': { avatar: 120, fontSize: 42, dot: 22, borderWidth: 5 },
  };

  const config = sizeConfig[size] || sizeConfig.md;

  // ✅ Normalize URL
  const imageUrl = getImageUrl(source);
  const hasImage = !!imageUrl;

  const ringColor =
    Array.isArray(ringColors) && ringColors.length > 0
      ? ringColors[0]
      : '#E9D5FF';

  return (
    <View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.avatar,
          {
            width: config.avatar,
            height: config.avatar,
            borderRadius: config.avatar / 2,
            borderWidth: showRing ? config.borderWidth : 0,
            borderColor: ringColor,
            shadowColor: ringColor,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: showRing ? 0.5 : 0,
            shadowRadius: 10,
            elevation: showRing ? 6 : 0,
          },
        ]}
      >
        {hasImage ? (
          <Image
            source={{ uri: imageUrl }}
            style={[
              styles.image,
              {
                width: config.avatar,
                height: config.avatar,
                borderRadius: config.avatar / 2,
              },
            ]}
            onError={(e) => {
              console.log('❌ Avatar image error:', imageUrl);
            }}
          />
        ) : (
          <View
            style={[
              styles.placeholder,
              {
                width: config.avatar,
                height: config.avatar,
                borderRadius: config.avatar / 2,
              },
            ]}
          >
            <Text style={[styles.initials, { fontSize: config.fontSize }]}>
              {getInitials(name)}
            </Text>
          </View>
        )}
      </View>

      {online && (
        <View
          style={[
            styles.onlineDot,
            {
              width: config.dot,
              height: config.dot,
              borderRadius: config.dot / 2,
              borderWidth: 2,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative' },
  avatar: {
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
  },
  image: { resizeMode: 'cover' },
  placeholder: {
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: colors.primary, fontWeight: '700' },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: colors.online,
    borderColor: '#FFFFFF',
  },
});
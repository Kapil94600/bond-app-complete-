import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../../utils/colors';

const VARIANTS = {
  primary: { bg: colors.primaryBg, text: colors.primary },
  secondary: { bg: colors.secondaryBg, text: colors.secondary },
  success: { bg: colors.successBg, text: colors.success },
  warning: { bg: colors.warningBg, text: colors.warning },
  error: { bg: colors.errorBg, text: colors.error },
  info: { bg: colors.infoBg, text: colors.info },
  neutral: { bg: colors.backgroundSecondary, text: colors.textSecondary },
};

export default function Badge({
  label,
  variant = 'primary',
  size = 'md',
  dot = false,
  style,
}) {
  const variantStyle = VARIANTS[variant] || VARIANTS.primary;
  const sizeStyle = {
    sm: { paddingH: 6, paddingV: 2, fontSize: 10, dotSize: 5 },
    md: { paddingH: 10, paddingV: 4, fontSize: 12, dotSize: 6 },
    lg: { paddingH: 12, paddingV: 6, fontSize: 13, dotSize: 7 },
  }[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyle.bg,
          paddingHorizontal: sizeStyle.paddingH,
          paddingVertical: sizeStyle.paddingV,
        },
        style,
      ]}
    >
      {dot && (
        <View
          style={[
            styles.dot,
            {
              width: sizeStyle.dotSize,
              height: sizeStyle.dotSize,
              borderRadius: sizeStyle.dotSize / 2,
              backgroundColor: variantStyle.text,
            },
          ]}
        />
      )}
      <Text
        style={[
          styles.text,
          { color: variantStyle.text, fontSize: sizeStyle.fontSize },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  dot: {
    marginRight: 5,
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
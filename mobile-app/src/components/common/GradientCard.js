// ============================================
// Gradient Card — Reusable
// ============================================

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../../utils/colors';

export default function GradientCard({
  children,
  colors: gradientColors = colors.gradientPrimary,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
  onPress,
  style,
  contentStyle,
}) {
  const content = (
    <LinearGradient
      colors={gradientColors}
      start={start}
      end={end}
      style={[styles.container, style]}
    >
      <View style={contentStyle}>{children}</View>
    </LinearGradient>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: 'hidden',
  },
});
import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../utils/colors';

export default function Card({
  children,
  onPress,
  style,
  padding = 16,
  elevated = true,
  rounded = 20,
}) {
  const cardStyle = [
    styles.card,
    {
      padding,
      borderRadius: rounded,
      shadowOpacity: elevated ? 0.08 : 0,
      elevation: elevated ? 3 : 0,
    },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
});
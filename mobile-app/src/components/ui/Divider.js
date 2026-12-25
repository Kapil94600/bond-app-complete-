import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../../utils/colors';

export default function Divider({
  label = null,
  spacing = 16,
  color = colors.border,
  style,
}) {
  if (label) {
    return (
      <View style={[styles.labelContainer, { marginVertical: spacing }, style]}>
        <View style={[styles.line, { backgroundColor: color }]} />
        <Text style={styles.labelText}>{label}</Text>
        <View style={[styles.line, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.divider,
        { backgroundColor: color, marginVertical: spacing },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    width: '100%',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    flex: 1,
    height: 1,
  },
  labelText: {
    marginHorizontal: 12,
    fontSize: 12,
    color: colors.textLight,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
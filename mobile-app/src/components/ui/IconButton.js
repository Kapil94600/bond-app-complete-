import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../utils/colors';

export default function IconButton({
  icon,
  onPress,
  size = 'md',
  variant = 'ghost',
  color = null,
  disabled = false,
  style,
}) {
  const sizeConfig = {
    sm: { button: 32, icon: 16 },
    md: { button: 40, icon: 20 },
    lg: { button: 48, icon: 24 },
    xl: { button: 56, icon: 28 },
  };
  const config = sizeConfig[size] || sizeConfig.md;

  const variantConfig = {
    ghost: { bg: colors.transparent, iconColor: color || colors.text },
    filled: { bg: colors.backgroundSecondary, iconColor: color || colors.text },
    primary: { bg: colors.primaryBg, iconColor: color || colors.primary },
    danger: { bg: colors.errorBg, iconColor: color || colors.error },
  };
  const vConfig = variantConfig[variant] || variantConfig.ghost;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[
        styles.button,
        {
          width: config.button,
          height: config.button,
          borderRadius: config.button / 2,
          backgroundColor: vConfig.bg,
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      <Ionicons name={icon} size={config.icon} color={vConfig.iconColor} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
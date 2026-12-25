import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../utils/colors';

export default function Button({
  title,
  onPress,
  variant = 'primary', // primary | secondary | outline | ghost | danger
  size = 'md', // sm | md | lg
  icon = null,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) {
  const isDisabled = disabled || loading;

  // ============================================
  // Size Config
  // ============================================
  const sizeConfig = {
    sm: { height: 40, paddingHorizontal: 16, fontSize: 13, iconSize: 16 },
    md: { height: 52, paddingHorizontal: 24, fontSize: 15, iconSize: 20 },
    lg: { height: 58, paddingHorizontal: 32, fontSize: 17, iconSize: 22 },
  };
  const config = sizeConfig[size];

  // ============================================
  // Content
  // ============================================
  const renderContent = (textColor) => (
    <View style={styles.contentRow}>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={config.iconSize}
              color={textColor}
              style={styles.iconLeft}
            />
          )}
          <Text
            style={[
              styles.text,
              { fontSize: config.fontSize, color: textColor },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={config.iconSize}
              color={textColor}
              style={styles.iconRight}
            />
          )}
        </>
      )}
    </View>
  );

  // ============================================
  // Primary Button (with gradient)
  // ============================================
  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[
          fullWidth && styles.fullWidth,
          isDisabled && styles.disabled,
          style,
        ]}
      >
        <LinearGradient
          colors={colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.button,
            {
              height: config.height,
              paddingHorizontal: config.paddingHorizontal,
            },
          ]}
        >
          {renderContent(colors.textWhite)}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // ============================================
  // Other Variants
  // ============================================
  const variantStyles = {
    secondary: {
      bg: colors.secondary,
      border: colors.secondary,
      text: colors.textWhite,
    },
    outline: {
      bg: colors.transparent,
      border: colors.primary,
      text: colors.primary,
    },
    ghost: {
      bg: colors.transparent,
      border: colors.transparent,
      text: colors.primary,
    },
    danger: {
      bg: colors.error,
      border: colors.error,
      text: colors.textWhite,
    },
  };
  const vStyle = variantStyles[variant] || variantStyles.secondary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      style={[
        styles.button,
        {
          height: config.height,
          paddingHorizontal: config.paddingHorizontal,
          backgroundColor: vStyle.bg,
          borderWidth: 1.5,
          borderColor: vStyle.border,
        },
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {renderContent(vStyle.text)}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
});
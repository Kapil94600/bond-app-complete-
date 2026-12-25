// ============================================
// Reusable Page Header
// ============================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../utils/colors';

export default function PageHeader({
  title,
  subtitle,
  showBack = true,
  onBackPress,
  rightIcon,
  onRightPress,
  rightIcon2,
  onRightPress2,
  centerTitle = false,
}) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) onBackPress();
    else router.back();
  };

  return (
    <View style={styles.header}>
      {/* Left */}
      <View style={styles.left}>
        {showBack && (
          <TouchableOpacity onPress={handleBack} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
        )}
        {!showBack && <View style={{ width: 42 }} />}
      </View>

      {/* Center */}
      <View style={[styles.center, centerTitle && styles.centerCentered]}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right */}
      <View style={styles.right}>
        {rightIcon && (
          <TouchableOpacity onPress={onRightPress} style={styles.iconBtn}>
            <Ionicons name={rightIcon} size={22} color={colors.text} />
          </TouchableOpacity>
        )}
        {rightIcon2 && (
          <TouchableOpacity onPress={onRightPress2} style={styles.iconBtn}>
            <Ionicons name={rightIcon2} size={22} color={colors.text} />
          </TouchableOpacity>
        )}
        {!rightIcon && !rightIcon2 && <View style={{ width: 42 }} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
  },
  center: {
    flex: 1,
    alignItems: 'flex-start',
    paddingHorizontal: 4,
  },
  centerCentered: {
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    minWidth: 80,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 1,
  },
});
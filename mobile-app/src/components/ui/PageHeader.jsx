// ============================================
// PageHeader — Universal Gradient Header
// Dark Purple Gradient (Original Vibe theme)
// Use on EVERY page
// ============================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  rightComponent,
  children,
}) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) onBackPress();
    else router.back();
  };

  return (
    <LinearGradient
      colors={colors.gradientHeader}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientWrapper}
    >
      <SafeAreaView edges={['top']}>
        <View style={styles.header}>
          {/* ─── LEFT ─── */}
          <View style={styles.side}>
            {showBack ? (
              <TouchableOpacity
                onPress={handleBack}
                style={styles.iconBtn}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name="arrow-back"
                  size={22}
                  color={colors.textWhite}
                />
              </TouchableOpacity>
            ) : (
              <View style={styles.iconBtnPlaceholder} />
            )}
          </View>

          {/* ─── CENTER ─── */}
          <View style={styles.center}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          {/* ─── RIGHT ─── */}
          <View style={[styles.side, styles.sideRight]}>
            {rightComponent ? (
              rightComponent
            ) : (
              <>
                {rightIcon ? (
                  <TouchableOpacity
                    onPress={onRightPress}
                    style={styles.iconBtn}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons
                      name={rightIcon}
                      size={22}
                      color={colors.textWhite}
                    />
                  </TouchableOpacity>
                ) : null}
                {rightIcon2 ? (
                  <TouchableOpacity
                    onPress={onRightPress2}
                    style={styles.iconBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={rightIcon2}
                      size={22}
                      color={colors.textWhite}
                    />
                  </TouchableOpacity>
                ) : null}
                {!rightIcon && !rightIcon2 ? (
                  <View style={styles.iconBtnPlaceholder} />
                ) : null}
              </>
            )}
          </View>
        </View>

        {/* Optional children (e.g. search bar inside header) */}
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientWrapper: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 60,
  },
  side: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 44,
  },
  sideRight: {
    justifyContent: 'flex-end',
    gap: 4,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  iconBtnPlaceholder: {
    width: 44,
    height: 44,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textWhite,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
});
// ============================================
// UserMenuOverlay — Vibe Side Menu (Balanced + Colorful Icons)
// Bigger image, bigger fonts, colored icons per section
// ============================================

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import useUIStore from '../store/uiStore';
import colors from '../utils/colors';
import { formatNumber } from '../utils/format';

const { width } = Dimensions.get('window');
const MENU_WIDTH = Math.min(width * 0.75, 275);

export default function UserMenuOverlay({ visible, onClose }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { unreadCount } = useChatStore();
  const { notificationCount } = useUIStore();

  const [loggingOut, setLoggingOut] = useState(false);

  const userName = user?.name || 'User';
  const profileImage = user?.profileImage || null;

  const go = (path) => {
    onClose();
    setTimeout(() => router.push(path), 200);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    onClose();
    router.replace('/(auth)/login');
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      {/* Backdrop */}
      <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      <TouchableOpacity
        style={styles.background}
        activeOpacity={1}
        onPress={onClose}
      />

      {/* Menu Panel */}
      <View style={styles.menuContainer}>
        {/* ═══ HEADER ═══ */}
        <LinearGradient
          colors={colors.gradientHeader}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          {/* 3-line menu icon (top-right) */}
          <TouchableOpacity
            style={styles.menuIconBtn}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons name="menu" size={22} color="#fff" />
          </TouchableOpacity>

          {/* Profile — Vertical Centered */}
          <View style={styles.profileSection}>
            <View style={styles.imageWrapper}>
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.profilePlaceholder}>
                  <Text style={styles.profilePlaceholderText}>
                    {String(userName).charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.editBadge}
                onPress={() => go('/profile/edit')}
                activeOpacity={0.8}
              >
                <Ionicons name="camera" size={11} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.userInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.userName} numberOfLines={1}>
                  {userName}
                </Text>
                {user?.isVerified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color="#fff"
                  />
                )}
              </View>
              <Text style={styles.userPhone} numberOfLines={1}>
                +91 {user?.phone || '—'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* ═══ MENU LIST ═══ */}
        <ScrollView
          style={styles.menuScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuContent}
        >
          {/* ACCOUNT */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionHeader}>ACCOUNT</Text>
            <MenuItem
              icon="person-outline"
              label="Edit Profile"
              color={colors.info}
              bg={colors.infoBg}
              onPress={() => go('/profile/edit')}
            />
            <MenuItem
              icon="wallet-outline"
              label="Wallet"
              color={colors.warning}
              bg={colors.warningBg}
              badge={user?.coins > 0 ? formatNumber(user.coins) : null}
              onPress={() => go('/(tabs)/wallet')}
            />
            <MenuItem
              icon="time-outline"
              label="Transactions"
              color={colors.secondary}
              bg={colors.secondaryBg}
              onPress={() => go('/wallet/transactions')}
            />
            <MenuItem
              icon="heart-outline"
              label="My Favorites"
              color={colors.primary}
              bg={colors.primaryBg}
              onPress={() => go('/favorites')}
            />
          </View>

          {/* EXPLORE */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionHeader}>EXPLORE</Text>
            <MenuItem
              icon="search-outline"
              label="Search People"
              color={colors.info}
              bg={colors.infoBg}
              onPress={() => go('/search')}
            />
            <MenuItem
              icon="sparkles-outline"
              label="Discover"
              color={colors.secondary}
              bg={colors.secondaryBg}
              onPress={() => go('/discover')}
            />
            <MenuItem
              icon="gift-outline"
              label="Gifts"
              color={colors.warning}
              bg={colors.warningBg}
              onPress={() => go('/gifts')}
            />
            <MenuItem
              icon="crown-outline"
              label="Subscription"
              color={colors.gold}
              bg={colors.goldBg}
              onPress={() => go('/subscription')}
            />
            <MenuItem
              icon="share-social-outline"
              label="Refer & Earn"
              color={colors.success}
              bg={colors.successBg}
              onPress={() => go('/referral')}
            />
          </View>

          {/* MORE */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionHeader}>MORE</Text>
            <MenuItem
              icon="notifications-outline"
              label="Notifications"
              color={colors.warning}
              bg={colors.warningBg}
              badge={
                notificationCount > 0 ? String(notificationCount) : null
              }
              onPress={() => go('/notifications')}
            />
            <MenuItem
              icon="chatbubbles-outline"
              label="Chats"
              color={colors.primary}
              bg={colors.primaryBg}
              badge={unreadCount > 0 ? String(unreadCount) : null}
              onPress={() => go('/(tabs)/chats')}
            />
            <MenuItem
              icon="ban-outline"
              label="Blocked Users"
              color={colors.error}
              bg={colors.errorBg}
              onPress={() => go('/blocked')}
            />
            <MenuItem
              icon="settings-outline"
              label="Settings"
              color={colors.textSecondary}
              bg={colors.backgroundSecondary}
              onPress={() => go('/settings')}
            />
            <MenuItem
              icon="help-circle-outline"
              label="Help & Support"
              color={colors.info}
              bg={colors.infoBg}
              onPress={() => go('/support')}
            />
          </View>

          {/* Logout */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
            disabled={loggingOut}
          >
            <Ionicons
              name="log-out-outline"
              size={19}
              color={colors.primary}
            />
            <Text style={styles.logoutText}>
              {loggingOut ? 'Logging out...' : 'Logout'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>Version 1.0.0</Text>
        </ScrollView>
      </View>
    </View>
  );
}

// ═══ MenuItem ═══
function MenuItem({ icon, label, onPress, badge, color, bg }) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIconWrapper, { backgroundColor: bg }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text style={styles.menuItemText}>{label}</Text>
      </View>

      <View style={styles.menuItemRight}>
        {badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
        <Ionicons
          name="chevron-forward"
          size={15}
          color={colors.textLight}
        />
      </View>
    </TouchableOpacity>
  );
}

// ═══ Styles ═══
const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },

  // ═══ MENU PANEL ═══
  menuContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: MENU_WIDTH, // 275px
    height: '100%',
    backgroundColor: colors.background,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },

  // ═══ HEADER ═══
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 52 : 40,
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderBottomRightRadius: 24,
  },

  // Menu icon (top-right)
  menuIconBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 48 : 36,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    zIndex: 10,
  },

  // ─── Profile Section ───
  profileSection: {
    alignItems: 'center',
    marginTop: 22,
    gap: 12,
  },
  imageWrapper: {
    position: 'relative',
    width: 76, // ⬅️ 60 → 76 (bada)
    height: 76,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profilePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  profilePlaceholderText: {
    fontSize: 32, // ⬅️ 24 → 32
    fontWeight: '800',
    color: '#fff',
  },
  editBadge: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    width: 24, // ⬅️ 20 → 24
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },

  // ─── User Info ───
  userInfo: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  userName: {
    color: '#fff',
    fontSize: 17, // ⬅️ 15 → 17 (bada)
    fontWeight: '800',
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  userPhone: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12.5, // ⬅️ 11 → 12.5
    fontWeight: '500',
    textAlign: 'center',
  },

  // ═══ MENU SCROLL ═══
  menuScroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  menuContent: {
    paddingVertical: 6,
    paddingBottom: 32,
  },
  menuSection: {
    marginBottom: 4,
  },
  sectionHeader: {
    fontSize: 10.5, // ⬅️ 9 → 10.5
    fontWeight: '800',
    color: colors.textLight,
    letterSpacing: 0.9,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    textTransform: 'uppercase',
  },

  // ─── Menu Item ───
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIconWrapper: {
    width: 38, // ⬅️ 30 → 38 (bada)
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 15, // ⬅️ 13 → 15 (bada)
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.primary,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // ─── Logout ───
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 13,
    borderRadius: 14,
    gap: 7,
    backgroundColor: colors.primaryBg,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  logoutText: {
    fontSize: 15, // ⬅️ 13 → 15
    fontWeight: '700',
    color: colors.primary,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 10,
    color: colors.textLight,
    marginBottom: 16,
    fontWeight: '500',
  },
});
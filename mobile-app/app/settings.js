// ============================================
// Settings Screen
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../src/components/common/AppHeader';
import { Avatar, Divider, Button } from '../src/components/ui';
import useAuthStore from '../src/store/authStore';
import userService from '../src/services/user.service';
import colors from '../src/utils/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const [settings, setSettings] = useState({
    notifications: {
      chat: user?.settings?.notifications?.chat ?? true,
      calls: user?.settings?.notifications?.calls ?? true,
      coins: user?.settings?.notifications?.coins ?? true,
      system: user?.settings?.notifications?.system ?? true,
    },
    privacy: {
      showOnline: user?.settings?.privacy?.showOnline ?? true,
      showLastSeen: user?.settings?.privacy?.showLastSeen ?? true,
      allowCalls: user?.settings?.privacy?.allowCalls ?? true,
      allowMessages: user?.settings?.privacy?.allowMessages ?? true,
    },
  });

  const updateSetting = async (category, key, value) => {
    const newSettings = {
      ...settings,
      [category]: { ...settings[category], [key]: value },
    };
    setSettings(newSettings);

    try {
      await userService.updateSettings({
        [category]: newSettings[category],
      });
    } catch (error) {
      console.error('Update settings error:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteAccount();
              await logout();
              router.replace('/(auth)/login');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete account');
            }
          },
        },
      ]
    );
  };

  const SettingRow = ({ icon, label, value, onToggle }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={20} color={colors.textSecondary} />
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );

  const MenuRow = ({ icon, label, onPress, color = colors.text }) => (
    <TouchableOpacity
      onPress={onPress}
      style={styles.menuRow}
      activeOpacity={0.7}
    >
      <View style={styles.menuLeft}>
        <View style={styles.menuIcon}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={[styles.menuLabel, { color }]}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Settings" showBack />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <Avatar
            source={user?.profileImage}
            name={user?.name}
            size="xl"
            showRing
          />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profilePhone}>+91 {user?.phone}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.sectionCard}>
            <SettingRow
              icon="chatbubble-outline"
              label="Chat messages"
              value={settings.notifications.chat}
              onToggle={(v) => updateSetting('notifications', 'chat', v)}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="call-outline"
              label="Calls"
              value={settings.notifications.calls}
              onToggle={(v) => updateSetting('notifications', 'calls', v)}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="diamond-outline"
              label="Coins & transactions"
              value={settings.notifications.coins}
              onToggle={(v) => updateSetting('notifications', 'coins', v)}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="megaphone-outline"
              label="System updates"
              value={settings.notifications.system}
              onToggle={(v) => updateSetting('notifications', 'system', v)}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <View style={styles.sectionCard}>
            <SettingRow
              icon="eye-outline"
              label="Show online status"
              value={settings.privacy.showOnline}
              onToggle={(v) => updateSetting('privacy', 'showOnline', v)}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="time-outline"
              label="Show last seen"
              value={settings.privacy.showLastSeen}
              onToggle={(v) => updateSetting('privacy', 'showLastSeen', v)}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="call-outline"
              label="Allow calls"
              value={settings.privacy.allowCalls}
              onToggle={(v) => updateSetting('privacy', 'allowCalls', v)}
            />
            <Divider spacing={0} />
            <SettingRow
              icon="chatbubble-outline"
              label="Allow messages"
              value={settings.privacy.allowMessages}
              onToggle={(v) => updateSetting('privacy', 'allowMessages', v)}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More</Text>
          <View style={styles.sectionCard}>
            <MenuRow
              icon="person-outline"
              label="Edit Profile"
              onPress={() => router.push('/profile/edit')}
            />
            <Divider spacing={0} />
            <MenuRow
              icon="notifications-outline"
              label="Notifications"
              onPress={() => router.push('/notifications')}
            />
            <Divider spacing={0} />
            <MenuRow
  icon="shield-checkmark-outline"
  label="Privacy Policy"
  onPress={() => router.push('/privacy')}
/>
<Divider spacing={0} />
<MenuRow
  icon="document-text-outline"
  label="Terms & Conditions"
  onPress={() => router.push('/terms')}
/>
<Divider spacing={0} />
<MenuRow
  icon="help-circle-outline"
  label="Help & Support"
  onPress={() => router.push('/support')}
/>
            <Divider spacing={0} />
            <MenuRow
              icon="document-text-outline"
              label="Terms & Privacy"
              onPress={() => {}}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Button
            title="Logout"
            variant="outline"
            icon="log-out-outline"
            onPress={handleLogout}
            fullWidth
          />
        </View>

        <TouchableOpacity
          onPress={handleDeleteAccount}
          style={styles.deleteBtn}
        >
          <Ionicons name="trash-outline" size={16} color={colors.error} />
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 24,
  },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: 18, fontWeight: '800', color: colors.text },
  profilePhone: { fontSize: 13, color: colors.textSecondary },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  sectionCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: 14, fontWeight: '600' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    marginHorizontal: 20,
  },
  deleteText: { fontSize: 14, fontWeight: '700', color: colors.error },
});
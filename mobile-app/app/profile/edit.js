// ============================================
// Edit Profile Screen — Fixed (Empty Fields Skip)
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import AppHeader from '../../src/components/common/AppHeader';
import { Avatar, Input, Button } from '../../src/components/ui';
import useAuthStore from '../../src/store/authStore';
import userService from '../../src/services/user.service';
import uploadService from '../../src/services/upload.service';
import api from '../../src/services/api';
import colors from '../../src/utils/colors';
import { validateName, validateEmail } from '../../src/utils/validation';

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    city: user?.city || '',
    profileImage: user?.profileImage || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  // ─── Handle input change ───
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  // ============================================
  // Pick Image
  // ============================================
  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow access to your photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadImage(result.assets[0]);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // ============================================
  // Upload Image — Using uploadService
  // ============================================
  const uploadImage = async (asset) => {
    setUploading(true);
    try {
      const result = await uploadService.uploadProfileImage({
        uri: asset.uri,
        mimeType: asset.mimeType || 'image/jpeg',
        fileName: asset.fileName || 'profile.jpg',
      });

      // uploadService returns { url, ... }
      const imageUrl = result?.url;
      if (imageUrl) {
        // If relative, make full URL
        const fullUrl = imageUrl.startsWith('http')
          ? imageUrl
          : `${api.defaults.baseURL.replace('/api', '')}${imageUrl}`;

        setForm((prev) => ({ ...prev, profileImage: fullUrl }));
      }
    } catch (error) {
      console.error('Upload failed:', error);
      Alert.alert(
        'Upload failed',
        error.response?.data?.message || 'Try again'
      );
    } finally {
      setUploading(false);
    }
  };

  // ============================================
  // ✅ Save — Build clean payload (skip empty)
  // ============================================
  const handleSave = async () => {
    // ─── Validate name ───
    const nameError = validateName(form.name);
    if (nameError) {
      setErrors({ name: nameError });
      return;
    }

    // ─── Validate email (optional) ───
    const emailError = validateEmail(form.email);
    if (emailError) {
      setErrors({ email: emailError });
      return;
    }

    setSaving(true);
    try {
      // ✅ Build payload — ONLY non-empty fields
      const payload = {
        name: form.name.trim(),
      };

      if (form.email && form.email.trim()) {
        payload.email = form.email.trim();
      }

      if (form.bio && form.bio.trim()) {
        payload.bio = form.bio.trim();
      }

      if (form.city && form.city.trim()) {
        payload.city = form.city.trim();
      }

      if (form.profileImage && form.profileImage.trim()) {
        payload.profileImage = form.profileImage.trim();
      }

      console.log('📤 Update payload:', payload);

      const res = await userService.updateProfile(payload);

      // Update local store
      if (res?.data) {
        await updateUser(res.data);
      }

      Alert.alert('Success', 'Profile updated', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('❌ Update error:', error.response?.data);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to update profile'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Edit Profile" showBack />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ═══ Avatar ═══ */}
          <View style={styles.avatarSection}>
            <TouchableOpacity
              onPress={handlePickImage}
              activeOpacity={0.8}
              disabled={uploading}
            >
              <Avatar
                source={form.profileImage}
                name={form.name}
                size="2xl"
                showRing
              />
              <View style={styles.editIcon}>
                <Ionicons
                  name={uploading ? 'hourglass' : 'camera'}
                  size={16}
                  color={colors.textWhite}
                />
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>
              {uploading ? 'Uploading...' : 'Tap to change photo'}
            </Text>
          </View>

          {/* ═══ Form ═══ */}
          <View style={styles.form}>
            <Input
              label="Name"
              value={form.name}
              onChangeText={(v) => handleChange('name', v)}
              placeholder="Your name"
              icon="person-outline"
              error={errors.name}
              maxLength={50}
            />

            <Input
              label="Email"
              value={form.email}
              onChangeText={(v) => handleChange('email', v)}
              placeholder="your@email.com"
              icon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <Input
              label="City"
              value={form.city}
              onChangeText={(v) => handleChange('city', v)}
              placeholder="Your city"
              icon="location-outline"
              maxLength={50}
            />

            <Input
              label="Bio"
              value={form.bio}
              onChangeText={(v) => handleChange('bio', v)}
              placeholder="Tell us about yourself..."
              multiline
              numberOfLines={4}
              maxLength={500}
            />

            <Text style={styles.charCount}>{form.bio.length}/500</Text>
          </View>

          <Button
            title="Save Changes"
            onPress={handleSave}
            loading={saving}
            disabled={uploading}
            fullWidth
            size="lg"
          />

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 32 },
  editIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  avatarHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 12,
    fontWeight: '500',
  },
  form: { marginBottom: 16 },
  charCount: {
    fontSize: 11,
    color: colors.textLight,
    textAlign: 'right',
    marginTop: -8,
    marginBottom: 16,
  },
});
// ============================================
// Media Picker Modal
// ============================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../utils/colors';

export default function MediaPicker({ visible, onClose, onSelect }) {
  const options = [
    {
      id: 'camera',
      icon: 'camera',
      label: 'Camera',
      color: colors.primary,
      onPress: () => onSelect('camera'),
    },
    {
      id: 'gallery',
      icon: 'image',
      label: 'Gallery',
      color: colors.secondary,
      onPress: () => onSelect('gallery'),
    },
    {
      id: 'video',
      icon: 'videocam',
      label: 'Video',
      color: colors.info,
      onPress: () => onSelect('video'),
    },
    {
      id: 'file',
      icon: 'document',
      label: 'Document',
      color: colors.warning,
      onPress: () => onSelect('file'),
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
              <View style={styles.handle} />

              <Text style={styles.title}>Send Media</Text>
              <Text style={styles.subtitle}>Choose what to share</Text>

              <View style={styles.grid}>
                {options.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => {
                      onClose();
                      opt.onPress();
                    }}
                    style={styles.option}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.optionIcon,
                        { backgroundColor: opt.color + '15' },
                      ]}
                    >
                      <Ionicons name={opt.icon} size={26} color={opt.color} />
                    </View>
                    <Text style={styles.optionLabel}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  option: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 16,
    gap: 10,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
});
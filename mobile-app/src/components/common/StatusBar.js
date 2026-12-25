// ============================================
// App Status Bar — Auto theme aware
// ============================================

import React from 'react';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import useUIStore from '../../store/uiStore';

export default function StatusBar({ style = 'auto' }) {
  const { theme } = useUIStore();

  return (
    <ExpoStatusBar
      style={style === 'auto' ? (theme === 'dark' ? 'light' : 'dark') : style}
      translucent
    />
  );
}
import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../utils/colors';

export default function ScreenWrapper({
  children,
  scroll = false,
  padding = 20,
  backgroundColor = colors.background,
  statusBarStyle = 'dark-content',
  keyboardAvoiding = false,
  edges = ['top', 'bottom'],
  style,
  contentContainerStyle,
}) {
  const content = (
    <View
      style={[
        styles.content,
        padding && { paddingHorizontal: padding },
        style,
      ]}
    >
      {children}
    </View>
  );

  const inner = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {content}
    </ScrollView>
  ) : (
    content
  );

  const wrapped = keyboardAvoiding ? (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      {inner}
    </KeyboardAvoidingView>
  ) : (
    inner
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safeArea, { backgroundColor }]}
    >
      <StatusBar barStyle={statusBarStyle} backgroundColor={backgroundColor} />
      {wrapped}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
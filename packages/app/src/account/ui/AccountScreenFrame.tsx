import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useColors } from '../../ui';

/**
 * The page of an account screen: a column that scrolls (the keyboard and a large text size both make a form
 * taller than the screen), keeps a pressed field in view, and does not stretch across a tablet.
 */
export function AccountScreenFrame({ children }: PropsWithChildren) {
  const colors = useColors();
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, padding: 24, alignItems: 'center' },
  column: { width: '100%', maxWidth: 480, gap: 16 },
});

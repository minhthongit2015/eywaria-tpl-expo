import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColor } from './useThemeColor';

export function ScreenContainer({ children }: PropsWithChildren) {
  const background = useThemeColor('background');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: background }]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
});

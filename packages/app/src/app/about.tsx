import { StyleSheet, Text } from 'react-native';
import { ScreenContainer, useThemeColor } from '../ui';

export default function AboutScreen() {
  const text = useThemeColor('text');
  const muted = useThemeColor('muted');

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: text }]}>About</Text>
      <Text style={[styles.body, { color: muted }]}>
        Built with Expo, Expo Router, and the New Architecture (JSI, Fabric, TurboModules) on
        Hermes.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700' },
  body: { fontSize: 16, marginTop: 8, lineHeight: 22 },
});

import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { ScreenContainer, useThemeColor } from '../ui';

export default function HomeScreen() {
  const text = useThemeColor('text');
  const muted = useThemeColor('muted');
  const tint = useThemeColor('tint');

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: text }]}>Mobile Cross Platform App</Text>
      <Text style={[styles.subtitle, { color: muted }]}>React Native + Expo Router</Text>
      <Link href="/about" style={[styles.link, { color: tint }]}>
        Go to About
      </Link>
      <Link href="/preferences" style={[styles.link, { color: tint }]}>
        Go to Preferences
      </Link>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 16, marginTop: 8 },
  link: { marginTop: 24, fontSize: 16, fontWeight: '600' },
});

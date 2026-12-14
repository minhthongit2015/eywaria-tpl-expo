import { Pressable, StyleSheet, Text } from 'react-native';
import { ScreenContainer, useThemeColor } from '../ui';
import { PREFERRED_NAME_KEY, usePersistedState } from '@eywaria-tpl-expo/core';

const NAMES = ['Ada', 'Grace', 'Margaret'];

/**
 * Example screen demonstrating local persistence with AsyncStorage via the
 * `usePersistedState` hook. Delete this file together with
 * `packages/core/src/usePersistedState.ts` if the template doesn't need it.
 */
export default function PreferencesScreen() {
  const text = useThemeColor('text');
  const muted = useThemeColor('muted');
  const tint = useThemeColor('tint');
  const [name, setName, { loading }] = usePersistedState(PREFERRED_NAME_KEY, NAMES[0]);

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: text }]}>Preferences</Text>
      <Text style={[styles.subtitle, { color: muted }]}>
        Saved to on-device storage with @react-native-async-storage/async-storage. Restart the app
        to see the choice persist.
      </Text>
      <Text style={[styles.current, { color: text }]}>
        {loading ? 'Loading…' : `Preferred name: ${name}`}
      </Text>
      {NAMES.map((candidate) => (
        <Pressable key={candidate} onPress={() => setName(candidate)} style={styles.option}>
          <Text style={[styles.optionText, { color: candidate === name ? tint : muted }]}>
            {candidate === name ? '● ' : '○ '}
            {candidate}
          </Text>
        </Pressable>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 16, marginTop: 8, lineHeight: 22 },
  current: { fontSize: 16, marginTop: 24, fontWeight: '600' },
  option: { marginTop: 12 },
  optionText: { fontSize: 16 },
});

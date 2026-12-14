import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../ui';

/** A wait with its words: a spinner alone says nothing to a screen reader, and nothing for how long. */
export function AccountProgress({ label }: { readonly label: string }) {
  const colors = useColors();
  return (
    <View accessible accessibilityLabel={label} accessibilityLiveRegion="polite" style={styles.row}>
      <ActivityIndicator color={colors.tint} />
      <Text style={[styles.text, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { fontSize: 16, flexShrink: 1 },
});

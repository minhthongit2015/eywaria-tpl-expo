import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../ui';

export interface AccountNoticeProps {
  readonly children: string;
  /** `error` is something that went wrong; `info` is a fact the person should know. */
  readonly tone?: 'error' | 'info';
}

/**
 * A short message set apart from the text around it, announced when it appears. Its meaning is never only its
 * colour: the border is on every side and an error says so in the words of its message.
 */
export function AccountNotice({ children, tone = 'info' }: AccountNoticeProps) {
  const colors = useColors();
  const accent = tone === 'error' ? colors.danger : colors.border;
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={[styles.box, { borderColor: accent, backgroundColor: colors.surface }]}
    >
      <Text style={[styles.text, { color: colors.text }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 8, padding: 12 },
  text: { fontSize: 16, lineHeight: 22 },
});

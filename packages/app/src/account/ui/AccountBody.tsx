import { StyleSheet, Text } from 'react-native';
import { useColors } from '../../ui';

export interface AccountBodyProps {
  readonly children: string;
  /** `muted` is secondary text; `strong` is the text itself. */
  readonly tone?: 'muted' | 'strong';
}

/** A paragraph of an account screen. */
export function AccountBody({ children, tone = 'muted' }: AccountBodyProps) {
  const colors = useColors();
  return (
    <Text style={[styles.body, { color: tone === 'muted' ? colors.muted : colors.text }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ body: { fontSize: 16, lineHeight: 22 } });

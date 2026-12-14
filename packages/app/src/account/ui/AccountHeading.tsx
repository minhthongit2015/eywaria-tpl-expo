import { StyleSheet, Text } from 'react-native';
import { useColors } from '../../ui';

export interface AccountHeadingProps {
  readonly children: string;
  /** `section` is a heading inside a screen; `screen` is the screen's own. */
  readonly level?: 'screen' | 'section';
}

/** A heading: announced as one, so a screen reader can jump between the sections of a screen. */
export function AccountHeading({ children, level = 'screen' }: AccountHeadingProps) {
  const colors = useColors();
  return (
    <Text
      accessibilityRole="header"
      style={[level === 'screen' ? styles.screen : styles.section, { color: colors.text }]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { fontSize: 24, fontWeight: '700' },
  section: { fontSize: 18, fontWeight: '600', marginTop: 8 },
});

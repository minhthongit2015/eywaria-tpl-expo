import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useColors } from '../../ui';
import { MIN_TARGET } from './MIN_TARGET';

export interface AccountButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  /** `primary` is the screen's one main action, `secondary` an outlined one, `link` an action that reads as text. */
  readonly variant?: 'primary' | 'secondary' | 'link';
  /** Working: the label stays (a screen reader says it), a spinner shows, and a second press does nothing. */
  readonly busy?: boolean;
  readonly disabled?: boolean;
  /** What a screen reader says instead of the label, when the label alone does not name the action. */
  readonly accessibilityLabel?: string;
}

/** A button of an account screen: at least 44 points high, its state told to a screen reader, never pressed twice at once. */
export function AccountButton(props: AccountButtonProps) {
  const { label, onPress, variant = 'primary', busy = false, disabled = false } = props;
  const colors = useColors();
  const inactive = disabled || busy;
  const textColor =
    variant === 'primary' ? colors.onTint : variant === 'link' ? colors.tint : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      hitSlop={variant === 'link' ? 8 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && { backgroundColor: colors.tint },
        variant === 'secondary' && { borderColor: colors.border, borderWidth: 1 },
        variant === 'link' && styles.link,
        inactive && styles.inactive,
        pressed && styles.pressed,
      ]}
    >
      {busy ? <ActivityIndicator color={textColor} /> : null}
      <Text style={[styles.label, { color: textColor }, variant === 'link' && styles.linkLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TARGET,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  link: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  inactive: { opacity: 0.6 },
  pressed: { opacity: 0.8 },
  label: { fontSize: 16, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  linkLabel: { textDecorationLine: 'underline' },
});

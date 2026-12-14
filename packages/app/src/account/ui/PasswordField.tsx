import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { PasswordFieldLabels } from '../kit/prebuilt/auth/password/PasswordFieldLabels';
import { useColors } from '../../ui';
import { AccountField } from './AccountField';
import { MIN_TARGET } from './MIN_TARGET';

export interface PasswordFieldProps extends Omit<
  ComponentProps<typeof AccountField>,
  'secureTextEntry' | 'trailing' | 'autoCapitalize'
> {
  readonly toggleLabels: PasswordFieldLabels;
}

/** A password field whose value can be shown: hidden by default, and the toggle says in words what it will do. */
export function PasswordField({ toggleLabels, ...field }: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  const colors = useColors();
  const action = shown ? toggleLabels.hide : toggleLabels.show;
  return (
    <AccountField
      {...field}
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={!shown}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action}
          accessibilityState={{ checked: shown }}
          hitSlop={4}
          onPress={() => setShown((current) => !current)}
          style={styles.toggle}
        >
          <Text style={[styles.toggleText, { color: colors.tint }]}>{action}</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    minHeight: MIN_TARGET,
    minWidth: MIN_TARGET,
    maxWidth: 140,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  toggleText: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
});

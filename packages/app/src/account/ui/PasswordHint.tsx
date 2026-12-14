import { StyleSheet, Text } from 'react-native';
import { useColors } from '../../ui';
import { ACCOUNT_PASSWORD_MAX_LENGTH } from '../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MAX_LENGTH';
import { ACCOUNT_PASSWORD_MIN_LENGTH } from '../kit/prebuilt/auth/password/ACCOUNT_PASSWORD_MIN_LENGTH';
import type { PasswordHintLabels } from '../kit/prebuilt/auth/password/PasswordHintLabels';
import { passwordLengthStateOf } from '../kit/prebuilt/auth/password/passwordLengthStateOf';

export interface PasswordHintProps {
  readonly value: string;
  readonly labels: PasswordHintLabels;
}

/** How long the password is against how long it has to be, in words: the count is the hint, colour only repeats it. */
export function PasswordHint({ value, labels }: PasswordHintProps) {
  const colors = useColors();
  const length = Array.from(value).length;
  const state = passwordLengthStateOf(value);
  const text =
    state === 'empty'
      ? labels.empty
      : state === 'short'
        ? labels.short(length, ACCOUNT_PASSWORD_MIN_LENGTH - length)
        : state === 'ok'
          ? labels.ok(length)
          : labels.long(ACCOUNT_PASSWORD_MAX_LENGTH);
  return (
    <Text
      accessibilityLiveRegion={state === 'ok' || state === 'long' ? 'polite' : 'none'}
      style={[styles.hint, { color: state === 'long' ? colors.danger : colors.muted }]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({ hint: { fontSize: 14, lineHeight: 20 } });

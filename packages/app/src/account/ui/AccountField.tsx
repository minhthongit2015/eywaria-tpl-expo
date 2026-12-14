import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useColors } from '../../ui';
import { MIN_TARGET } from './MIN_TARGET';

export interface AccountFieldProps extends Pick<
  ComponentProps<typeof TextInput>,
  | 'autoCapitalize'
  | 'autoComplete'
  | 'autoCorrect'
  | 'keyboardType'
  | 'returnKeyType'
  | 'secureTextEntry'
  | 'textContentType'
  | 'onSubmitEditing'
  | 'editable'
> {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  /** The sentence that says what is wrong with the value; the field is marked invalid while it is set. */
  readonly error?: string | undefined;
  /** Placed after the input on its row (the show/hide button of a password). */
  readonly trailing?: ReactNode;
  /** Text under the field that is not an error. */
  readonly hint?: ReactNode;
}

/** A labelled text field: the label is visible and is the field's accessible name, the error is announced when it appears. */
export function AccountField(props: AccountFieldProps) {
  const { label, value, onChangeText, error, trailing, hint, ...input } = props;
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.row,
          {
            borderColor: error === undefined ? colors.border : colors.danger,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <TextInput
          {...input}
          accessibilityLabel={label}
          accessibilityHint={error}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={colors.muted}
          style={[styles.input, { color: colors.text }]}
        />
        {trailing}
      </View>
      {hint}
      {error === undefined ? null : (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: colors.danger }]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 16, fontWeight: '600' },
  row: {
    minHeight: MIN_TARGET,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: { flex: 1, minHeight: MIN_TARGET, paddingHorizontal: 12, fontSize: 16 },
  error: { fontSize: 14, lineHeight: 20 },
});

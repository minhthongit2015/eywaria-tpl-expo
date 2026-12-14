import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../ui';
import type { ErrorSummaryLabels } from '../kit/prebuilt/auth/feedback/ErrorSummaryLabels';

export interface ErrorSummaryProps {
  readonly labels: ErrorSummaryLabels;
  /** The sentences of the fields that are wrong, in the order of the form. */
  readonly fieldErrors?: readonly string[];
  /** The sentence for a failure that is no field's: the server refused, or could not be reached. */
  readonly failure?: string | undefined;
}

/**
 * What is wrong with a form, said once at its top and announced as a group: the field list for a form that did
 * not pass its own checks, the failure for one the server refused. Nothing is drawn when nothing is wrong.
 */
export function ErrorSummary({ labels, fieldErrors = [], failure }: ErrorSummaryProps) {
  const colors = useColors();
  if (fieldErrors.length === 0 && failure === undefined) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[styles.box, { borderColor: colors.danger, backgroundColor: colors.surface }]}
    >
      <Text accessibilityRole="header" style={[styles.heading, { color: colors.danger }]}>
        {failure === undefined ? labels.fieldsHeading : labels.failedHeading}
      </Text>
      {failure === undefined ? (
        fieldErrors.map((message) => (
          <Text key={message} style={[styles.line, { color: colors.text }]}>
            {message}
          </Text>
        ))
      ) : (
        <Text style={[styles.line, { color: colors.text }]}>{failure}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 8, padding: 12, gap: 4 },
  heading: { fontSize: 16, fontWeight: '700' },
  line: { fontSize: 16, lineHeight: 22 },
});

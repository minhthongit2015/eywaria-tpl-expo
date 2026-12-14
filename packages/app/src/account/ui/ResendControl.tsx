import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../ui';
import type { ResendControlLabels } from '../kit/prebuilt/auth/confirmation/ResendControlLabels';
import { AccountButton } from './AccountButton';

export interface ResendControlProps {
  readonly labels: ResendControlLabels;
  /** Asks the server to send the mail again; a refusal is a rejection. */
  readonly onResend: () => Promise<void>;
}

type Phase = 'idle' | 'sending' | 'sent' | 'failed';

/** "Send it again": works once at a time, and says what became of the last try. */
export function ResendControl({ labels, onResend }: ResendControlProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const busy = useRef(false);
  const colors = useColors();

  const resend = (): void => {
    if (busy.current) return;
    busy.current = true;
    setPhase('sending');
    onResend()
      .then(
        () => setPhase('sent'),
        () => setPhase('failed'),
      )
      .finally(() => {
        busy.current = false;
      });
  };

  return (
    <View style={styles.box}>
      <AccountButton
        variant="secondary"
        label={phase === 'sending' ? labels.sending : labels.action}
        busy={phase === 'sending'}
        onPress={resend}
      />
      {phase === 'sent' || phase === 'failed' ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.status, { color: phase === 'failed' ? colors.danger : colors.muted }]}
        >
          {phase === 'sent' ? labels.sent : labels.failed}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  status: { fontSize: 14, lineHeight: 20 },
});

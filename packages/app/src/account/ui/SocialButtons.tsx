import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../ui';
import type { SocialButtonsLabels } from '../kit/prebuilt/auth/social/SocialButtonsLabels';
import type { SocialIntent } from '../kit/prebuilt/auth/social/SocialIntent';
import type { SocialProviderId } from '../social/SocialProviderId';
import { AccountButton } from './AccountButton';

export interface SocialButtonsProps {
  readonly providers: readonly SocialProviderId[];
  readonly intent: SocialIntent;
  readonly labels: SocialButtonsLabels;
  /** Leaves for the provider; a refusal is a rejection, handed to `onError`. */
  readonly onChoose: (provider: SocialProviderId) => Promise<void>;
  readonly onError: (error: unknown) => void;
  readonly disabled?: boolean;
}

/** "Sign in with Google", one button for each service the server offers; nothing is drawn when it offers none. */
export function SocialButtons(props: SocialButtonsProps) {
  const { providers, intent, labels, onChoose, onError, disabled = false } = props;
  const [opening, setOpening] = useState<SocialProviderId | undefined>(undefined);
  const busy = useRef(false);
  const colors = useColors();
  if (providers.length === 0) return null;

  const choose = (provider: SocialProviderId): void => {
    if (busy.current) return;
    busy.current = true;
    setOpening(provider);
    onChoose(provider)
      .catch(onError)
      .finally(() => {
        busy.current = false;
        setOpening(undefined);
      });
  };

  return (
    <View accessibilityRole="none" accessibilityLabel={labels.groupLabel} style={styles.group}>
      <Text style={[styles.divider, { color: colors.muted }]}>{labels.divider}</Text>
      {providers.map((provider) => {
        const name = labels.providerName[provider];
        return (
          <AccountButton
            key={provider}
            variant="secondary"
            label={opening === provider ? labels.opening(name) : labels.action[intent](name)}
            busy={opening === provider}
            disabled={disabled || (opening !== undefined && opening !== provider)}
            onPress={() => choose(provider)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 12 },
  divider: { textAlign: 'center', fontSize: 14 },
});

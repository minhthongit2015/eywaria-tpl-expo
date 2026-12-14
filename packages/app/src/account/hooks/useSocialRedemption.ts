import type { SocialCallbackOutcome } from '@eywaria/eywaria-client-core';
import { useEffect, useRef, useState } from 'react';
import type { SocialAccountPort } from '../social/SocialAccountPort';
import type { SocialReturnKind } from '../social/SocialReturnKind';
import type { SocialRedemption } from './SocialRedemption';

export interface SocialRedemptionOptions {
  readonly port: SocialAccountPort;
  /** What the return carried; read only once `ready`. */
  readonly outcome: SocialCallbackOutcome | undefined;
  /** False until the link that brought the person back is known. */
  readonly ready: boolean;
  readonly sentenceOfReturn: (code: NonNullable<SocialCallbackOutcome['error']>) => string;
  readonly sentenceOfFailure: (error: unknown) => string | undefined;
  readonly onRedeemed: (kind: SocialReturnKind) => void;
}

/**
 * Spends the ticket a provider's return carried, once. The ticket is single-use, so a redraw never spends it
 * again; the flow it belongs to is read first so even a failure knows whether it was a sign-in or a link.
 */
export function useSocialRedemption(options: SocialRedemptionOptions): SocialRedemption {
  const [phase, setPhase] = useState<'redeeming' | 'failed'>('redeeming');
  const [failure, setFailure] = useState<string | undefined>(undefined);
  const [flow, setFlow] = useState<SocialReturnKind | undefined>(undefined);
  const started = useRef(false);
  const current = useRef(options);
  current.current = options;

  useEffect(() => {
    if (!options.ready || started.current) return;
    started.current = true;
    const { port, outcome, sentenceOfReturn, sentenceOfFailure, onRedeemed } = current.current;
    const ticket = outcome?.ticket;
    if (ticket === undefined) {
      setPhase('failed');
      if (outcome?.error !== undefined) setFailure(sentenceOfReturn(outcome.error));
      return;
    }
    // The binding is read before the ticket is spent (spending takes it), so a failure still knows its flow.
    port
      .pendingKind()
      .then(setFlow, () => undefined)
      .then(() => port.redeem(ticket))
      .then(onRedeemed, (error: unknown) => {
        setFailure(sentenceOfFailure(error));
        setPhase('failed');
      });
  }, [options.ready]);

  return { phase, failure, flow };
}

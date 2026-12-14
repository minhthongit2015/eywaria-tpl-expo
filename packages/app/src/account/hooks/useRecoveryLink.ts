import { describePasswordRecovery, type AnyEywariaClient } from '@eywaria/eywaria-client-core';
import { useMemo } from 'react';
import { isTransientFailure } from '../kit/account/errors/isTransientFailure';
import { useGuardedRead } from './useGuardedRead';

export type RecoveryLinkPhase = 'checking' | 'ready' | 'invalid' | 'unavailable';

export interface RecoveryLink {
  readonly phase: RecoveryLinkPhase;
  readonly maskedEmail: string | undefined;
  /** The token, only once the server said it is good: a form never submits a token nobody checked. */
  readonly token: string | undefined;
  readonly retry: () => void;
}

/** What the reset link a person opened is for, asked of the server before the form is drawn. */
export function useRecoveryLink(
  client: AnyEywariaClient,
  token: string | undefined,
  tokenKnown: boolean,
): RecoveryLink {
  const read = useMemo(
    () => (token === undefined ? undefined : () => describePasswordRecovery(client, token)),
    [client, token],
  );
  const answer = useGuardedRead<{ readonly maskedEmail?: string }, 'invalid' | 'unavailable'>({
    ready: tokenKnown,
    read,
    missing: 'invalid',
    onFailure: (error) => (isTransientFailure(error) ? 'unavailable' : 'invalid'),
  });
  return {
    phase: answer.phase,
    maskedEmail: answer.value?.maskedEmail,
    token: answer.phase === 'ready' ? token : undefined,
    retry: answer.retry,
  };
}

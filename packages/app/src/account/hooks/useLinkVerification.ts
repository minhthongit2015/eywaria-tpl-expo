import { verifyEmail, type AnyEywariaClient } from '@eywaria/eywaria-client-core';
import { useMemo } from 'react';
import { isTransientFailure } from '../kit/account/errors/isTransientFailure';
import { useGuardedRead } from './useGuardedRead';

export type LinkVerificationPhase = 'checking' | 'verified' | 'invalid' | 'unavailable';

export interface LinkVerification {
  readonly phase: LinkVerificationPhase;
  readonly email: string | undefined;
  readonly retry: () => void;
}

/** Spends a mailed link (verify an address, confirm a change of it) and says what became of it. */
export function useLinkVerification(
  client: AnyEywariaClient,
  token: string | undefined,
  tokenKnown: boolean,
): LinkVerification {
  const read = useMemo(
    () => (token === undefined ? undefined : () => verifyEmail(client, token)),
    [client, token],
  );
  const answer = useGuardedRead<{ readonly email?: string }, 'invalid' | 'unavailable'>({
    ready: tokenKnown,
    read,
    missing: 'invalid',
    onFailure: (error) => (isTransientFailure(error) ? 'unavailable' : 'invalid'),
  });
  return {
    phase: answer.phase === 'ready' ? 'verified' : answer.phase,
    email: answer.value?.email,
    retry: answer.retry,
  };
}

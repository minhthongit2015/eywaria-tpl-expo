import { getRegistrationAvailability, type AnyEywariaClient } from '@eywaria/eywaria-client-core';
import { useMemo } from 'react';
import { isTransientFailure } from '../kit/account/errors/isTransientFailure';
import { useGuardedRead } from './useGuardedRead';

export type RegistrationAvailabilityPhase = 'checking' | 'open' | 'closed' | 'unavailable';

export interface RegistrationAvailability {
  readonly phase: RegistrationAvailabilityPhase;
  readonly retry: () => void;
}

/**
 * Whether this app lets a person create an account, asked of the server once. A server that could not be reached
 * is `unavailable` (and offers a retry), never `closed`: nobody is told registration is shut because the
 * connection dropped. A refusal other than a lost connection reads as `closed`.
 */
export function useRegistrationAvailability(
  client: AnyEywariaClient,
  clientId: string,
): RegistrationAvailability {
  const read = useMemo(
    () => () => getRegistrationAvailability(client, { clientId }),
    [client, clientId],
  );
  const answer = useGuardedRead<{ readonly enabled: boolean }, 'closed' | 'unavailable'>({
    ready: true,
    read,
    missing: 'closed',
    onFailure: (error) => (isTransientFailure(error) ? 'unavailable' : 'closed'),
  });
  const phase: RegistrationAvailabilityPhase =
    answer.phase === 'ready' ? (answer.value?.enabled ? 'open' : 'closed') : answer.phase;
  return { phase, retry: answer.retry };
}

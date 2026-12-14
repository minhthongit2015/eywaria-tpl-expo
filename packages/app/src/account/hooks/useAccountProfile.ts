import {
  getAccountProfile,
  listLinkedIdentities,
  type AccountProfile,
  type AnyEywariaClient,
  type LinkedIdentity,
} from '@eywaria/eywaria-client-core';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AccountProfileState } from './AccountProfileState';
import { DEFAULT_PROFILE_WAIT_MS } from './DEFAULT_PROFILE_WAIT_MS';
import { withinWait } from './withinWait';

/**
 * Reads the signed-in account's profile and linked services when `signedIn` becomes true, and forgets them
 * when it becomes false. Only the latest read is kept, so a slow answer to an earlier read never overwrites a
 * later one, and the answer for an account that has since gone is dropped.
 */
export function useAccountProfile(
  client: AnyEywariaClient,
  signedIn: boolean,
  describeError: (error: unknown) => string,
  waitMs: number = DEFAULT_PROFILE_WAIT_MS,
): AccountProfileState {
  const [profile, setProfile] = useState<AccountProfile | undefined>(undefined);
  const [identities, setIdentities] = useState<readonly LinkedIdentity[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | undefined>(undefined);
  const latest = useRef(0);
  const describe = useRef(describeError);
  describe.current = describeError;

  const read = useCallback(
    (quiet: boolean): void => {
      latest.current += 1;
      const mine = latest.current;
      if (!quiet) {
        setLoading(true);
        setLoadError(undefined);
      }
      withinWait(
        Promise.all([getAccountProfile(client), listLinkedIdentities(client)]),
        waitMs,
      ).then(
        ([nextProfile, nextIdentities]) => {
          if (mine !== latest.current) return;
          setProfile(nextProfile);
          setIdentities(nextIdentities);
          if (!quiet) setLoading(false);
        },
        (error: unknown) => {
          if (mine !== latest.current || quiet) return;
          setLoadError(describe.current(error));
          setLoading(false);
        },
      );
    },
    [client, waitMs],
  );

  useEffect(() => {
    if (signedIn) read(false);
    else {
      latest.current += 1;
      setProfile(undefined);
      setIdentities([]);
      setLoading(false);
    }
    return () => {
      latest.current += 1;
    };
  }, [signedIn, read]);

  return {
    profile,
    identities,
    loading,
    loadError,
    reload: () => read(false),
    refresh: () => read(true),
    replaceProfile: setProfile,
    replaceIdentities: setIdentities,
  };
}

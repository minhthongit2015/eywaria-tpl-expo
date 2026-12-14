import type { AccountProfile, LinkedIdentity } from '@eywaria/eywaria-client-core';

/** The signed-in account's profile and linked services, as the profile screen draws them. */
export interface AccountProfileState {
  readonly profile: AccountProfile | undefined;
  readonly identities: readonly LinkedIdentity[];
  readonly loading: boolean;
  readonly loadError: string | undefined;
  /** Reads both again, showing the loading state. */
  readonly reload: () => void;
  /** Reads both again without a loading state: for after a change whose result is already on screen. */
  readonly refresh: () => void;
  readonly replaceProfile: (profile: AccountProfile) => void;
  readonly replaceIdentities: (identities: readonly LinkedIdentity[]) => void;
}

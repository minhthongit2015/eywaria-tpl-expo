import { readSocialCallback, type SocialCallbackOutcome } from '@eywaria/eywaria-client-core';

/** What a provider's return carried in its link fragment (a ticket, or an error code); `undefined` for a fragment that carries neither or is malformed. */
export function socialCallbackOf(fragment: string): SocialCallbackOutcome | undefined {
  try {
    return readSocialCallback(fragment);
  } catch {
    return undefined;
  }
}

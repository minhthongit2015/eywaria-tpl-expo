import type { SocialProviderId } from './SocialProviderId';

const KNOWN_PROVIDERS: Readonly<Record<SocialProviderId, true>> = { google: true, facebook: true };

/** Whether a provider id the server named is one the screens know how to name and draw. */
export function isSocialProviderId(id: string): id is SocialProviderId {
  return Object.prototype.hasOwnProperty.call(KNOWN_PROVIDERS, id);
}

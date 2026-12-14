import type { SocialReturnKind } from '../social/SocialReturnKind';

/** Where the spending of a provider's ticket stands. */
export interface SocialRedemption {
  readonly phase: 'redeeming' | 'failed';
  /** The sentence for why it failed; absent while it has not, and for a failure with nothing to say. */
  readonly failure: string | undefined;
  /** What the return was started for, known before the ticket is spent so a failure still says which flow failed. */
  readonly flow: SocialReturnKind | undefined;
}

import type { BrowserAccount } from '@eywaria/eywaria-client';
import type { NativeClientSnapshot } from '../client';
import type { NativeAccountStatus, NativeSessionPhase } from '../session';

/**
 * What the accounts controller holds at one moment: immutable, and a new object after a change of any piece -
 * the list, the default or active slot, the active client's state, another opened client's state, a saved sign-in
 * becoming pending or settled.
 */
export interface NativeAccountsSnapshot {
  /** Every remembered account, in the order they were first signed in. */
  readonly accounts: readonly BrowserAccount[];
  /** The slot the app is acting as, remembered or not (a fresh one is not, until it signs in). */
  readonly activeSlot: string;
  /** The slot the app opens on at launch. */
  readonly defaultSlot: string;
  /** What the app may show, from the active client and whether a saved sign-in is still to be tried. */
  readonly phase: NativeSessionPhase;
  /** The active client's state. */
  readonly active: NativeClientSnapshot;
  /** What this launch knows of one account's session; `unknown` for a slot not opened since the launch. */
  statusOf(slot: string): NativeAccountStatus;
  /** A saved sign-in is still to be tried for the active slot: `phase` stays `checking` while it is. */
  readonly resumptionPending: boolean;
}

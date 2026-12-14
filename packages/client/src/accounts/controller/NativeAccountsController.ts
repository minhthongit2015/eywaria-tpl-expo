import type { NativeAccountClient } from '../client';
import type { NativeAccountsSnapshot } from './NativeAccountsSnapshot';

/**
 * What an app may do with the set of accounts on this device.
 *
 * Reads are `getSnapshot()` and `subscribe`, the shape React's `useSyncExternalStore` takes; every write goes through a
 * method here rather than through storage, because switching account swaps the live client and the remembered list
 * together and neither may move on its own. There is no address bar on a device, so the active slot is held in
 * memory: the app opens on the stored default slot.
 */
export interface NativeAccountsController {
  /** Calls `listener` after every change of the snapshot; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
  getSnapshot(): NativeAccountsSnapshot;
  /** The client of the active slot (opened on demand): the same object until the active slot changes or its client is closed and made again. */
  activeClient(): NativeAccountClient;
  /**
   * Switches to a fresh, signed-out slot and returns it. Switching back to any remembered account abandons it (its
   * client is closed when nobody signed in under it).
   */
  addAccount(): string;
  /** A value that is not a slot is ignored. */
  switchAccount(slot: string): void;
  /** Makes the active account the one the app opens on. */
  setDefaultAccount(): void;
  /** Keeps the active session's subject as the active account's (what happens by itself when a session appears). */
  rememberActiveAccount(): void;
  /**
   * Reads the active account's profile again and keeps its display name (else email address) as the account's label. Call it
   * after the profile changed; a refused or failed read leaves the label as it was. The label is also read once, by
   * itself, when a session appears for an account with none.
   */
  refreshAccountLabel(): Promise<void>;
  /**
   * Ends the session of `slot` (default: the active account) on the server, then forgets it and closes its client; the app moves to
   * the next account when it was the active one. Rejects when the server could not be reached, and then forgets nothing, so
   * the same call is the retry. An account the server already answered as signed out has no session to end and asks for nothing.
   * Its saved sign-in is removed.
   */
  signOutAccount(slot?: string): Promise<void>;
  /**
   * Ends every remembered account's session on the server, each on its own, then returns to a signed-out default account.
   * Rejects with an `AccountSignOutFailure` naming the accounts that could not be ended; the others are already signed
   * out and forgotten, and calling it again retries only what is left.
   */
  signOutAllAccounts(): Promise<void>;
  /** Drops the active account and its client without telling the server about a session (it is already gone); its saved sign-in's family is ended. */
  forgetActiveAccount(): Promise<void>;
  /**
   * The install id for the slot (default: the active one), to name as `client.deviceId` in the slot's sign-in so the saved sign-in
   * can be issued. `undefined` without a store or when it cannot be settled.
   */
  deviceIdOf(slot?: string): Promise<string | undefined>;
  /**
   * The first session check of the active client. Call it when the active client first shows (and again whenever
   * `activeClient()` returns another object): the first answer is what moves `phase` off `checking`.
   */
  checkSession(): Promise<void>;
  /** Stops listening, closes every client and waits for the last write to storage. */
  dispose(): Promise<void>;
}

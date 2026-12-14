import type { NativeAccountsController, NativeSessionPhase } from '@eywaria-tpl-expo/client';
import type { FakeClientHost } from './FakeClientHost';
import type { MemoryKeyValueStore } from './MemoryKeyValueStore';

export interface MountedAccounts {
  readonly controller: NativeAccountsController;
  readonly host: FakeClientHost;
  /** The device store the accounts are kept in. */
  readonly store: MemoryKeyValueStore;
  /** Every phase the app's gate would have shown, in order, for whichever account was active (consecutive repeats dropped). */
  readonly phases: NativeSessionPhase[];
  /** How many snapshots were published after the controller was made. */
  published(): number;
  unmount(): Promise<void>;
}

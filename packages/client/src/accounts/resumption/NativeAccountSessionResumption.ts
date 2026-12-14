import type { AnyEywariaClient } from '@eywaria/eywaria-client';
import type { NativeAccountClient } from '../client';

/** What the accounts controller asks of the session resumption of its accounts. */
export interface NativeAccountSessionResumption {
  /**
   * Whether a saved sign-in has still to be tried for `slot`. It is `true` from the moment a slot is opened until the
   * attempt, or the decision that there is nothing to try, is over.
   */
  pending(slot: string): boolean;
  /**
   * Reports what the slot's client says of its session, each time it changes. A signed-out answer starts the one resume
   * of this signed-out episode; a session that is not the one a credential is known to belong to is given a credential.
   * Calling it again with what it was last told does nothing.
   */
  observe(
    slot: string,
    client: NativeAccountClient,
    subjectId: string | undefined,
    sessionKnown: boolean,
  ): void;
  /**
   * Removes the slot's stored credential. With `endServerSide` the server is asked to end its family first (best effort).
   * Never throws: leaving an account must not fail because a store or the network did.
   */
  forget(slot: string, client: AnyEywariaClient, endServerSide: boolean): Promise<void>;
  /**
   * The install's id for the slot, to name as `client.deviceId` in the slot's sign-in (the credential issued afterwards is
   * bound to it). Made and kept in the store on first use. Never rejects: `undefined` when it cannot be settled, which
   * leaves the person signed in without a saved sign-in.
   */
  deviceIdOf(slot: string): Promise<string | undefined>;
  /** Drops what is known of a slot whose client is closed. */
  release(slot: string): void;
}

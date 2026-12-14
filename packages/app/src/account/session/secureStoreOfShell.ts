import type { SessionResumptionStore } from '@eywaria/eywaria-client';
import { NoSecureStoreSuppliedError } from './NoSecureStoreSuppliedError';

const STORE_OF_DEVICE = 'the iOS Keychain and the Android Keystore (for example expo-secure-store)';

/**
 * Where this app keeps the credential that reopens a person's sign-in after a relaunch (the
 * `SessionResumptionStore` port of the account client).
 *
 * A device has no session cookie, so a relaunch signs the person out unless something keeps a rotating
 * credential. That something is the iOS Keychain and the Android Keystore, never AsyncStorage: the credential
 * is a bearer secret good for days, and AsyncStorage is a plain file any backup or rooted device can read.
 *
 * This template declares no secure-storage module (adding one is adding a native module, which a template
 * check that runs no device cannot prove), so this is the one place to supply it, and until it is supplied the
 * store keeps nothing: `get` and `set` throw `NoSecureStoreSuppliedError`, which stops the sign-in flow before
 * the server issues a credential nobody could keep, and the person signs in again at each start, exactly as
 * without resumption. `remove` has nothing to remove. Replace the methods with calls to the module; nothing
 * else in the app changes.
 *
 * The install's device id lives in the same secure store, as `readDeviceId` / `writeDeviceId` (the port's two
 * optional methods, which a real store implements both of): the server issues a credential only to a session
 * whose sign-in named the credential's device, so the id must exist before any credential, be the one every
 * sign-in of the scope carries, and outlive a sign-out. Keep it under a key of its own, apart from the
 * credential's entry, so `remove` leaves it. It is not a secret. Here `readDeviceId` has nothing to read and
 * `writeDeviceId` throws like `set`.
 */
export const secureStoreOfShell: SessionResumptionStore = {
  get: () => Promise.reject(new NoSecureStoreSuppliedError(STORE_OF_DEVICE)),
  set: () => Promise.reject(new NoSecureStoreSuppliedError(STORE_OF_DEVICE)),
  remove: () => Promise.resolve(),
  readDeviceId: () => Promise.resolve(undefined),
  writeDeviceId: () => Promise.reject(new NoSecureStoreSuppliedError(STORE_OF_DEVICE)),
};

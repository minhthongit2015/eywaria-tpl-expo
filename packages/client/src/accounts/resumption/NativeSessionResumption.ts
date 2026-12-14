import type { AuthenticationClientKind } from '@eywaria/authentication-core';
import type { SessionResumptionStore } from '@eywaria/eywaria-client';

/**
 * What the app gives the accounts controller so that its people stay signed in across a relaunch.
 *
 * A device does not keep the browser's session cookie across a relaunch (and a cross-site webview never stores it),
 * so a rotating credential kept in `store` stands in for it. Implement `SessionResumptionStore` over the platform's
 * secure storage (the Keychain on iOS, a Keystore-backed store on Android).
 */
export interface NativeSessionResumption {
  /** Where each account's credential is kept, under the scope `<storageNamespace>.<account slot>`. */
  readonly store: SessionResumptionStore;
  /**
   * The app the people sign in to, exactly the `clientId` the sign-in names: the server binds a credential to it and
   * refuses another one. Defaults to the definition's id.
   */
  readonly clientId?: string;
  /** What the app is to the server; must be what its sign-in sends. Defaults to `BROWSER`, like the sign-in page. */
  readonly clientKind?: AuthenticationClientKind;
}

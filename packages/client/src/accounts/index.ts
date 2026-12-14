/**
 * The accounts model of a React Native app: several signed-in accounts on one device, the one the app acts as, and what survives a
 * relaunch - with no React, no React Native and no storage library in it.
 *
 * Built on the framework-neutral parts of `@eywaria/eywaria-client`, the way `@eywaria/eywaria-client-solidjs` builds
 * `BrowserAccountsProvider` on them: the same registry and the same rules, over an external store a UI framework
 * subscribes to instead of signals. A device has no address bar, so the active slot is in memory and the app opens on
 * the stored default account.
 *
 * | Path          | Owns                                                                            |
 * | ------------- | ------------------------------------------------------------------------------- |
 * | `store/`      | The device's key-value store and the registry's storage port over it            |
 * | `slot/`       | A valid slot for an added account, on any runtime                               |
 * | `session/`    | The phase and status vocabulary, and the phase table                            |
 * | `client/`     | One account's client as an external store                                       |
 * | `host/`       | One client per slot, registering the definition once signed in                  |
 * | `resumption/` | One saved sign-in per slot, so a relaunch does not sign people out              |
 * | `controller/` | The accounts: switch, add, sign out one or all, forget, labels, the active client |
 */
export * from './client';
export * from './controller';
export * from './host';
export * from './resumption';
export * from './session';
export * from './slot';
export * from './store';

/**
 * One account's client, read as an external store.
 *
 * | Path                      | Owns                                                          |
 * | ------------------------- | ------------------------------------------------------------- |
 * | `NativeClientSnapshot`    | What a client says of its session and server at one moment    |
 * | `NativeAccountClient`     | The client plus `subscribe`, `snapshot` and `checkSession`    |
 * | `NativeAccountClientImpl` | That store over the client's lifecycle events                 |
 */
export type { NativeAccountClient } from './NativeAccountClient';
export { NativeAccountClientImpl } from './NativeAccountClientImpl';
export type { NativeClientSnapshot } from './NativeClientSnapshot';

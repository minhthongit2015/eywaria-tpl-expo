/**
 * The client host of the app: one client per account slot.
 *
 * | Path                           | Owns                                                              |
 * | ------------------------------ | ----------------------------------------------------------------- |
 * | `NativeClientHost`             | What the accounts controller asks of the clients' owner           |
 * | `NativeClientHostOptions`      | The definition, the environment and where the bundle runs         |
 * | `createNativeClientHost`       | The host over the shared client modules                           |
 * | `registerDefinitionOnSession`  | Registering the definition once a slot's session is authenticated |
 * | `withoutSessionAttachment`     | The device's variant of the browser module options                |
 * | `createOriginWebSocketFactory` | The device's sockets, each with the app's registered `Origin`     |
 * | `registerOriginTransport`      | Dialling with that factory in place of the registrar's transport  |
 */
export type { NativeClientHost } from './NativeClientHost';
export type { NativeClientHostOptions } from './NativeClientHostOptions';
export { createNativeClientHost } from './createNativeClientHost';
export { registerDefinitionOnSession } from './registerDefinitionOnSession';
export { withoutSessionAttachment } from './withoutSessionAttachment';
export { createOriginWebSocketFactory } from './createOriginWebSocketFactory';
export { registerOriginTransport } from './registerOriginTransport';
export type { NativeSocketConstructor } from './NativeSocketConstructor';

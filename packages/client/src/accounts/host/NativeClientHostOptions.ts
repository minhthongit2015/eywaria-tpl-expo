import type { BrowserClientEnvironment } from '@eywaria/eywaria-client';
import type { AnyEywariaEntityDefinition } from '@eywaria/eywaria-core';

export interface NativeClientHostOptions {
  /** The app's definition, registered once for every slot's client when its session is authenticated. */
  readonly definition: AnyEywariaEntityDefinition;
  /** The build's Eywaria values (`readExpoEywariaEnvironment()`). */
  readonly environment: BrowserClientEnvironment;
  /**
   * Whether this bundle runs in a browser page (Expo's web target) rather than on a device. A page holds its session in the cookie
   * the `/session` route issues, so it gets the browser options as they are; a device gets the same options without the
   * `/session` attachment and puts the slot on the wire bare.
   */
  readonly onBrowserPage: boolean;
  /**
   * The origin a device's sockets announce (`Origin` header): one this app's `eywaria.registration.json` lists, bound to its
   * client id. Ignored in a browser page, whose browser sends its real one; absent where the build names none, and then the
   * platform's sockets are used and the server cannot bind a credential to the app.
   */
  readonly nativeOrigin?: string | undefined;
}

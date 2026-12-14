import {
  ClientModuleStoreFactoryImpl,
  ClientSettingsServiceImpl,
  CommonClientModuleRegistrarImpl,
  createBrowserClientModuleOptions,
  EywariaDefinitionRegistrationMode,
  getEywariaClient,
  resolveBrowserClientProfile,
  type ClientModuleStore,
} from '@eywaria/eywaria-client';
import { NativeAccountClientImpl, type NativeAccountClient } from '../client';
import type { NativeClientHost } from './NativeClientHost';
import type { NativeClientHostOptions } from './NativeClientHostOptions';
import { registerDefinitionOnSession } from './registerDefinitionOnSession';
import { registerOriginTransport } from './registerOriginTransport';
import { withoutSessionAttachment } from './withoutSessionAttachment';

interface SlotRuntime {
  readonly client: NativeAccountClient;
  readonly moduleStore: ClientModuleStore;
}

/**
 * The client host of a React Native app: one client per account slot, each over its own module store.
 *
 * What `createBrowserSolidJSClientHost` is for a Solid page, over the same framework-neutral parts: the transport
 * profile is resolved once (`resolveBrowserClientProfile`, why this is async), each slot's options come from
 * `createBrowserClientModuleOptions` (the endpoint with the slot's `account` parameter, the development transport
 * security), and the client is the plain `EywariaClientImpl` wrapped as an external store.
 *
 * ## Registration
 *
 * Registration mode is deferred, so nothing registers at start; the definition is registered once the session is
 * authenticated (`registerDefinitionOnSession`), per slot, which is how a resumed or a newly signed-in account gets
 * its instance.
 *
 * ## Origin on a device
 *
 * A device's sockets carry the `Origin` the app registered (`nativeOrigin`, see `createOriginWebSocketFactory`), which the
 * server needs to issue a sign-in credential that survives a relaunch. With none the platform's sockets are used as before.
 *
 * ## Device or browser page
 *
 * On a device the endpoint must be configured: a page derives it from its own address and a device has none, so
 * a build with no `EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL` is refused here, naming the variable, rather than failing
 * inside the first dial.
 */
export async function createNativeClientHost(
  options: NativeClientHostOptions,
): Promise<NativeClientHost> {
  const { definition, environment, onBrowserPage, nativeOrigin } = options;
  if (!onBrowserPage && !environment.eywariaServerWebSocketUrl) {
    throw new Error(
      'A native build needs the Eywaria server endpoint: set EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL to a whole WebSocket URL such as ws://localhost:4000/ws',
    );
  }
  const profile = await resolveBrowserClientProfile(environment);
  const registrar = new CommonClientModuleRegistrarImpl();
  const moduleStores = new ClientModuleStoreFactoryImpl();
  const settings = new ClientSettingsServiceImpl();
  const runtimes = new Map<string, SlotRuntime>();

  const create = (slot: string): SlotRuntime => {
    const browserOptions = createBrowserClientModuleOptions(profile, slot, settings);
    const moduleStore = moduleStores.create();
    const moduleOptions = {
      ...(onBrowserPage ? browserOptions : withoutSessionAttachment(browserOptions)),
      definitionRegistrationMode: EywariaDefinitionRegistrationMode.DEFERRED,
    };
    registrar.register(moduleStore, moduleOptions);
    // Only a device has to say where it comes from: a page's browser does, and the page's own origin is its own.
    if (!onBrowserPage && nativeOrigin)
      registerOriginTransport(moduleStore, moduleOptions, nativeOrigin);
    const nativeClient = new NativeAccountClientImpl(getEywariaClient(moduleStore));
    const stopRegistering = registerDefinitionOnSession(nativeClient.client, definition);
    // Registered after the registrar's own disposers, so they run first on teardown: listening stops before the client closes.
    moduleStore.registerDisposer(() => {
      stopRegistering();
      nativeClient.detach();
    });
    return { client: nativeClient, moduleStore };
  };

  const close = async (runtime: SlotRuntime): Promise<void> => {
    try {
      await runtime.moduleStore.dispose();
    } catch {
      // A module that failed to close leaves nothing the app can act on: the slot's client is already gone from the host.
    }
  };

  return {
    open: (slot) => {
      let runtime = runtimes.get(slot);
      if (!runtime) {
        runtime = create(slot);
        runtimes.set(slot, runtime);
      }
      return runtime.client;
    },

    dispose: async (slot) => {
      if (slot !== undefined) {
        const runtime = runtimes.get(slot);
        if (!runtime) return;
        runtimes.delete(slot);
        await close(runtime);
        return;
      }
      const all = [...runtimes.values()];
      runtimes.clear();
      await Promise.all(all.map(close));
    },
  };
}

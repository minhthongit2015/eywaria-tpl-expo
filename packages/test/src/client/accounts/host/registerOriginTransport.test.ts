/// <reference types="jest" />
import { registerOriginTransport, type NativeSocketConstructor } from '@eywaria-tpl-expo/client';
import {
  ClientModuleName,
  ClientModuleStoreFactoryImpl,
  CommonClientModuleRegistrarImpl,
  createBrowserClientModuleOptions,
  ClientSettingsServiceImpl,
  resolveBrowserClientProfile,
  TransportController,
} from '@eywaria/eywaria-client';

/** The headers each constructed socket was given; the socket never opens, so a dial stays pending. */
function dialRecorder(headers: Array<Readonly<Record<string, string>> | undefined>) {
  return class PendingSocket {
    readyState = 0;
    constructor(
      readonly url: string,
      readonly protocols?: string | string[],
      options?: { readonly headers?: Readonly<Record<string, string>> },
    ) {
      headers.push(options?.headers);
    }
    addEventListener(): void {}
    removeEventListener(): void {}
    close(): void {}
    send(): void {}
  } as unknown as NativeSocketConstructor;
}

describe('registerOriginTransport', () => {
  async function storeWithOrigin(headers: Array<Readonly<Record<string, string>> | undefined>) {
    const profile = await resolveBrowserClientProfile({
      development: true,
      eywariaServerWebSocketUrl: 'ws://localhost:4000/ws',
    });
    const options = createBrowserClientModuleOptions(
      profile,
      'default',
      new ClientSettingsServiceImpl(),
    );
    const { sessionAttachment, ...deviceOptions } = options;
    void sessionAttachment;
    const moduleStore = new ClientModuleStoreFactoryImpl().create();
    new CommonClientModuleRegistrarImpl().register(moduleStore, deviceOptions);
    registerOriginTransport(
      moduleStore,
      deviceOptions,
      'http://localhost:8081',
      dialRecorder(headers),
    );
    return moduleStore;
  }

  it('replaces the transport module with a controller whose sockets carry the origin', async () => {
    const headers: Array<Readonly<Record<string, string>> | undefined> = [];
    const moduleStore = await storeWithOrigin(headers);
    try {
      const controller = moduleStore.getModule(ClientModuleName.TransportController);
      expect(controller).toBeInstanceOf(TransportController);
      const transport = controller.provider();
      void Promise.resolve((transport as { connect?: () => Promise<unknown> }).connect?.()).catch(
        () => undefined,
      );
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(headers).toEqual([{ Origin: 'http://localhost:8081' }]);
    } finally {
      await moduleStore.dispose().catch(() => undefined);
    }
  });

  it('leaves the other modules of the registrar in place', async () => {
    const moduleStore = await storeWithOrigin([]);
    try {
      expect(moduleStore.getModule(ClientModuleName.Settings)).toBeDefined();
      expect(moduleStore.getModule(ClientModuleName.EywariaClient)).toBeDefined();
    } finally {
      await moduleStore.dispose().catch(() => undefined);
    }
  });
});

import {
  ClientModuleName,
  DEFAULT_CLIENT_SETTINGS,
  TransportController,
  WebSocketTransportProviderFactoryImpl,
  type ClientModuleStore,
  type CommonClientModuleOptions,
} from '@eywaria/eywaria-client';
import { createOriginWebSocketFactory } from './createOriginWebSocketFactory';
import type { NativeSocketConstructor } from './NativeSocketConstructor';

/**
 * Makes `moduleStore`'s transport dial with `origin` on every socket.
 *
 * The shared registrar builds the transport from the module options and has no place to pass a socket factory
 * (`CommonClientModuleRegistrarImpl.register` calls `WebSocketTransportProviderFactoryImpl.create` with the
 * settings, the message security and the session attachment only), so the one module it cannot configure is
 * replaced here, with the same provider factory the registrar uses and the same controller options. Registered
 * before the first read of the module, which is lazy; the registrar's other modules are untouched.
 */
export function registerOriginTransport(
  moduleStore: ClientModuleStore,
  moduleOptions: CommonClientModuleOptions,
  origin: string,
  socketOf?: NativeSocketConstructor,
): void {
  const settings = moduleOptions.settings ?? DEFAULT_CLIENT_SETTINGS;
  const provider = new WebSocketTransportProviderFactoryImpl().create({
    settings,
    createSocket: createOriginWebSocketFactory(origin, socketOf),
    ...(moduleOptions.transportMessageSecurityFactory && {
      transportMessageSecurityFactory: moduleOptions.transportMessageSecurityFactory,
    }),
  });
  moduleStore.registerModule(ClientModuleName.TransportController, () => {
    const controller = new TransportController(provider, {
      autoRetry: !settings.security.createFreshTransportOnReconnect,
    });
    moduleStore.registerDisposer(() => controller.dispose());
    return controller;
  });
}

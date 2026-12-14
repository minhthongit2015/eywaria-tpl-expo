import { WebSocketFlushMode, WebSocketMaskMode } from '@eywaria/transport-websocket';
import type { WebSocketFactory } from '@eywaria/transport-websocket';
import type { NativeSocketConstructor } from './NativeSocketConstructor';

/**
 * The sockets of a device, each opened with an `Origin` header.
 *
 * ## Why a device has to say one
 *
 * A browser tells the server which page opened a socket in an `Origin` header it alone writes, and the server
 * binds that origin to an app by registration: credential issuance, and so a sign-in that survives a relaunch,
 * is refused for a connection whose origin no registered app owns. A React Native socket has no page, so it
 * sends none (Android) or one made from the server's own address (iOS), and the server refuses both. React
 * Native's `WebSocket` accepts headers as a third constructor argument, so this factory sets the origin the app
 * registered.
 *
 * ## What that does and does not prove
 *
 * `Origin` is a guard that browsers enforce on whatever page opens a socket; it is not a secret and proves
 * nothing about a client that is not a browser, which can write any value. So a registered native origin is no
 * weaker than a web one: both are strings the server compares, and what protects the person is the credential
 * and its device binding (see eywaria's `session-resumption-for-native-shells.md` § Origin). The origin must be
 * one this app's `eywaria.registration.json` lists, bound to its client id, or the server refuses as before.
 *
 * `socketOf` is the platform's `WebSocket` and is a parameter only so a test can see the header built.
 */
export function createOriginWebSocketFactory(
  origin: string,
  socketOf: NativeSocketConstructor = globalThis.WebSocket as unknown as NativeSocketConstructor,
): WebSocketFactory {
  return Object.freeze({
    create: (url: string, protocols?: string | string[]): WebSocket =>
      new socketOf(url, protocols, { headers: { Origin: origin } }),
    // A platform socket chooses its own masking keys, and says nothing of when a frame left.
    maskModeOf: () => WebSocketMaskMode.RANDOM,
    flush: WebSocketFlushMode.NONE,
    send: (socket: WebSocket, frame: string | Uint8Array<ArrayBuffer>): void => {
      socket.send(frame);
    },
  });
}

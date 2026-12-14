/// <reference types="jest" />
import { createOriginWebSocketFactory } from '@eywaria-tpl-expo/client';
import { WebSocketFlushMode, WebSocketMaskMode } from '@eywaria/transport-websocket';

interface Dial {
  readonly url: string;
  readonly protocols: string | string[] | undefined;
  readonly options: { readonly headers?: Readonly<Record<string, string>> } | undefined;
}

/** A stand-in for React Native's `WebSocket`: it records how it was constructed and does nothing else. */
function recordingSocket(dials: Dial[]) {
  return class RecordedSocket {
    readonly sent: unknown[] = [];
    constructor(
      url: string,
      protocols?: string | string[],
      options?: { readonly headers?: Readonly<Record<string, string>> },
    ) {
      dials.push({ url, protocols, options });
    }
    send(frame: unknown): void {
      this.sent.push(frame);
    }
  } as unknown as ConstructorParameters<never> & {
    new (url: string, protocols?: string | string[], options?: Dial['options']): WebSocket;
  };
}

describe('createOriginWebSocketFactory', () => {
  it('opens each socket with the registered origin as the Origin header, and nothing else in its headers', () => {
    const dials: Dial[] = [];
    const factory = createOriginWebSocketFactory('http://localhost:8081', recordingSocket(dials));
    factory.create('wss://eywaria.example/ws', ['binding.v1']);
    expect(dials).toEqual([
      {
        url: 'wss://eywaria.example/ws',
        protocols: ['binding.v1'],
        options: { headers: { Origin: 'http://localhost:8081' } },
      },
    ]);
  });

  it('keeps a missing protocols list missing', () => {
    const dials: Dial[] = [];
    createOriginWebSocketFactory('https://app.example', recordingSocket(dials)).create('ws://h/ws');
    expect(dials[0]?.protocols).toBeUndefined();
    expect(dials[0]?.options).toEqual({ headers: { Origin: 'https://app.example' } });
  });

  it('says its sockets mask with random keys and report no flush, as a platform socket does', () => {
    const factory = createOriginWebSocketFactory('https://app.example', recordingSocket([]));
    expect(factory.maskModeOf('ws://h/ws')).toBe(WebSocketMaskMode.RANDOM);
    expect(factory.flush).toBe(WebSocketFlushMode.NONE);
  });

  it('hands a frame to the socket it made', () => {
    const factory = createOriginWebSocketFactory('https://app.example', recordingSocket([]));
    const socket = factory.create('ws://h/ws') as unknown as { sent: unknown[] };
    factory.send(socket as unknown as WebSocket, 'frame');
    expect(socket.sent).toEqual(['frame']);
  });
});

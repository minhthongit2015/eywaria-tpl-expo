/**
 * What the platform's `WebSocket` is to this app on a device: React Native's constructor takes a third argument,
 * `{ headers }`, which the browser standard does not have (a page cannot set a header on its own socket).
 */
export interface NativeSocketConstructor {
  new (
    url: string,
    protocols?: string | string[],
    options?: { readonly headers?: Readonly<Record<string, string>> },
  ): WebSocket;
}

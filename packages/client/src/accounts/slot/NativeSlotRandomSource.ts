/**
 * What a JavaScript runtime may offer to make random bytes: the members of the Web Crypto object `newNativeAccountSlot`
 * tries, in order. Every member is optional because Hermes (React Native's engine) has none of them until a
 * polyfill is installed, and an app that installs none must still be able to add an account.
 */
export interface NativeSlotRandomSource {
  randomUUID?: () => string;
  getRandomValues?: (bytes: Uint8Array<ArrayBuffer>) => unknown;
}

import { isAccountSlot } from '@eywaria/eywaria-client';
import type { NativeSlotRandomSource } from './NativeSlotRandomSource';

const UUID_BYTE_LENGTH = 16;

/**
 * A slot no device has used: the name of the next account to sign in, valid for `isAccountSlot`.
 *
 * ## A slot is a name, not a credential
 *
 * A slot only tells this device's accounts apart and names the account on the wire; the server hashes it and
 * authenticates the session by its own handles, so guessing or learning a slot grants nothing. What it must be is
 * unique among this device's slots, which is why a weak random source is acceptable as the last resort.
 *
 * ## Which source
 *
 * `randomUUID` when the runtime has it, else `getRandomValues`, else `Math.random`: Hermes ships with none of
 * the first two, and adding an account must not throw because of that. The same UUID v4 text is made from any source's
 * bytes. `source` defaults to the runtime's `globalThis.crypto`; a caller passes its own only to choose a
 * source (a test passes each in turn).
 */
export function newNativeAccountSlot(
  source: NativeSlotRandomSource | undefined = globalThis.crypto,
): string {
  const uuid = tryRandomUuid(source);
  if (uuid !== undefined) return uuid;
  const bytes = new Uint8Array(UUID_BYTE_LENGTH);
  if (!tryGetRandomValues(source, bytes)) {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return uuidV4Of(bytes);
}

function tryRandomUuid(source: NativeSlotRandomSource | undefined): string | undefined {
  if (typeof source?.randomUUID !== 'function') return undefined;
  try {
    const uuid = source.randomUUID();
    return typeof uuid === 'string' && isAccountSlot(uuid) ? uuid : undefined;
  } catch {
    return undefined;
  }
}

function tryGetRandomValues(
  source: NativeSlotRandomSource | undefined,
  bytes: Uint8Array<ArrayBuffer>,
): boolean {
  if (typeof source?.getRandomValues !== 'function') return false;
  try {
    source.getRandomValues(bytes);
    return true;
  } catch {
    return false;
  }
}

/** UUID v4 text from 16 random bytes: version and variant bits set, hex with the usual dashes. */
function uuidV4Of(bytes: Uint8Array): string {
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

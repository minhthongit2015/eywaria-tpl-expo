/// <reference types="jest" />
import { isAccountSlot } from '@eywaria/eywaria-client';
import { newNativeAccountSlot } from '@eywaria-tpl-expo/client';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/**
 * A slot is a name, not a credential, so what matters is that it is always a valid one and that two calls differ - under
 * every random source a Hermes runtime may or may not have.
 */
describe('newNativeAccountSlot', () => {
  it('uses randomUUID when the source has it', () => {
    const slot = newNativeAccountSlot({ randomUUID: () => '123e4567-e89b-42d3-a456-426614174000' });
    expect(slot).toBe('123e4567-e89b-42d3-a456-426614174000');
    expect(isAccountSlot(slot)).toBe(true);
  });

  it('falls back to getRandomValues when there is no randomUUID, as a version 4 UUID', () => {
    const slot = newNativeAccountSlot({
      getRandomValues: (bytes) => {
        bytes.forEach((_, index) => {
          bytes[index] = index * 17;
        });
        return bytes;
      },
    });
    expect(slot).toMatch(UUID_V4);
    expect(isAccountSlot(slot)).toBe(true);
  });

  it('falls back to Math.random when the source has neither', () => {
    const slot = newNativeAccountSlot({});
    expect(slot).toMatch(UUID_V4);
    expect(isAccountSlot(slot)).toBe(true);
  });

  it('skips a randomUUID that throws', () => {
    const slot = newNativeAccountSlot({
      randomUUID: () => {
        throw new Error('no entropy');
      },
    });
    expect(slot).toMatch(UUID_V4);
  });

  it('skips a randomUUID that answers something that is not a slot', () => {
    for (const answer of ['', 'has space', 'a/b', 'x'.repeat(129)]) {
      const slot = newNativeAccountSlot({ randomUUID: () => answer });
      expect(slot).not.toBe(answer);
      expect(isAccountSlot(slot)).toBe(true);
    }
  });

  it('skips a getRandomValues that throws', () => {
    const slot = newNativeAccountSlot({
      getRandomValues: () => {
        throw new Error('no entropy');
      },
    });
    expect(slot).toMatch(UUID_V4);
  });

  it('answers a different slot on every call, under every source', () => {
    const sources = [
      {},
      {
        getRandomValues: (bytes: Uint8Array<ArrayBuffer>) =>
          globalThis.crypto.getRandomValues(bytes),
      },
    ];
    for (const source of sources) {
      const slots = new Set<string>();
      for (let call = 0; call < 200; call += 1) slots.add(newNativeAccountSlot(source));
      expect(slots.size).toBe(200);
    }
  });

  it('uses the runtime source when none is passed', () => {
    const slot = newNativeAccountSlot();
    expect(isAccountSlot(slot)).toBe(true);
  });
});

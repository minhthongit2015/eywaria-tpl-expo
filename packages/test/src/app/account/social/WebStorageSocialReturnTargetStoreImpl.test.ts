/// <reference types="jest" />
import { WebStorageSocialReturnTargetStoreImpl } from '@eywaria-tpl-expo/app/account/social/WebStorageSocialReturnTargetStoreImpl';

class MemoryStorage {
  readonly items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

const slot = globalThis as unknown as { sessionStorage?: unknown };
let original: unknown;

beforeEach(() => {
  original = slot.sessionStorage;
  slot.sessionStorage = new MemoryStorage();
});
afterEach(() => {
  slot.sessionStorage = original;
});

describe('WebStorageSocialReturnTargetStoreImpl', () => {
  it('hands back the place kept, once', () => {
    const store = new WebStorageSocialReturnTargetStoreImpl();
    store.keep('/account/profile');
    expect(store.take()).toBe('/account/profile');
    expect(store.take()).toBeUndefined();
  });

  it('keeps nothing for a place that is not inside the app, so a return can never be sent elsewhere', () => {
    const store = new WebStorageSocialReturnTargetStoreImpl();
    for (const outside of ['https://evil.example/', '//evil.example', 'javascript:alert(1)']) {
      store.keep(outside);
      expect(store.take()).toBeUndefined();
    }
  });

  it('forgets an earlier place when kept with none', () => {
    const store = new WebStorageSocialReturnTargetStoreImpl();
    store.keep('/account/profile');
    store.keep(undefined);
    expect(store.take()).toBeUndefined();
  });

  it('refuses a kept value that is not a path, as when another script wrote the key', () => {
    const store = new WebStorageSocialReturnTargetStoreImpl();
    (slot.sessionStorage as MemoryStorage).setItem(
      'eywaria.account.social-return-to',
      'https://evil.example/',
    );
    expect(store.take()).toBeUndefined();
  });

  it('is quiet where there is no storage: nothing is kept and nothing throws', () => {
    slot.sessionStorage = undefined;
    const store = new WebStorageSocialReturnTargetStoreImpl();
    expect(() => store.keep('/account/profile')).not.toThrow();
    expect(store.take()).toBeUndefined();
  });
});

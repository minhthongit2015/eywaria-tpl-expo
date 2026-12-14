import type { NativeClientHost } from '@eywaria-tpl-expo/client';
import type { FakeAccountClient } from './FakeAccountClient';

/** A client host that keeps one client per slot, like the real one: a slot's client is the same object until it is disposed, and disposing forgets it at once. */
export interface FakeClientHost extends NativeClientHost {
  readonly definition: { readonly id: string };
  /** The client of a slot, made on first use as the real host does. */
  client(slot: string): FakeAccountClient;
  readonly open: jest.Mock;
  readonly dispose: jest.Mock;
}

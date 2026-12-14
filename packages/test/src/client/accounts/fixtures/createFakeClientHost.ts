import type { FakeAccountClient } from './FakeAccountClient';
import type { FakeClientHost } from './FakeClientHost';
import { APP } from './APP';
import { createFakeAccountClient } from './createFakeAccountClient';

export function createFakeClientHost(): FakeClientHost {
  const clients = new Map<string, FakeAccountClient>();
  const clientOf = (slot: string): FakeAccountClient => {
    let existing = clients.get(slot);
    if (!existing) {
      existing = createFakeAccountClient(slot);
      clients.set(slot, existing);
    }
    return existing;
  };
  return {
    definition: { id: APP },
    client: clientOf,
    open: jest.fn((slot: string) => clientOf(slot)),
    dispose: jest.fn(async (slot?: string) => {
      if (slot === undefined) clients.clear();
      else clients.delete(slot);
    }),
  };
}

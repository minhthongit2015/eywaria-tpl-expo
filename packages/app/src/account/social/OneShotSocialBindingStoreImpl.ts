import type { PendingSocialBinding, SocialBindingStore } from '@eywaria/eywaria-client-core';

/** A store that already holds the binding it was given and hands it out once, so a helper that takes its binding from a store can be called with one already taken. */
export class OneShotSocialBindingStoreImpl implements SocialBindingStore {
  private held: PendingSocialBinding | undefined;

  constructor(binding: PendingSocialBinding) {
    this.held = binding;
  }

  save(): Promise<void> {
    return Promise.reject(new Error('A one-shot binding store only hands its binding out.'));
  }

  take(): Promise<PendingSocialBinding | undefined> {
    const binding = this.held;
    this.held = undefined;
    return Promise.resolve(binding);
  }
}

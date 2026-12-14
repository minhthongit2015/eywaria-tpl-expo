import AsyncStorage from '@react-native-async-storage/async-storage';
import { PREFERRED_NAME_KEY } from './usePersistedState';
import type { MobileCoreAPI, MobileStatusSnapshot } from './MobileCoreAPI';

/**
 * The one owner of this app's persisted product state.
 *
 * The screens read through `usePersistedState`, which is the React binding over
 * the same key this service owns — so a value written by the Eywaria server is
 * the value the next screen mount reads.
 */
export class MobileCoreService implements MobileCoreAPI {
  readonly #startedAt: Date;
  #preferredName: string | null = null;

  constructor(startedAt: Date = new Date()) {
    this.#startedAt = startedAt;
  }

  ping(): string {
    return 'pong';
  }

  async getPreferredName(): Promise<string | null> {
    this.#preferredName = await AsyncStorage.getItem(PREFERRED_NAME_KEY);
    return this.#preferredName;
  }

  async setPreferredName(name: string): Promise<void> {
    await AsyncStorage.setItem(PREFERRED_NAME_KEY, name);
    this.#preferredName = name;
  }

  /**
   * Synchronous by contract, so it reports the last value this service read or
   * wrote rather than opening a storage read the caller cannot await.
   */
  getStatus(): MobileStatusSnapshot {
    return {
      startedAt: this.#startedAt.toISOString(),
      uptimeSeconds: Math.max(0, (Date.now() - this.#startedAt.getTime()) / 1000),
      preferredName: this.#preferredName,
    };
  }
}

/** The one instance the screens and the Eywaria definition both reach. */
export const mobileCoreAPI: MobileCoreAPI = new MobileCoreService();

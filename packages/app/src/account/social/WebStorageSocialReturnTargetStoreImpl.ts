import { isAppPath } from '../paths/isAppPath';
import type { SocialReturnTargetStore } from './SocialReturnTargetStore';

const KEY = 'eywaria.account.social-return-to';

/** The place a provider's return goes on to, kept in the tab's session storage (the web target only: a device never leaves). */
export class WebStorageSocialReturnTargetStoreImpl implements SocialReturnTargetStore {
  keep(path: string | undefined): void {
    try {
      if (path !== undefined && isAppPath(path)) globalThis.sessionStorage.setItem(KEY, path);
      else globalThis.sessionStorage.removeItem(KEY);
    } catch {
      // No storage: nothing is kept, and the person lands on the start after the return.
    }
  }

  take(): string | undefined {
    try {
      const kept = globalThis.sessionStorage.getItem(KEY);
      globalThis.sessionStorage.removeItem(KEY);
      return kept !== null && isAppPath(kept) ? kept : undefined;
    } catch {
      return undefined;
    }
  }
}

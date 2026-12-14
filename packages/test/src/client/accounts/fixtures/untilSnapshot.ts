import type { NativeAccountsController, NativeAccountsSnapshot } from '@eywaria-tpl-expo/client';

/**
 * Resolves with the first snapshot (the current one included) the predicate accepts, by subscribing: what a screen does, with no poll.
 * A predicate that never holds ends with the test's own timeout.
 */
export function untilSnapshot(
  controller: NativeAccountsController,
  accepts: (snapshot: NativeAccountsSnapshot) => boolean,
): Promise<NativeAccountsSnapshot> {
  return new Promise((resolve) => {
    const check = (): boolean => {
      const snapshot = controller.getSnapshot();
      if (!accepts(snapshot)) return false;
      resolve(snapshot);
      return true;
    };
    if (check()) return;
    const unsubscribe = controller.subscribe(() => {
      if (check()) unsubscribe();
    });
  });
}

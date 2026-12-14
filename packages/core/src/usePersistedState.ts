import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** The storage key the preferences screen and `MobileCoreService` share. */
export const PREFERRED_NAME_KEY = 'preferences.name';

/**
 * Example capability module: local persistence via AsyncStorage.
 *
 * `useState`-like hook whose value is loaded from and saved to on-device
 * storage under `key`. It is the React binding over the same store
 * `MobileCoreService` owns, which is what lets a preference written by the
 * Eywaria server be the one the next screen mount reads. Safe to delete along
 * with `src/app/preferences.tsx` (in `packages/app`) if this template doesn't
 * need local persistence.
 */
export function usePersistedState(
  key: string,
  initialValue: string,
): [string, (value: string) => void, { loading: boolean }] {
  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(key)
      .then((stored) => {
        if (!cancelled && stored !== null) {
          setValue(stored);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  const persist = useCallback(
    (next: string) => {
      setValue(next);
      AsyncStorage.setItem(key, next).catch(() => {
        // Best-effort persistence; ignore write failures in this example.
      });
    },
    [key],
  );

  return [value, persist, { loading }];
}

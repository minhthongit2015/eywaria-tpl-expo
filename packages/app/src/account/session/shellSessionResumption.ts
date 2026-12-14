import type { NativeSessionResumption } from '@eywaria-tpl-expo/client';
import { secureStoreOfShell } from './secureStoreOfShell';

/**
 * What the account mount is given so that a person stays signed in across a relaunch: the device's secure
 * store, on a device only. A browser tab (Expo's web target) has the session cookie, so it gets nothing and
 * behaves as every web app does. `onDevice` is asked of the platform by the caller; only a test passes
 * another value.
 */
export function shellSessionResumption(onDevice: boolean): NativeSessionResumption | undefined {
  return onDevice ? { store: secureStoreOfShell } : undefined;
}

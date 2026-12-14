/**
 * Whether this bundle is running in a browser page: Expo's web target, not a native shell.
 *
 * Asked of the page rather than of `react-native`'s `Platform`, because this package owns the
 * connection and depends on no UI runtime. A native shell has a `window` (React Native aliases it
 * to the global object) but never a `document` with a `location`, which is exactly what the
 * `/session` attachment and the page-derived endpoint need.
 */
export function runsInBrowserPage(): boolean {
  return typeof document !== 'undefined' && typeof location !== 'undefined';
}

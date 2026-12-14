import { clearFragmentFromHistory } from '@eywaria/eywaria-client-core';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { fragmentOfUrl } from './fragmentOfUrl';
import type { LinkFragment } from './LinkFragment';

function pageFragment(): string {
  return fragmentOfUrl((globalThis as { location?: { href?: string } }).location?.href);
}

/**
 * The fragment of the link that opened the screen, read once and kept for the screen's life.
 *
 * On the web target it is the page's own address, cleared from the history as it is read so a mailed token is
 * not left in the address bar. On a device it is the link the app was opened with (a universal link or the
 * app's scheme): the one it launched with, or the one that arrived while it was open. A screen that reads a
 * token waits for `resolved`, since the launching link is told asynchronously and "no link" is told the same way.
 *
 * It starts unresolved on every platform and settles in an effect: the web target is also rendered ahead of
 * time on a machine with no page, and the first draw must be the same there and in the browser.
 */
export function useLinkFragment(): LinkFragment {
  const [state, setState] = useState<LinkFragment>({ resolved: false, fragment: '' });

  useEffect(() => {
    if (Platform.OS === 'web') {
      setState({ resolved: true, fragment: pageFragment() });
      clearFragmentFromHistory();
      return undefined;
    }
    let alive = true;
    const settle = (url: string | null): void => {
      if (alive) setState({ resolved: true, fragment: fragmentOfUrl(url) });
    };
    Linking.getInitialURL().then(settle, () => settle(null));
    const subscription = Linking.addEventListener('url', ({ url }) => settle(url));
    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);

  return state;
}

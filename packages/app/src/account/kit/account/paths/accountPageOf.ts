import { ACCOUNT_PAGE_SEGMENTS } from './ACCOUNT_PAGE_SEGMENTS';
import type { AccountPageId } from './AccountPageId';
import { accountBasePathOf } from './accountBasePathOf';

/**
 * Which account page a pathname belongs to, or `undefined` for any other path. For a host's own
 * router: `accountPageOf(location.pathname)` decides between the account pages and the app. One
 * trailing slash is the same page; a deeper path is not one.
 */
export function accountPageOf(pathname: string, basePath?: string): AccountPageId | undefined {
  const prefix = `${accountBasePathOf(basePath)}/`;
  if (!pathname.startsWith(prefix)) return undefined;
  const segment = pathname.slice(prefix.length).replace(/\/$/, '');
  return (Object.keys(ACCOUNT_PAGE_SEGMENTS) as AccountPageId[]).find(
    (page) => ACCOUNT_PAGE_SEGMENTS[page] === segment,
  );
}

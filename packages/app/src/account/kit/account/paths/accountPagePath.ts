import { ACCOUNT_PAGE_SEGMENTS } from './ACCOUNT_PAGE_SEGMENTS';
import type { AccountPageId } from './AccountPageId';
import { accountBasePathOf } from './accountBasePathOf';

/** The path of one account page: `accountPagePath('profile')` is `/account/profile`. */
export function accountPagePath(page: AccountPageId, basePath?: string): string {
  return `${accountBasePathOf(basePath)}/${ACCOUNT_PAGE_SEGMENTS[page]}`;
}

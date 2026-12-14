import { DEFAULT_ACCOUNT_BASE_PATH } from './DEFAULT_ACCOUNT_BASE_PATH';

/** A base path with one leading slash and none trailing (`'account/'` and `'/account'` are the same place). */
export function accountBasePathOf(basePath: string = DEFAULT_ACCOUNT_BASE_PATH): string {
  const trimmed = basePath.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? '' : `/${trimmed}`;
}

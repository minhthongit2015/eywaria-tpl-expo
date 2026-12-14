import { RETURN_PARAM } from './RETURN_PARAM';

/**
 * `path` with the page a person was headed for kept in its query, or `path` itself when there is none. The
 * caller passes a `returnTo` already checked to be a path of this app (`isAppPath`); the screen that receives
 * the link checks it again, as it checks every address it is opened with.
 */
export function pathKeepingReturnTo(path: string, returnTo: string | undefined): string {
  return returnTo === undefined ? path : `${path}?${RETURN_PARAM}=${encodeURIComponent(returnTo)}`;
}

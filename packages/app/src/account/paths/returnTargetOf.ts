import { isAppPath } from './isAppPath';

/** The place worth coming back to after signing in: a path of this app other than its start, otherwise nothing. */
export function returnTargetOf(from: string): string | undefined {
  return isAppPath(from) && from !== '/' ? from : undefined;
}

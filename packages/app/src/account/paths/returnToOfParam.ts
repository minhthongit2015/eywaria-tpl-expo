import { isAppPath } from './isAppPath';

/** The place to come back to named by a route parameter (expo-router gives a string, or a list for a repeated one). */
export function returnToOfParam(param: string | readonly string[] | undefined): string | undefined {
  const value = Array.isArray(param) ? (param.length === 1 ? param[0] : undefined) : param;
  return isAppPath(value) ? value : undefined;
}

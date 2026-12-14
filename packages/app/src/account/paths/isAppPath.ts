/**
 * Whether a value is a path of this app, to come back to after signing in.
 *
 * A path starts with one `/` and names no other place: `//host`, `/\host`, a scheme and anything with a control
 * character are refused, so a link that asks to return somewhere else cannot move the person out of the app
 * after a sign-in. A check of the same kind the web kit makes with `isSameOriginPath`; a device has no origin to
 * compare with, so the shape is what is checked.
 */
export function isAppPath(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return false;
  if (value[0] !== '/') return false;
  if (value[1] === '/' || value[1] === '\\') return false;
  // eslint-disable-next-line no-control-regex
  return !/[\u0000-\u001f\u007f]/.test(value);
}

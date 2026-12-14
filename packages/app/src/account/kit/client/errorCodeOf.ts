/**
 * The code a refusal carries, read off the error or the error it wraps.
 *
 * A failure that crossed the wire is rebuilt as a plain `Error` with `code` re-attached from the
 * payload (`operatorCode`), so the code is the reliable thing to branch on - never the message.
 */
export function errorCodeOf(error: unknown): string | undefined {
  for (let depth = 0, current: unknown = error; depth < 4; depth += 1) {
    if (typeof current !== 'object' || current === null) return undefined;
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === 'string' && code.length > 0) return code;
    current = cause;
  }
  return undefined;
}

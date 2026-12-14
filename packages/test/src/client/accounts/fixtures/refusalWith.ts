/** A refusal as the client sees one: a plain `Error` with the operator code as `code`. */
export function refusalWith(code: string): Error {
  return Object.assign(new Error('refused'), { code, retryable: false });
}

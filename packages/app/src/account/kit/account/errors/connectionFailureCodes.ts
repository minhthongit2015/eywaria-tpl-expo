import { EywariaClientErrorCode } from '@eywaria/eywaria-client-core';

/** The client's codes for "the server did not answer": the one sentence that says so, whatever the page. */
export const CONNECTION_FAILURE_CODES: ReadonlySet<string> = new Set<string>([
  EywariaClientErrorCode.SERVER_UNAVAILABLE,
  EywariaClientErrorCode.CONNECTION_LOST,
  EywariaClientErrorCode.SECURE_CONNECTION_FAILED,
  EywariaClientErrorCode.REQUEST_DELIVERY_FAILED,
  EywariaClientErrorCode.REQUEST_TIMEOUT,
]);

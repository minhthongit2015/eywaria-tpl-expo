import { EywariaClientErrorCode } from '@eywaria/eywaria-client-core';

/** The failure of a read the server did not answer in time: a connection failure, so it reads as one. */
export function profileWaitExpiredError(): Error {
  return Object.assign(new Error('The server did not answer in time.'), {
    code: EywariaClientErrorCode.REQUEST_TIMEOUT,
  });
}

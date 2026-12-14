import type { CommonClientModuleOptions } from '@eywaria/eywaria-client';

/**
 * The same client module options with no `/session` attachment.
 *
 * The attachment fetches the browser's session cookie from the server before every socket, which is the one way a
 * browser holds a session at all. A device has no cookie jar for it to fill, and a native `fetch` to `/session` would only be
 * an extra round trip before every dial that carries nothing the socket could use.
 */
export function withoutSessionAttachment(
  options: CommonClientModuleOptions,
): CommonClientModuleOptions {
  const { sessionAttachment, ...rest } = options;
  void sessionAttachment;
  return rest;
}

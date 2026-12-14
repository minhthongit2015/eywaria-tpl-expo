/**
 * The type of the one global this file reads, declared here and only for this module (see
 * `readExpoEywariaEnvironment` for why the package declares no `process` of its own).
 */
declare const process: { readonly env: Readonly<Record<string, string | undefined>> };

/** The development web target's origin: Expo's Metro server, the port this template's `ports.json` block reserves. */
export const DEVELOPMENT_ACCOUNT_RETURN_ORIGIN = 'http://localhost:8081';

/**
 * The web origin the links the server mails come back to: verify email, reset password, confirm an email change.
 *
 * A mailed link is a link in a mail client, so it opens a web page, never this app's process: the server refuses
 * a return origin that is not `http` or `https`, and a device has no origin of its own. The page it opens is this
 * app's web target (Expo's `web` platform), which draws the same account screens. A build that sends mail names
 * where that target is served in `EXPO_PUBLIC_EYWARIA_ACCOUNT_RETURN_ORIGIN`, and the same origin is listed in
 * `eywaria.registration.json`, or the server refuses every mailed link.
 *
 * In development the value falls back to the local Metro server, which is right for the web target and for a
 * simulator on the same machine; a phone on the network sets the variable to the machine's address. A
 * production build that sets none has none: on its web target the page's own origin is used instead, and on a
 * device the screens that send mail say so rather than send a link nobody can open.
 *
 * The read is literal for the reason `readExpoEywariaEnvironment`'s is: Expo inlines the exact text.
 */
export function readExpoAccountReturnOrigin(): string | undefined {
  const configured = process.env.EXPO_PUBLIC_EYWARIA_ACCOUNT_RETURN_ORIGIN?.trim();
  if (configured) return configured;
  return process.env.NODE_ENV !== 'production' ? DEVELOPMENT_ACCOUNT_RETURN_ORIGIN : undefined;
}

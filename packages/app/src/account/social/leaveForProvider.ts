/** Leaves for the provider's page. Only the web target calls it: a device has no page to leave and come back to. */
export function leaveForProvider(authorizationUrl: string): void {
  globalThis.location.assign(authorizationUrl);
}

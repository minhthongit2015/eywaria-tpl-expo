/// <reference types="jest" />
import { signInHrefFrom } from '@eywaria-tpl-expo/app/account/paths/signInHrefFrom';

describe('signInHrefFrom', () => {
  it('carries the place the person was on', () => {
    expect(signInHrefFrom('/preferences')).toBe('/account/sign-in?returnTo=%2Fpreferences');
  });

  it('keeps the query of that place, encoded', () => {
    expect(signInHrefFrom('/about?tab=2')).toBe('/account/sign-in?returnTo=%2Fabout%3Ftab%3D2');
  });

  it('carries nothing from the start: there is nowhere else to come back to', () => {
    expect(signInHrefFrom('/')).toBe('/account/sign-in');
  });

  it.each(['/account', '/account/profile', '/account/sign-in', '/account?x=1'])(
    'carries nothing from an account screen (%s), so the address does not grow with every press',
    (from) => {
      expect(signInHrefFrom(from)).toBe('/account/sign-in');
    },
  );

  it('does not treat a longer name that starts with "account" as an account screen', () => {
    expect(signInHrefFrom('/accounts-list')).toBe('/account/sign-in?returnTo=%2Faccounts-list');
  });

  it('carries nothing for an address that leaves the app', () => {
    expect(signInHrefFrom('https://evil.example/')).toBe('/account/sign-in');
    expect(signInHrefFrom('//evil.example')).toBe('/account/sign-in');
  });
});

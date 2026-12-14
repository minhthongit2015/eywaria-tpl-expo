/// <reference types="jest" />
import { returnTargetOf } from '@eywaria-tpl-expo/app/account/paths/returnTargetOf';
import { pathKeepingReturnTo } from '@eywaria-tpl-expo/app/account/paths/pathKeepingReturnTo';

describe('returnTargetOf', () => {
  it('is the path itself for a place inside the app', () => {
    expect(returnTargetOf('/preferences')).toBe('/preferences');
  });

  it('is nothing for the start, which is where a sign-in lands anyway', () => {
    expect(returnTargetOf('/')).toBeUndefined();
  });

  it('is nothing for an address that leaves the app', () => {
    expect(returnTargetOf('//evil.example')).toBeUndefined();
    expect(returnTargetOf('https://evil.example')).toBeUndefined();
  });
});

describe('pathKeepingReturnTo', () => {
  it('keeps the place in the query, escaped', () => {
    expect(pathKeepingReturnTo('/account/sign-in', '/orders/7?a=b')).toBe(
      '/account/sign-in?returnTo=%2Forders%2F7%3Fa%3Db',
    );
  });

  it('is the path alone when there is no place', () => {
    expect(pathKeepingReturnTo('/account/sign-in', undefined)).toBe('/account/sign-in');
  });
});

/// <reference types="jest" />
import { returnToOfParam } from '@eywaria-tpl-expo/app/account/paths/returnToOfParam';

describe('returnToOfParam', () => {
  it('reads one path', () => {
    expect(returnToOfParam('/preferences')).toBe('/preferences');
  });

  it('reads the one value of a list of one', () => {
    expect(returnToOfParam(['/preferences'])).toBe('/preferences');
  });

  it('refuses a repeated parameter: which one was meant is not known', () => {
    expect(returnToOfParam(['/a', '/b'])).toBeUndefined();
  });

  it('refuses an address that leaves the app and a missing parameter', () => {
    expect(returnToOfParam('https://evil.example/')).toBeUndefined();
    expect(returnToOfParam('//evil.example')).toBeUndefined();
    expect(returnToOfParam(undefined)).toBeUndefined();
  });
});

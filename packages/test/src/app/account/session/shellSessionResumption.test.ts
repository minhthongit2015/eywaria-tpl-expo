/// <reference types="jest" />
import { NoSecureStoreSuppliedError } from '@eywaria-tpl-expo/app/account/session/NoSecureStoreSuppliedError';
import { secureStoreOfShell } from '@eywaria-tpl-expo/app/account/session/secureStoreOfShell';
import { shellSessionResumption } from '@eywaria-tpl-expo/app/account/session/shellSessionResumption';

describe('shellSessionResumption', () => {
  it('gives a device the secure store seam, so a relaunch can reopen the sign-in once it is supplied', () => {
    expect(shellSessionResumption(true)).toEqual({ store: secureStoreOfShell });
  });

  it('gives a browser tab nothing: it has the session cookie', () => {
    expect(shellSessionResumption(false)).toBeUndefined();
  });
});

describe('secureStoreOfShell, until the app supplies a Keychain / Keystore', () => {
  it('refuses to keep a credential, rather than let the server issue one nobody could keep', async () => {
    await expect(secureStoreOfShell.set('slot', {} as never)).rejects.toBeInstanceOf(
      NoSecureStoreSuppliedError,
    );
  });

  it('refuses to write the install id, and has none to read', async () => {
    await expect(secureStoreOfShell.writeDeviceId?.('scope', 'device')).rejects.toBeInstanceOf(
      NoSecureStoreSuppliedError,
    );
    await expect(secureStoreOfShell.readDeviceId?.('scope')).resolves.toBeUndefined();
  });

  it('has nothing to remove, and says so by succeeding: a sign-out must not fail on it', async () => {
    await expect(secureStoreOfShell.remove('slot')).resolves.toBeUndefined();
  });

  it('names what to implement it over in the error', () => {
    const error = new NoSecureStoreSuppliedError('the Keychain');
    expect(error.code).toBe('NO_SECURE_STORE_SUPPLIED');
    expect(error.message).toContain('secureStoreOfShell');
    expect(error.message).toContain('the Keychain');
  });
});

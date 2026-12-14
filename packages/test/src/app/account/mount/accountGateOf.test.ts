/// <reference types="jest" />
import type { NativeSessionPhase } from '@eywaria-tpl-expo/client';
import { accountGateOf } from '@eywaria-tpl-expo/app/account/mount/accountGateOf';

const phases: readonly NativeSessionPhase[] = [
  'checking',
  'unreachable',
  'signed-in',
  'signed-out',
];

describe('accountGateOf', () => {
  describe('an app that does not need an account (local-first)', () => {
    it.each(phases)('shows its screens when the session is %s', (phase) => {
      expect(
        accountGateOf({ sessionRequired: false, onAccountScreen: false, accounts: 'ready', phase }),
      ).toBe('children');
    });

    it.each(['loading', 'failed'] as const)(
      'shows its screens while the accounts are %s',
      (accounts) => {
        expect(
          accountGateOf({
            sessionRequired: false,
            onAccountScreen: false,
            accounts,
            phase: 'checking',
          }),
        ).toBe('children');
      },
    );
  });

  describe('an app that needs an account', () => {
    const gate = (
      accounts: 'loading' | 'failed' | 'ready',
      phase: NativeSessionPhase,
      onAccountScreen = false,
    ) => accountGateOf({ sessionRequired: true, onAccountScreen, accounts, phase });

    it('waits while the accounts open and while the first session check is pending', () => {
      expect(gate('loading', 'checking')).toBe('checking');
      expect(gate('ready', 'checking')).toBe('checking');
    });

    it('says the server cannot be reached, and does not call that being signed out', () => {
      expect(gate('ready', 'unreachable')).toBe('unreachable');
      expect(gate('failed', 'checking')).toBe('unreachable');
    });

    it('hands a signed-out person to the sign-in', () => {
      expect(gate('ready', 'signed-out')).toBe('sign-in');
    });

    it('shows its screens to a signed-in person', () => {
      expect(gate('ready', 'signed-in')).toBe('children');
    });

    it.each(phases)(
      'never holds back an account screen (%s): there would be no way to sign in',
      (phase) => {
        expect(gate('ready', phase, true)).toBe('children');
        expect(gate('loading', phase, true)).toBe('children');
      },
    );
  });
});

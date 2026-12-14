import type { NativeSessionPhase } from '@eywaria-tpl-expo/client';
import type { AccountGateDecision } from './AccountGateDecision';

export interface AccountGateInput {
  /** Whether the app needs a signed-in account at all; a local-first app does not. */
  readonly sessionRequired: boolean;
  /** Whether the screen in front of the person is one of the account screens, which are never held back. */
  readonly onAccountScreen: boolean;
  readonly accounts: 'loading' | 'failed' | 'ready';
  readonly phase: NativeSessionPhase;
}

/**
 * What the mount does with the app's screens. An app that does not need an account (`sessionRequired` false, the
 * default, and what this template is) always shows them: signed out, offline or with the accounts not opened, it
 * works as it did before accounts. An app that does need one waits for the first session check, says when the
 * server cannot be reached, and hands a signed-out person to the sign-in; the account screens themselves are
 * never held back, or there would be no way to sign in.
 */
export function accountGateOf(input: AccountGateInput): AccountGateDecision {
  if (!input.sessionRequired || input.onAccountScreen) return 'children';
  if (input.accounts === 'loading') return 'checking';
  if (input.accounts === 'failed') return 'unreachable';
  switch (input.phase) {
    case 'signed-in':
      return 'children';
    case 'signed-out':
      return 'sign-in';
    case 'unreachable':
      return 'unreachable';
    case 'checking':
      return 'checking';
  }
}

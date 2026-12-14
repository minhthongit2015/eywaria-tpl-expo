import type { NativeAccountsSnapshot } from '@eywaria-tpl-expo/client';
import type { AccountMenuLabels } from '../labels/AccountMenuLabels';
import type { AccountMenuAction } from './AccountMenuAction';
import type { AccountMenuAttempt } from './AccountMenuAttempt';
import type { AccountMenuIdentity } from './AccountMenuIdentity';
import type { AccountMenuModel } from './AccountMenuModel';

/**
 * What the account menu shows and offers, from the accounts' snapshot.
 *
 * Which entries appear follows what each would do: with one account there is nothing to switch to, to make the
 * default or to sign out "of all"; an active account with no session (a fresh one being added, or one whose session
 * ended) offers only the accounts and the way out of all of them, because Add, Profile and Set-as-default would
 * act on nobody. The same rules as the web kit's menu, so the two say and do the same.
 */
export function accountMenuModelOf(
  snapshot: NativeAccountsSnapshot,
  labels: AccountMenuLabels,
  busy: AccountMenuAttempt | undefined,
): AccountMenuModel {
  const { accounts, activeSlot, defaultSlot } = snapshot;
  const active = accounts.find((account) => account.slot === activeSlot);
  const sessionSubject = snapshot.active.session?.subject.id;
  const hasSession =
    sessionSubject !== undefined ||
    (active !== undefined && snapshot.statusOf(active.slot) === 'signed-in');
  const several = accounts.length > 1;
  const nameOf = (account: { readonly label?: string; readonly subjectId: string }): string =>
    account.label ?? account.subjectId;
  const subjectLabel = active ? nameOf(active) : (sessionSubject ?? labels.notSignedIn);

  const identities = accounts.map((account): AccountMenuIdentity => {
    const notes = [
      account.slot === defaultSlot && several ? labels.defaultAccount : undefined,
      snapshot.statusOf(account.slot) === 'signed-out' ? labels.signedOutAccount : undefined,
    ].filter((note): note is string => note !== undefined);
    return {
      slot: account.slot,
      label: nameOf(account),
      ...(notes.length > 0 ? { detail: notes.join(' ') } : {}),
      active: account.slot === activeSlot,
    };
  });

  const actions: AccountMenuAction[] = [];
  if (hasSession) {
    actions.push({ id: 'profile', label: labels.profile });
    if (several) {
      actions.push({
        id: 'set-default',
        label: labels.setDefault,
        disabled: activeSlot === defaultSlot,
      });
    }
    actions.push({ id: 'add-account', label: labels.addAccount });
  }
  if (active) {
    actions.push({
      id: 'sign-out',
      label: busy === 'one' ? labels.signingOut : labels.signOut,
      separated: true,
      disabled: busy !== undefined,
    });
  }
  if (several) {
    actions.push({
      id: 'sign-out-all',
      label: busy === 'all' ? labels.signingOut : labels.signOutAll,
      separated: !active,
      disabled: busy !== undefined,
    });
  }

  return {
    subjectLabel,
    triggerLabel: hasSession ? labels.open(subjectLabel) : labels.choose,
    heading: hasSession ? labels.signedInAs : labels.accounts,
    identities,
    actions,
  };
}

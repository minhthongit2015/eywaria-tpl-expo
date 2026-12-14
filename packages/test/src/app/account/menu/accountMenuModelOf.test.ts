/// <reference types="jest" />
import { ACCOUNT_MENU_LABELS } from '@eywaria-tpl-expo/app/account/labels/ACCOUNT_MENU_LABELS';
import { accountMenuModelOf } from '@eywaria-tpl-expo/app/account/menu/accountMenuModelOf';
import { snapshotOf } from '../fixtures';

const labels = ACCOUNT_MENU_LABELS;
const ada = { slot: 'ada', subjectId: 'ada@example.com', label: 'Ada' };
const grace = { slot: 'grace', subjectId: 'grace@example.com' };

const idsOf = (model: ReturnType<typeof accountMenuModelOf>): string[] =>
  model.actions.map((action) => action.id);

describe('accountMenuModelOf', () => {
  describe('with one signed-in account', () => {
    const snapshot = snapshotOf({
      accounts: [ada],
      activeSlot: 'ada',
      defaultSlot: 'ada',
      statuses: { ada: 'signed-in' },
      sessionSubject: ada.subjectId,
    });
    const model = accountMenuModelOf(snapshot, labels, undefined);

    it('offers Profile, Add account and Sign out - nothing to switch to, default or sign out "of all"', () => {
      expect(idsOf(model)).toEqual(['profile', 'add-account', 'sign-out']);
    });

    it('names the account and says who the app is acting as', () => {
      expect(model.subjectLabel).toBe('Ada');
      expect(model.triggerLabel).toBe(labels.open('Ada'));
      expect(model.heading).toBe(labels.signedInAs);
    });

    it('lists the account as active, with no note: it is the only one', () => {
      expect(model.identities).toEqual([{ slot: 'ada', label: 'Ada', active: true }]);
    });

    it('sets the sign-out apart from the entries above it', () => {
      expect(model.actions.find((action) => action.id === 'sign-out')?.separated).toBe(true);
    });
  });

  describe('with several accounts', () => {
    const snapshot = snapshotOf({
      accounts: [ada, grace],
      activeSlot: 'grace',
      defaultSlot: 'ada',
      statuses: { ada: 'signed-in', grace: 'signed-in' },
      sessionSubject: grace.subjectId,
    });
    const model = accountMenuModelOf(snapshot, labels, undefined);

    it('adds Set as default and Sign out of all accounts', () => {
      expect(idsOf(model)).toEqual([
        'profile',
        'set-default',
        'add-account',
        'sign-out',
        'sign-out-all',
      ]);
    });

    it('falls back to the subject for an account with no label', () => {
      expect(model.subjectLabel).toBe('grace@example.com');
    });

    it('marks the default account, and only when there is a choice', () => {
      expect(model.identities.map((identity) => identity.detail)).toEqual([
        labels.defaultAccount,
        undefined,
      ]);
    });

    it('lets the default be set from an account that is not it', () => {
      expect(model.actions.find((action) => action.id === 'set-default')?.disabled).toBe(false);
    });

    it('disables Set as default on the default account itself', () => {
      const onDefault = accountMenuModelOf({ ...snapshot, activeSlot: 'ada' }, labels, undefined);
      expect(onDefault.actions.find((action) => action.id === 'set-default')?.disabled).toBe(true);
    });
  });

  describe('for an account whose session ended', () => {
    const snapshot = snapshotOf({
      accounts: [ada, grace],
      activeSlot: 'ada',
      defaultSlot: 'ada',
      statuses: { ada: 'signed-out', grace: 'signed-in' },
    });
    const model = accountMenuModelOf(snapshot, labels, undefined);

    it('offers only the way out of the accounts: Profile, Add and Set-as-default would act on nobody', () => {
      expect(idsOf(model)).toEqual(['sign-out', 'sign-out-all']);
    });

    it('says what happened to the account and what to do', () => {
      expect(model.identities[0]?.detail).toContain(labels.signedOutAccount);
      expect(model.triggerLabel).toBe(labels.choose);
      expect(model.heading).toBe(labels.accounts);
    });
  });

  describe('for a fresh account being added', () => {
    it('lists the remembered accounts and offers to sign out of them all, and nothing that needs a session', () => {
      const snapshot = snapshotOf({
        accounts: [ada, grace],
        activeSlot: 'fresh',
        defaultSlot: 'ada',
        statuses: { ada: 'signed-in', grace: 'signed-in' },
      });
      const model = accountMenuModelOf(snapshot, labels, undefined);
      expect(idsOf(model)).toEqual(['sign-out-all']);
      expect(model.actions[0]?.separated).toBe(true);
      expect(model.subjectLabel).toBe(labels.notSignedIn);
      expect(model.identities.every((identity) => !identity.active)).toBe(true);
    });
  });

  describe('with no account at all', () => {
    it('offers nothing', () => {
      const model = accountMenuModelOf(snapshotOf(), labels, undefined);
      expect(model.actions).toEqual([]);
      expect(model.identities).toEqual([]);
    });
  });

  describe('while a sign-out runs', () => {
    const snapshot = snapshotOf({
      accounts: [ada, grace],
      activeSlot: 'ada',
      defaultSlot: 'ada',
      statuses: { ada: 'signed-in', grace: 'signed-in' },
      sessionSubject: ada.subjectId,
    });

    it('says it is signing out, on the entry that was pressed, and disables both', () => {
      const model = accountMenuModelOf(snapshot, labels, 'one');
      const signOut = model.actions.find((action) => action.id === 'sign-out');
      const all = model.actions.find((action) => action.id === 'sign-out-all');
      expect(signOut?.label).toBe(labels.signingOut);
      expect(all?.label).toBe(labels.signOutAll);
      expect(signOut?.disabled).toBe(true);
      expect(all?.disabled).toBe(true);
    });

    it('says it on the sign-out of all when that was pressed', () => {
      const model = accountMenuModelOf(snapshot, labels, 'all');
      expect(model.actions.find((action) => action.id === 'sign-out-all')?.label).toBe(
        labels.signingOut,
      );
      expect(model.actions.find((action) => action.id === 'sign-out')?.label).toBe(labels.signOut);
    });
  });

  it("names the session's subject when the active slot is not remembered yet", () => {
    const snapshot = snapshotOf({ activeSlot: 'new', sessionSubject: 'ada@example.com' });
    const model = accountMenuModelOf(snapshot, labels, undefined);
    expect(model.subjectLabel).toBe('ada@example.com');
    expect(model.heading).toBe(labels.signedInAs);
  });
});

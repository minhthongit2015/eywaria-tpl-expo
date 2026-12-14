/// <reference types="jest" />
import {
  ACCOUNTS_KEY,
  DEFAULT_KEY,
  createMemoryKeyValueStore,
  mountAccounts,
  settle,
  untilSnapshot,
  type MountedAccounts,
} from '../fixtures';

const labelOf = (app: MountedAccounts, slot: string): string | undefined =>
  app.controller.getSnapshot().accounts.find((account) => account.slot === slot)?.label;

const untilLabelled = (app: MountedAccounts, slot: string, label: string): Promise<unknown> =>
  untilSnapshot(app.controller, () => labelOf(app, slot) === label);

/** The name an account is shown by: read from its own profile once, kept with the account, never guessed. */
describe('NativeAccountsController: account labels', () => {
  it('reads the profile once when the account signs in and keeps the display name', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile({ displayName: 'Ann Lee', email: 'ann@example.test' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'default', 'Ann Lee');
    expect(client.getProfile).toHaveBeenCalledTimes(1);
    await app.unmount();
  });

  it('falls back to the email address when the display name is blank', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile({ displayName: '   ', email: 'ann@example.test' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'default', 'ann@example.test');
    await app.unmount();
  });

  it('keeps the label in the store, so a relaunch shows the name at once', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile({ displayName: 'Ann' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'default', 'Ann');
    await app.unmount();
    const relaunched = await mountAccounts({ store: app.store });
    expect(labelOf(relaunched, 'default')).toBe('Ann');
    await relaunched.unmount();
  });

  it('shows the subject, and does not read again, when the profile read is refused', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile(null);
    client.answer({ subjectId: 'ann' });
    await settle();
    expect(client.getProfile).toHaveBeenCalledTimes(1);
    expect(labelOf(app, 'default')).toBeUndefined();
    client.setConnectionLost(true);
    client.setConnectionLost(false);
    client.answer(null);
    client.answer({ subjectId: 'ann' });
    await settle();
    expect(client.getProfile).toHaveBeenCalledTimes(1);
    await app.unmount();
  });

  it('names an account remembered before labels existed, when it becomes the active one', async () => {
    const store = createMemoryKeyValueStore({
      [ACCOUNTS_KEY]: JSON.stringify([{ slot: 'one', subjectId: 'ann' }]),
      [DEFAULT_KEY]: 'one',
    });
    const app = await mountAccounts({ store });
    const client = app.host.client('one');
    client.setProfile({ displayName: 'Ann' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'one', 'Ann');
    await app.unmount();
  });

  it('reads nothing for an account that already has a label', async () => {
    const store = createMemoryKeyValueStore({
      [ACCOUNTS_KEY]: JSON.stringify([{ slot: 'one', subjectId: 'ann', label: 'Ann' }]),
      [DEFAULT_KEY]: 'one',
    });
    const app = await mountAccounts({ store });
    const client = app.host.client('one');
    client.setProfile({ displayName: 'Someone Else' });
    client.answer({ subjectId: 'ann' });
    await settle();
    expect(client.getProfile).not.toHaveBeenCalled();
    expect(labelOf(app, 'one')).toBe('Ann');
    await app.unmount();
  });

  it('reads nothing for an account that is not the active one', async () => {
    const app = await mountAccounts();
    const slot = app.controller.addAccount();
    app.controller.switchAccount('default');
    const other = app.host.client(slot);
    other.setProfile({ displayName: 'Bob' });
    other.answer({ subjectId: 'bob' });
    await settle();
    expect(other.getProfile).not.toHaveBeenCalled();
    await app.unmount();
  });

  it('reads the profile again on refreshAccountLabel and keeps the new name', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile({ displayName: 'Ann' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'default', 'Ann');
    client.setProfile({ displayName: 'Ann Lee' });
    await app.controller.refreshAccountLabel();
    expect(labelOf(app, 'default')).toBe('Ann Lee');
    expect(client.getProfile).toHaveBeenCalledTimes(2);
    await app.unmount();
  });

  it('keeps the old name when a refresh is refused, and does not reject', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile({ displayName: 'Ann' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'default', 'Ann');
    client.setProfile(null);
    await expect(app.controller.refreshAccountLabel()).resolves.toBeUndefined();
    expect(labelOf(app, 'default')).toBe('Ann');
    await app.unmount();
  });

  it('refreshes nothing when there is no session', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    await app.controller.refreshAccountLabel();
    expect(client.getProfile).not.toHaveBeenCalled();
    await app.unmount();
  });

  it('drops the label of the person who left and reads the one who signed in under the slot', async () => {
    const app = await mountAccounts();
    const client = app.host.client('default');
    client.setProfile({ displayName: 'Ann' });
    client.answer({ subjectId: 'ann' });
    await untilLabelled(app, 'default', 'Ann');
    client.answer(null);
    client.setProfile({ displayName: 'Bob' });
    client.answer({ subjectId: 'bob' });
    expect(labelOf(app, 'default')).toBeUndefined();
    await untilLabelled(app, 'default', 'Bob');
    expect(client.getProfile).toHaveBeenCalledTimes(2);
    await app.unmount();
  });
});

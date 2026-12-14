import {
  AccountSignOutFailure,
  BrowserAccountRegistryImpl,
  getAccountProfile,
  isAccountSlot,
  signOutAccounts,
  type BrowserAccountRegistry,
} from '@eywaria/eywaria-client';
import type { NativeAccountClient, NativeClientSnapshot } from '../client';
import { nativeSessionPhaseOf, type NativeAccountStatus } from '../session';
import { newNativeAccountSlot } from '../slot';
import type { AsyncStorageAccountsPortImpl } from '../store';
import {
  createNativeAccountSessionResumption,
  type NativeAccountSessionResumption,
} from '../resumption';
import type { NativeAccountsController } from './NativeAccountsController';
import type { NativeAccountsControllerOptions } from './NativeAccountsControllerOptions';
import type { NativeAccountsSnapshot } from './NativeAccountsSnapshot';

interface OpenedClient {
  readonly client: NativeAccountClient;
  readonly unsubscribe: () => void;
}

/**
 * Which account the app is acting as, and the live client that belongs to it - the framework-neutral port of the SolidJS
 * `BrowserAccountsProvider`, behaviour for behaviour, over an external store instead of signals.
 *
 * The registry (`@eywaria/eywaria-client`) owns what must never disagree - the remembered accounts and the default slot
 * in storage, the active slot - and this class adds the one thing it cannot know: the clients. It keeps one client per
 * slot it has opened, shows the active one, and tells its subscribers whenever anything they read changed.
 *
 * ## One account's session ending
 *
 * An account whose session ends (it expired, was revoked) is reported by `statusOf` as signed out and stays in the list; only
 * that account is affected, and the others keep their clients and sessions. Signing in again under its slot replaces the
 * remembered subject.
 *
 * ## The name an account is shown by
 *
 * A self-registered account's subject is a generated id its person never saw. When the active account's session appears and
 * it has no label kept yet, its own profile is read once and the display name (else the email address) kept as its label.
 * A refusal leaves the label empty and the subject is shown; it is not read again until the account signs in again.
 *
 * ## Saved sign-ins
 *
 * Given `sessionResumption`, each account's credential is kept in the store under `<storageNamespace>.<slot>`, so accounts
 * are independent: signing out one removes only its own. Only the active account is resumed: another account is tried when it is
 * switched to, never in the background. `createNativeAccountSessionResumption` has the rules.
 */
export class NativeAccountsControllerImpl implements NativeAccountsController {
  readonly #host: NativeAccountsControllerOptions['host'];
  readonly #registry: BrowserAccountRegistry;
  readonly #port: AsyncStorageAccountsPortImpl;
  readonly #resumption: NativeAccountSessionResumption | undefined;
  readonly #opened = new Map<string, OpenedClient>();
  readonly #disposals = new Map<string, Promise<void>>();
  readonly #listeners = new Set<() => void>();
  /** Slot to the subject whose profile has been read for it: a refused read is not repeated. */
  readonly #labelRead = new Map<string, string>();
  /** Slots whose session this controller ended on the server in the sign-out under way: their credential's family ended with it. */
  readonly #sessionEnded = new Set<string>();
  /** Slots whose sign-out call is in flight: the "no session" it causes is the person's own act, not an expiry to resume from. */
  readonly #signingOut = new Set<string>();
  readonly #unsubscribeRegistry: () => void;
  #activeClient: NativeAccountClient;
  #shownSlot: string;
  #snapshot: NativeAccountsSnapshot;
  #statuses: ReadonlyMap<string, NativeAccountStatus>;
  #ready = false;
  #disposed = false;

  constructor(options: NativeAccountsControllerOptions, port: AsyncStorageAccountsPortImpl) {
    const { host, definition, storageNamespace, sessionResumption } = options;
    this.#host = host;
    this.#port = port;
    this.#registry = new BrowserAccountRegistryImpl(port);
    this.#resumption =
      sessionResumption === undefined
        ? undefined
        : createNativeAccountSessionResumption({
            store: sessionResumption.store,
            clientId: sessionResumption.clientId ?? definition.id,
            ...(sessionResumption.clientKind === undefined
              ? {}
              : { clientKind: sessionResumption.clientKind }),
            storageNamespace,
            onPendingChanged: () => this.#publish(),
          });
    this.#shownSlot = this.#registry.snapshot().activeSlot;
    this.#activeClient = this.#clientOf(this.#shownSlot);
    const composed = this.#compose();
    this.#snapshot = composed.snapshot;
    this.#statuses = composed.statuses;
    this.#unsubscribeRegistry = this.#registry.subscribe(() => this.#onRegistryChanged());
    this.#ready = true;
    // What the SolidJS provider's effects do on mount: remember a session that is already there, name it, and tell the resumption.
    this.#observeActive();
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  getSnapshot(): NativeAccountsSnapshot {
    return this.#snapshot;
  }

  activeClient(): NativeAccountClient {
    return this.#activeClient;
  }

  addAccount(): string {
    const slot = newNativeAccountSlot();
    this.#registry.activate(slot);
    return slot;
  }

  switchAccount(slot: string): void {
    if (isAccountSlot(slot)) this.#registry.activate(slot);
  }

  setDefaultAccount(): void {
    this.#registry.setDefault(this.#registry.snapshot().activeSlot);
  }

  rememberActiveAccount(): void {
    const subjectId = this.#activeClient.snapshot().session?.subject.id;
    if (subjectId) this.#registry.remember(this.#registry.snapshot().activeSlot, subjectId);
  }

  async refreshAccountLabel(): Promise<void> {
    const { activeSlot } = this.#registry.snapshot();
    const subjectId = this.#activeClient.snapshot().session?.subject.id;
    if (subjectId) await this.#readLabel(activeSlot, subjectId);
  }

  async signOutAccount(slot: string = this.#registry.snapshot().activeSlot): Promise<void> {
    await this.#endSession(slot);
    await this.#forgetCredential(slot, !this.#sessionEnded.delete(slot));
    this.#forgetEnded(slot);
    this.#followActiveSlot();
  }

  async signOutAllAccounts(): Promise<void> {
    const { accounts, activeSlot } = this.#registry.snapshot();
    const slots = [...new Set([...accounts.map((account) => account.slot), activeSlot])];
    const ended: string[] = [];
    let failure: AccountSignOutFailure | undefined;
    try {
      await signOutAccounts(
        slots,
        (slot) => this.#endSession(slot),
        (slot) => ended.push(slot),
      );
    } catch (error) {
      if (!(error instanceof AccountSignOutFailure)) throw error;
      failure = error;
    }
    await Promise.all(
      ended.map((slot) => this.#forgetCredential(slot, !this.#sessionEnded.delete(slot))),
    );
    // Forgotten once every session is settled, so the app moves once, not once per account.
    if (failure) ended.forEach((slot) => this.#registry.forget(slot));
    else this.#registry.forgetAll();
    for (const slot of [...this.#opened.keys()]) {
      if (!failure?.failedSlots.includes(slot)) void this.#dispose(slot);
    }
    this.#followActiveSlot();
    if (failure) throw failure;
  }

  async forgetActiveAccount(): Promise<void> {
    const forgottenSlot = this.#registry.snapshot().activeSlot;
    // Before the client is closed: its session is gone, so nothing ended the credential's family.
    if (this.#resumption) await this.#forgetCredential(forgottenSlot, true);
    this.#registry.forget(forgottenSlot);
    const disposal = this.#dispose(forgottenSlot);
    this.#followActiveSlot();
    await disposal;
  }

  deviceIdOf(slot: string = this.#registry.snapshot().activeSlot): Promise<string | undefined> {
    return this.#resumption?.deviceIdOf(slot) ?? Promise.resolve(undefined);
  }

  checkSession(): Promise<void> {
    return this.#activeClient.checkSession();
  }

  async dispose(): Promise<void> {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#unsubscribeRegistry();
    this.#registry.dispose();
    for (const { unsubscribe } of this.#opened.values()) unsubscribe();
    this.#opened.clear();
    this.#listeners.clear();
    try {
      await Promise.all([...this.#disposals.values()]);
      await this.#host.dispose();
    } finally {
      await this.#port.flush();
    }
  }

  /** The client of `slot`, opened when this controller has none for it yet (or the host made a new one). */
  #clientOf(slot: string): NativeAccountClient {
    const client = this.#host.open(slot);
    const known = this.#opened.get(slot);
    if (known?.client !== client) {
      known?.unsubscribe();
      this.#opened.set(slot, {
        client,
        unsubscribe: client.subscribe(() => this.#onClientChanged(slot, client)),
      });
    }
    return client;
  }

  /** Shows the client of the active slot; true when that is another object than before. */
  #showActiveClient(): boolean {
    const client = this.#clientOf(this.#registry.snapshot().activeSlot);
    const changed = client !== this.#activeClient;
    if (changed) this.#activeClient = client;
    return changed;
  }

  /**
   * After something closed clients: shows the active slot's client (a slot signed out and forgotten gets a fresh, signed-out one),
   * and when it is another object, observes it - what the effects of the SolidJS provider re-run on.
   */
  #followActiveSlot(): void {
    if (this.#showActiveClient()) this.#observeActive();
    this.#publish();
  }

  /** Closes a slot's client and forgets what is known of it. Never rejects; a second call joins the first. */
  #dispose(slot: string): Promise<void> {
    const entry = this.#opened.get(slot);
    if (!entry) return this.#disposals.get(slot) ?? Promise.resolve();
    entry.unsubscribe();
    this.#opened.delete(slot);
    this.#resumption?.release(slot);
    const disposal = this.#host.dispose(slot).then(
      () => undefined,
      () => undefined,
    );
    this.#disposals.set(slot, disposal);
    void disposal.then(() => {
      if (this.#disposals.get(slot) === disposal) this.#disposals.delete(slot);
    });
    return disposal;
  }

  /** A slot nobody signed in under is left behind when the app moves off it: its client is closed. */
  #isAbandoned(slot: string): boolean {
    const { accounts, defaultSlot } = this.#registry.snapshot();
    return (
      !accounts.some((account) => account.slot === slot) &&
      slot !== defaultSlot &&
      !this.#opened.get(slot)?.client.snapshot().session
    );
  }

  /** Ends one slot's session on the server; an account the server already answered as signed out has none to end. */
  async #endSession(slot: string): Promise<void> {
    const client = this.#clientOf(slot);
    const { session, sessionKnown } = client.snapshot();
    if (sessionKnown && !session) return;
    this.#signingOut.add(slot);
    try {
      await client.client.signOut();
    } finally {
      this.#signingOut.delete(slot);
    }
    if (!client.snapshot().session) this.#sessionEnded.add(slot);
  }

  /** Removes a slot's credential; the server is asked to end its family unless the sign-out just made already did. */
  async #forgetCredential(slot: string, endServerSide: boolean): Promise<void> {
    await this.#resumption?.forget(slot, this.#clientOf(slot).client, endServerSide);
  }

  /** Drops a slot whose session has ended, closing its client. The active client follows the registry. */
  #forgetEnded(slot: string): void {
    this.#registry.forget(slot);
    void this.#dispose(slot);
  }

  async #readLabel(slot: string, subjectId: string): Promise<void> {
    this.#labelRead.set(slot, subjectId);
    const entry = this.#opened.get(slot);
    if (!entry) return;
    try {
      const profile = await getAccountProfile(entry.client.client);
      this.#registry.relabel(slot, subjectId, profile.displayName.trim() || profile.email);
    } catch {
      // Refused or unreachable: the subject stays the account's name, which is the honest fallback.
    }
  }

  /**
   * What follows from the active client's state: its session is remembered under the active slot, named once when it has no
   * label, and reported to the resumption. Idempotent, so it may run on every change.
   */
  #observeActive(): void {
    const { activeSlot } = this.#registry.snapshot();
    const client = this.#activeClient;
    const { session, sessionKnown } = client.snapshot();
    const subjectId = session?.subject.id;
    if (subjectId !== undefined) {
      this.#registry.remember(activeSlot, subjectId);
      const kept = this.#registry
        .snapshot()
        .accounts.find((account) => account.slot === activeSlot);
      if (kept?.label === undefined && this.#labelRead.get(activeSlot) !== subjectId) {
        void this.#readLabel(activeSlot, subjectId);
      }
    }
    // A sign-out in flight is not a session that ended by itself: resuming from it would spend the credential being removed.
    if (!this.#signingOut.has(activeSlot)) {
      this.#resumption?.observe(activeSlot, client, subjectId, sessionKnown);
    }
  }

  #onClientChanged(slot: string, client: NativeAccountClient): void {
    if (this.#disposed || this.#opened.get(slot)?.client !== client) return;
    if (client === this.#activeClient) this.#observeActive();
    this.#publish();
  }

  #onRegistryChanged(): void {
    if (this.#disposed) return;
    const { activeSlot } = this.#registry.snapshot();
    if (activeSlot !== this.#shownSlot) {
      const left = this.#shownSlot;
      this.#shownSlot = activeSlot;
      const changed = this.#showActiveClient();
      if (this.#isAbandoned(left)) void this.#dispose(left);
      if (changed) this.#observeActive();
    }
    this.#publish();
  }

  #compose(): {
    snapshot: NativeAccountsSnapshot;
    statuses: ReadonlyMap<string, NativeAccountStatus>;
  } {
    const { accounts, activeSlot, defaultSlot } = this.#registry.snapshot();
    const active = this.#activeClient.snapshot();
    // Only an account with no session has a saved sign-in still to be tried; a signed-in one has its next episode armed, not pending.
    const resumptionPending = !active.session && (this.#resumption?.pending(activeSlot) ?? false);
    const statuses = new Map<string, NativeAccountStatus>();
    for (const [slot, { client }] of this.#opened) statuses.set(slot, statusOf(client.snapshot()));
    const snapshot: NativeAccountsSnapshot = Object.freeze({
      accounts,
      activeSlot,
      defaultSlot,
      phase: nativeSessionPhaseOf(active, resumptionPending),
      active,
      statusOf: (slot: string): NativeAccountStatus => statuses.get(slot) ?? 'unknown',
      resumptionPending,
    });
    return { snapshot, statuses };
  }

  /** Publishes a new snapshot when any piece of it changed. */
  #publish(): void {
    if (!this.#ready || this.#disposed) return;
    const { snapshot, statuses } = this.#compose();
    const previous = this.#snapshot;
    if (
      snapshot.accounts === previous.accounts &&
      snapshot.activeSlot === previous.activeSlot &&
      snapshot.defaultSlot === previous.defaultSlot &&
      snapshot.phase === previous.phase &&
      snapshot.active === previous.active &&
      snapshot.resumptionPending === previous.resumptionPending &&
      sameStatuses(statuses, this.#statuses)
    ) {
      return;
    }
    this.#snapshot = snapshot;
    this.#statuses = statuses;
    for (const listener of [...this.#listeners]) listener();
  }
}

function statusOf(client: NativeClientSnapshot): NativeAccountStatus {
  if (client.session) return 'signed-in';
  return client.sessionKnown ? 'signed-out' : 'unknown';
}

function sameStatuses(
  left: ReadonlyMap<string, NativeAccountStatus>,
  right: ReadonlyMap<string, NativeAccountStatus>,
): boolean {
  if (left.size !== right.size) return false;
  for (const [slot, status] of left) if (right.get(slot) !== status) return false;
  return true;
}

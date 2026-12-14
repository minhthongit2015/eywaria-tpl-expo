import type {
  NativeAccountStatus,
  NativeAccountsSnapshot,
  NativeClientSnapshot,
} from '@eywaria-tpl-expo/client';

export interface SnapshotOptions {
  readonly accounts?: readonly { slot: string; subjectId: string; label?: string }[];
  readonly activeSlot?: string;
  readonly defaultSlot?: string;
  /** The status of each slot; a slot not listed is `unknown`. */
  readonly statuses?: Readonly<Record<string, NativeAccountStatus>>;
  /** The subject the active client has a session for; none when absent. */
  readonly sessionSubject?: string;
}

/** An immutable accounts snapshot with just what a test says; the rest is the signed-out, nothing-remembered default. */
export function snapshotOf(options: SnapshotOptions = {}): NativeAccountsSnapshot {
  const active: NativeClientSnapshot = {
    session:
      options.sessionSubject === undefined
        ? null
        : ({ subject: { id: options.sessionSubject } } as NativeClientSnapshot['session']),
    sessionKnown: true,
    connectionLost: false,
    clientError: false,
  };
  const statuses = options.statuses ?? {};
  return {
    accounts: options.accounts ?? [],
    activeSlot: options.activeSlot ?? 'default',
    defaultSlot: options.defaultSlot ?? 'default',
    phase: active.session ? 'signed-in' : 'signed-out',
    active,
    statusOf: (slot) => statuses[slot] ?? 'unknown',
    resumptionPending: false,
  };
}

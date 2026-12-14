import type { NativeAccountClient } from '@eywaria-tpl-expo/client';
import type { FakeShellServer } from './FakeShellServer';

/** One slot's client as the accounts controller uses it: a scriptable session, a sign-out, a profile, and a shell's server. */
export interface FakeAccountClient extends NativeAccountClient {
  readonly slot: string;
  /** The server's answer changes: a session appears (`{ subjectId }`) or ends (`null`). Says nothing when it changed nothing. */
  answer(session: { subjectId: string } | null): void;
  /** The connection failed, or opens again. */
  setConnectionLost(lost: boolean): void;
  readonly signOut: jest.Mock;
  readonly checkSession: jest.Mock;
  /** What the account's own profile says; `null` makes the server refuse the read. */
  setProfile(profile: { displayName: string; email?: string } | null): void;
  readonly getProfile: jest.Mock;
  readonly server: FakeShellServer;
}

/**
 * The vocabulary an app reads a session in.
 *
 * | Path                    | Owns                                                       |
 * | ----------------------- | ---------------------------------------------------------- |
 * | `NativeSessionPhase`    | What the app may show: checking, unreachable, in, out      |
 * | `NativeAccountStatus`   | What one remembered account's session is known to be       |
 * | `nativeSessionPhaseOf`  | The table from a client's snapshot to the phase            |
 */
export type { NativeAccountStatus } from './NativeAccountStatus';
export type { NativeSessionPhase } from './NativeSessionPhase';
export { nativeSessionPhaseOf } from './nativeSessionPhaseOf';

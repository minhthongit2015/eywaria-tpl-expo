import type {
  NativeAccountStatus,
  NativeAccountsController,
  NativeAccountsSnapshot,
} from '@eywaria-tpl-expo/client';
import { untilSnapshot } from './untilSnapshot';

/** Resolves when `slot` is known to be in `status`, by subscription. */
export function untilStatus(
  controller: NativeAccountsController,
  slot: string,
  status: NativeAccountStatus,
): Promise<NativeAccountsSnapshot> {
  return untilSnapshot(controller, (snapshot) => snapshot.statusOf(slot) === status);
}

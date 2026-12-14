import { DEVICE } from './DEVICE';
import { ObservedSessionResumptionStore } from './ObservedSessionResumptionStore';
import { scopeOf } from './scopeOf';

/** A saved-sign-in store that already holds a credential for each of `slots`, named `rsm1.<slot>.held`. */
export async function storeHolding(...slots: string[]): Promise<ObservedSessionResumptionStore> {
  const store = new ObservedSessionResumptionStore();
  for (const slot of slots) {
    await store.set(scopeOf(slot), { credential: `rsm1.${slot}.held`, deviceId: DEVICE });
  }
  return store;
}

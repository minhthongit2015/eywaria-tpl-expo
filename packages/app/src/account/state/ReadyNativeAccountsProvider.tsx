import type { NativeAccountsController } from '@eywaria-tpl-expo/client';
import { useMemo, useSyncExternalStore, type PropsWithChildren } from 'react';
import { NativeAccountsContext } from './NativeAccountsContext';
import type { NativeAccountsConfig } from './NativeAccountsConfig';

export interface ReadyNativeAccountsProviderProps extends PropsWithChildren {
  readonly controller: NativeAccountsController;
  readonly config: NativeAccountsConfig;
}

/** Hands the ready controller's snapshot to the tree, drawing again whenever the snapshot changes. */
export function ReadyNativeAccountsProvider(props: ReadyNativeAccountsProviderProps) {
  const { controller, config, children } = props;
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
  const value = useMemo(
    () => ({ status: 'ready' as const, controller, snapshot, config }),
    [controller, snapshot, config],
  );
  return <NativeAccountsContext.Provider value={value}>{children}</NativeAccountsContext.Provider>;
}

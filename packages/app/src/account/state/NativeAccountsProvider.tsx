import {
  createNativeAccountsController,
  createNativeClientHost,
  type NativeAccountsController,
} from '@eywaria-tpl-expo/client';
import { useEffect, useRef, useState } from 'react';
import { NativeAccountsContext } from './NativeAccountsContext';
import type { NativeAccountsProviderProps } from './NativeAccountsProviderProps';
import type { NativeAccountsState } from './NativeAccountsState';
import { ReadyNativeAccountsProvider } from './ReadyNativeAccountsProvider';

const WAITING: Readonly<Record<'loading' | 'failed', NativeAccountsState>> = {
  loading: { status: 'loading' },
  failed: { status: 'failed' },
};

type Opening =
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | {
      readonly status: 'ready';
      readonly controller: NativeAccountsController;
    };

/**
 * Opens the device's accounts once and holds them for the whole app: the registry of remembered accounts, one
 * client per account, the saved sign-ins. The counterpart of the web kit's `BrowserAccountsProvider`.
 *
 * Opening reads the device once, so the first draw has no accounts yet (`loading`); the app does not wait for
 * it, and neither does a failure to open stop the app - it goes on with no accounts (`failed`) and the screens
 * that need them say so. The active account is not part of an address: there is none on a device, so the app
 * opens on the default account and a switch changes it in memory.
 */
export function NativeAccountsProvider(props: NativeAccountsProviderProps) {
  const [opening, setOpening] = useState<Opening>({ status: 'loading' });
  // What opening needs is read once, on mount: a changed prop is a different app, not a re-render.
  const options = useRef(props);

  useEffect(() => {
    let alive = true;
    let opened: NativeAccountsController | undefined;
    const {
      definition,
      environment,
      onBrowserPage,
      storageNamespace,
      store,
      sessionResumption,
      config,
    } = options.current;
    void (async () => {
      const host = await createNativeClientHost({
        definition,
        environment,
        onBrowserPage,
        // The origin the app registered is the one its mailed links return to, so a device says it on its sockets too.
        nativeOrigin: config.returnOrigin,
      });
      opened = await createNativeAccountsController({
        host,
        definition,
        storageNamespace,
        store,
        ...(sessionResumption === undefined ? {} : { sessionResumption }),
      });
      if (alive) setOpening({ status: 'ready', controller: opened });
      else await opened.dispose();
    })().catch((error: unknown) => {
      console.warn('[eywaria-tpl-expo] running without accounts', error);
      if (alive) setOpening({ status: 'failed' });
    });
    return () => {
      alive = false;
      void opened?.dispose();
    };
  }, []);

  if (opening.status !== 'ready') {
    return (
      <NativeAccountsContext.Provider value={WAITING[opening.status]}>
        {props.children}
      </NativeAccountsContext.Provider>
    );
  }
  return (
    <ReadyNativeAccountsProvider controller={opening.controller} config={props.config}>
      {props.children}
    </ReadyNativeAccountsProvider>
  );
}

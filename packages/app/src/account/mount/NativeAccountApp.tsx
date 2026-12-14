import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  readExpoAccountReturnOrigin,
  readExpoEywariaEnvironment,
  runsInBrowserPage,
} from '@eywaria-tpl-expo/client';
import { useMemo } from 'react';
import { ACCOUNT_LABELS } from '../labels/ACCOUNT_LABELS';
import { ACCOUNT_MENU_LABELS } from '../labels/ACCOUNT_MENU_LABELS';
import { NativeAccountsProvider } from '../state/NativeAccountsProvider';
import type { NativeAccountsConfig } from '../state/NativeAccountsConfig';
import { AccountGate } from './AccountGate';
import { AccountSessionCheck } from './AccountSessionCheck';
import type { NativeAccountAppProps } from './NativeAccountAppProps';

/**
 * The one mount that gives an app the accounts: the device's accounts (several at once, remembered across
 * launches), the session check of the active one, and what the app's screens do when there is no session. The
 * counterpart of the web kit's `MultiAccountApp`.
 *
 * It reads where the server is and whether this is a device or a browser page, so the call site names only what
 * is the app's: its definition, its client id, its tenant, whether it needs an account at all and how a sign-in
 * is kept. The screens of the account routes (`SignInScreen`, `RegisterScreen`, ...) and the header's
 * `AccountEntry` stand under it.
 */
export function NativeAccountApp(props: NativeAccountAppProps) {
  const { definition, clientId, tenant, sessionRequired = false, sessionResumption } = props;
  const onBrowserPage = runsInBrowserPage();
  const environment = useMemo(() => readExpoEywariaEnvironment(), []);
  const config = useMemo<NativeAccountsConfig>(
    () => ({
      clientId,
      tenant,
      // A browser page's own origin is where its mailed links come back to; a device has none, so it is configured.
      returnOrigin: onBrowserPage ? undefined : readExpoAccountReturnOrigin(),
      labels: { ...ACCOUNT_LABELS, ...props.labels },
      menuLabels: props.menuLabels ?? ACCOUNT_MENU_LABELS,
      onDevice: !onBrowserPage,
      sessionRequired,
    }),
    [clientId, tenant, onBrowserPage, props.labels, props.menuLabels, sessionRequired],
  );

  return (
    <NativeAccountsProvider
      definition={definition}
      storageNamespace={props.storageNamespace ?? definition.id}
      store={AsyncStorage}
      environment={environment}
      onBrowserPage={onBrowserPage}
      sessionResumption={sessionResumption}
      config={config}
    >
      <AccountSessionCheck />
      <AccountGate sessionRequired={sessionRequired} checkingLabel={props.checkingLabel}>
        {props.children}
      </AccountGate>
    </NativeAccountsProvider>
  );
}

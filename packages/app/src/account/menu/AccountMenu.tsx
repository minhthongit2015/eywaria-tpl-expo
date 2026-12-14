import { useRouter, type Href } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../ui';
import { accountPagePath } from '../kit/account/paths/accountPagePath';
import { useNativeAccounts } from '../state/useNativeAccounts';
import { AccountButton, AccountHeading, AccountNotice, MIN_TARGET } from '../ui';
import type { AccountMenuAction } from './AccountMenuAction';
import { accountMenuModelOf } from './accountMenuModelOf';
import { useAccountSignOut } from './useAccountSignOut';

/**
 * The account affordance of an app that signs in several accounts: who the app is acting as, the other accounts
 * to switch to, Add account, Profile, Sign out and Sign out of all accounts. The counterpart of the web kit's
 * `AccountSwitcherMenu`, over the device's accounts (`NativeAccountsProvider`), in the same words.
 *
 * The menu holds no account state of its own: switching, adding and signing out are the controller's. A sign-out
 * that cannot reach the server says so with Retry and forgets nothing until it succeeds.
 */
export function AccountMenu() {
  const { controller, snapshot, config } = useNativeAccounts();
  const router = useRouter();
  const colors = useColors();
  const labels = config.menuLabels;
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const signOut = useAccountSignOut(controller, labels, close);
  const model = useMemo(
    () => accountMenuModelOf(snapshot, labels, signOut.busy),
    [snapshot, labels, signOut.busy],
  );
  const go = (path: string): void => router.push(path as Href);

  const choose = (action: AccountMenuAction): void => {
    switch (action.id) {
      case 'profile':
        close();
        go(accountPagePath('profile'));
        break;
      case 'set-default':
        controller.setDefaultAccount();
        break;
      case 'add-account':
        // The new account has no session: the sign-in screen is where it gets one.
        controller.addAccount();
        close();
        go(accountPagePath('sign-in'));
        break;
      case 'sign-out':
        void signOut.run('one');
        break;
      case 'sign-out-all':
        void signOut.run('all');
        break;
    }
  };

  const initial = Array.from(model.subjectLabel)[0]?.toUpperCase() ?? '?';

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={model.triggerLabel}
        accessibilityState={{ expanded: open }}
        hitSlop={4}
        onPress={() => setOpen(true)}
        style={styles.trigger}
      >
        <View style={[styles.avatar, { backgroundColor: colors.tint }]}>
          <Text style={[styles.initial, { color: colors.onTint }]}>{initial}</Text>
        </View>
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={close}
        accessibilityViewIsModal
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={labels.close}
          onPress={close}
          style={styles.backdrop}
        />
        <View
          style={[styles.sheet, { backgroundColor: colors.background, borderColor: colors.border }]}
        >
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            keyboardShouldPersistTaps="handled"
          >
            <AccountHeading level="section">{model.heading}</AccountHeading>
            {model.identities.map((identity) => (
              <Pressable
                key={identity.slot}
                accessibilityRole="button"
                accessibilityLabel={
                  identity.detail === undefined
                    ? identity.label
                    : `${identity.label}. ${identity.detail}`
                }
                accessibilityState={{ selected: identity.active }}
                onPress={() => {
                  controller.switchAccount(identity.slot);
                  close();
                }}
                style={[
                  styles.row,
                  {
                    borderColor: identity.active ? colors.tint : colors.border,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                <Text style={[styles.rowLabel, { color: colors.text }]}>{identity.label}</Text>
                {identity.detail === undefined ? null : (
                  <Text style={[styles.rowDetail, { color: colors.muted }]}>{identity.detail}</Text>
                )}
              </Pressable>
            ))}
            {model.actions.map((action) => (
              <View key={action.id} style={action.separated ? styles.separated : undefined}>
                <AccountButton
                  variant={
                    action.id === 'sign-out' || action.id === 'sign-out-all' ? 'secondary' : 'link'
                  }
                  label={action.label}
                  busy={
                    (action.id === 'sign-out' && signOut.busy === 'one') ||
                    (action.id === 'sign-out-all' && signOut.busy === 'all')
                  }
                  disabled={action.disabled === true}
                  onPress={() => choose(action)}
                />
              </View>
            ))}
            {signOut.failure === undefined ? null : (
              <>
                <AccountNotice tone="error">{signOut.failure}</AccountNotice>
                <AccountButton label={labels.retry} onPress={signOut.retry} />
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minWidth: MIN_TARGET,
    minHeight: MIN_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontSize: 16, fontWeight: '700' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '80%',
    borderTopWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetContent: { padding: 20, gap: 12 },
  row: {
    minHeight: MIN_TARGET,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    gap: 2,
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 16, fontWeight: '600' },
  rowDetail: { fontSize: 14 },
  separated: { marginTop: 8 },
});

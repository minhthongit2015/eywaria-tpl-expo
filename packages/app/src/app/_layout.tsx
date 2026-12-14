import { runsInBrowserPage } from '@eywaria-tpl-expo/client';
import { mobileEywarianDef } from '@eywaria-tpl-expo/eywarian';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import {
  ACCOUNT_LABELS,
  AccountEntry,
  LOCAL_TENANT,
  NativeAccountApp,
  shellSessionResumption,
} from '../account';
import { Colors } from '../ui';

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(Colors[scheme].background);
  }, [scheme]);

  /**
   * Accounts are what make the app addressable by the platform and by a person: the mount below opens the
   * device's accounts (several at once, remembered across launches), connects each signed-in account to the
   * Eywaria server and registers this app's definition for it.
   *
   * The app is local-first. `sessionRequired={false}` keeps every screen usable with no account, offline and
   * while the accounts are still opening: signing in is an addition (the entry in the header), never a gate,
   * and a phone with no connectivity must still get the app.
   *
   * A device has no session cookie, so a relaunch would sign the person out; the secure-store seam
   * (`secureStoreOfShell`) is what `shellSessionResumption` passes to keep a sign-in, and until the app
   * supplies it nothing is kept (see the README).
   */
  return (
    <NativeAccountApp
      definition={mobileEywarianDef}
      clientId={mobileEywarianDef.id}
      tenant={LOCAL_TENANT}
      sessionRequired={false}
      sessionResumption={shellSessionResumption(!runsInBrowserPage())}
    >
      <Stack screenOptions={{ headerRight: () => <AccountEntry /> }}>
        <Stack.Screen name="index" options={{ title: 'Home' }} />
        <Stack.Screen name="about" options={{ title: 'About' }} />
        <Stack.Screen name="preferences" options={{ title: 'Preferences' }} />
        <Stack.Screen name="account/sign-in" options={{ title: ACCOUNT_LABELS.signIn.title }} />
        <Stack.Screen name="account/register" options={{ title: ACCOUNT_LABELS.register.title }} />
        <Stack.Screen
          name="account/forgot-password"
          options={{ title: ACCOUNT_LABELS.forgotPassword.title }}
        />
        <Stack.Screen
          name="account/reset-password"
          options={{ title: ACCOUNT_LABELS.resetPassword.title }}
        />
        <Stack.Screen
          name="account/verify-email"
          options={{ title: ACCOUNT_LABELS.verifyEmail.landmark }}
        />
        <Stack.Screen
          name="account/confirm-email-change"
          options={{ title: ACCOUNT_LABELS.confirmEmailChange.title }}
        />
        <Stack.Screen name="account/profile" options={{ title: ACCOUNT_LABELS.profile.title }} />
        <Stack.Screen
          name="account/social-callback"
          options={{ title: ACCOUNT_LABELS.socialCallback.title }}
        />
      </Stack>
      <StatusBar style="auto" />
    </NativeAccountApp>
  );
}

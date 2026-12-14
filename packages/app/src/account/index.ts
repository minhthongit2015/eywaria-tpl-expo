/**
 * The account binding of this React Native app: several accounts on one device, the eight account screens,
 * the account menu and the header entry, over `@eywaria-tpl-expo/client`'s accounts model. It is
 * what `@eywaria-libs/ui-integrations`' `/account` and `/account-menu` are for a SolidJS app - that kit draws
 * with SolidJS and ui-library components, so a React Native app carries this counterpart itself, in the same
 * words (`kit/` mirrors the kit's label files byte for byte, held by a test).
 *
 * | Path        | Owns                                                                                 |
 * | ----------- | ------------------------------------------------------------------------------------ |
 * | `kit/`      | The kit's framework-neutral files, copied unchanged: labels, error words, paths      |
 * | `labels/`   | The words of the screens and of the menu, in English                                 |
 * | `paths/`    | Where the screens are, and the place a sign-in comes back to                         |
 * | `link/`     | The fragment of the link that opened a screen: where a mailed token arrives          |
 * | `session/`  | What keeps a sign-in across a relaunch: the secure-store seam                        |
 * | `state/`    | The provider, the hooks over the accounts, the session phase                         |
 * | `hooks/`    | The reads and the submit a screen is made of                                          |
 * | `social/`   | The provider flows (the web target)                                                  |
 * | `ui/`       | The pieces the screens are drawn with: fields, buttons, notices                      |
 * | `screens/`  | The eight account screens                                                            |
 * | `menu/`     | The account menu and the header entry                                                |
 * | `mount/`    | `NativeAccountApp`: the one call that holds it all                                   |
 */
export { AccountEntry, AccountMenu } from './menu';
export { NativeAccountApp } from './mount';
export {
  ConfirmEmailChangeScreen,
  ForgotPasswordScreen,
  ProfileScreen,
  RegisterScreen,
  ResetPasswordScreen,
  SignInScreen,
  SocialCallbackScreen,
  VerifyEmailScreen,
} from './screens';
export { shellSessionResumption } from './session';
export { NativeAccountsProvider, useNativeAccounts, useNativeSessionPhase } from './state';
export { accountPagePath } from './paths';
export { ACCOUNT_LABELS, ACCOUNT_MENU_LABELS } from './labels';
export { LOCAL_TENANT } from './LOCAL_TENANT';

# Copy sheet: the words only the native account binding says

Scope: the sentences of `packages/app/src/account` that the web kit does not already carry. Every other sentence of the
account screens (the sign-in, registration, recovery and profile pages, the failure for each account error code, the
menu's entries) is the web kit's, copied byte for byte into `account/kit/` and held to its source by
`tests/templates/reactNativeAccountKitMirror.test.ts`; their sheets are `libraries/ui-prebuilt`'s `templates/auth`
sheets, `libraries/ui-integrations/technical-docs/copy/account-copy.md` and `account-menu-copy.md`. A screen's frame
(heading, buttons, fields) takes its words from those; this sheet holds what a device adds.

## Voice declaration

The voice is the web kit's, so a person who uses both reads one product.

| Aspect | Declared |
| --- | --- |
| Attributes | calm, plain, direct |
| Rejected fourth attribute | apologetic (no "sorry", "unfortunately", "oops"; a failure says what happened and what to do) |
| Register | everyday English, second person; the product says "we" only for what the server did |
| Lexicon | account, sign in, server. Not: session, log in, user, backend, network error |
| Length budget | a button is one to three words; a notice is two short sentences, the second a next step |
| Never says | a code, a status number, the name of a module, the word "token" |

## Rows

| Id | Where shown | Text | Facts it states |
| --- | --- | --- | --- |
| `ACCOUNT_APP_CHECKING` | the line beside the progress mark while a required account is being checked at launch | Checking your account… | The app asks the server whether the account's sign-in is still good |
| `ACCOUNT_APP_UNREACHABLE` | the notice when the account check could not reach the server and the app needs an account | We cannot reach the server. Try again when you are connected. | The server did not answer; the sign-in is not judged expired |
| `ACCOUNT_APP_UNAVAILABLE` | the notice when the accounts could not be opened on this device | Accounts are not available right now. The rest of the app works as usual. | A failure to open the accounts never stops the app; its screens keep working |
| `ACCOUNT_APP_RETRY` | the button under the unreachable notice | Try again | The same check runs again |
| `ACCOUNT_APP_SIGN_IN` | the header entry while no account is signed in | Sign in | It opens the sign-in screen |
| `ACCOUNT_APP_ACCOUNT_REGION` | the accessible name of the header's account control group | Account | none |
| `ACCOUNT_MENU_CLOSE` | the accessible name of the control that closes the account menu sheet | Close | none |
| `ACCOUNT_PROFILE_SIGNED_OUT` | the notice on the profile screen when no account is signed in | Sign in to see your profile. | The profile needs a signed-in account; the screen offers the sign-in |
| `ACCOUNT_SIGN_IN_IDENTIFIER` | the sign-in field's name | Email address or account name | The server accepts either; a handle with no `@` goes as the account name |
| `ACCOUNT_SIGN_IN_IDENTIFIER_EMPTY` | the refusal when that field is empty | Enter your email address or account name. | none |
| `ACCOUNT_SIGN_IN_SUBTITLE` | the line under the sign-in heading | Use your email address or account name, and your password. | none |
| `ACCOUNT_SIGN_IN_FAILED` | the notice when the server refused the credentials | We could not sign you in. Check your email address or account name, and your password. | The same sentence for an unknown account and a wrong password |

## Cold-read and read-aloud record

Each row is one clause or one short sentence with its next step inside it; no row restates a state that a mark
already shows. The three rows that are not copied from the web (`ACCOUNT_APP_*`, `ACCOUNT_MENU_CLOSE`,
`ACCOUNT_PROFILE_SIGNED_OUT`) were read aloud at speaking pace and none was rephrased; the sign-in rows are the web
kit's own, so their cold read is theirs.

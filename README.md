# Mobile Cross-Platform App Template

TypeScript cross-platform mobile app template with Expo (React Native) + Expo Router, running on the New Architecture (JSI, Fabric, TurboModules) with Hermes as the default JS engine.

Scaffolded as a five-package Eywarian workspace.

| Package | Owns |
| --- | --- |
| `app` | The Expo project: native config, Expo Router routes, screens, and the local UI kit |
| `core` | UI-free persistence and the single `mobileCoreAPI` instance |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

There is no separate `ui` package. UI belongs inside the entry package by contract — a standalone
one alongside the app is a boundary violation, not a layering choice — so `ScreenContainer`, the
color tokens, and `useThemeColor` live in `packages/app/src/ui/`.

## ⚠️ Monorepo & Metro Caveat — read this before running

Expo/React Native apps conventionally expect the Expo project (`app.json`, entry point, native config) to live at the **workspace root**, or at minimum in a single self-contained app folder. Splitting an Expo Router app across multiple pnpm packages, as this template does, is **non-standard** and requires Metro to resolve modules across package boundaries — something its default configuration does not do.

What is configured, and what is unverified:

- ✅ The Expo project (`app.json`, entry point, routes, native config) lives in `packages/app`, and
  the app's own presentational kit lives inside it — one fewer package boundary for Metro to cross
  than the previous layout had.
- ✅ `packages/app/metro.config.js` sets `watchFolders` (the whole workspace, and the container it
  is scaffolded into) and `resolver.nodeModulesPaths` (the hoisted `node_modules` of both).
- ✅ `jest` and every package's `typecheck` run on CI for a scaffold of this template
  (`create-eywarian`'s `test:templates`).
- ✅ An `expo export --platform web --dev` was built on 2026-11-23, in a scratch copy whose
  `@eywaria/*` dependencies were linked to the eywaria sources, and its web page connected to a
  development server. It needed three fixes, now in `packages/app`: `metro.config.js` watches the
  enclosing pnpm workspace (the container), retries a relative `./x.js` import as the `x.ts` source
  the `@eywaria/*` packages ship, and prefers a package's `module` entry to a UMD `main`;
  `babel.config.js` strips TypeScript with `allowDeclareFields`.
- ❌ No build of a project scaffolded **into** the container, and no native build (`expo start
--android`/`--ios`), has been run.

**A human must, before trusting this template:**

1. Run `pnpm install` from the workspace root.
2. Run `pnpm dev` and work through whatever module-resolution errors Metro reports for the
   native targets; the web target bundles.
3. Expect to iterate on `packages/app/metro.config.js` — cross-package resolution in Expo/Metro
   monorepos (symlinks, haste map collisions, duplicate `react`/`react-native` instances) commonly
   needs more than `watchFolders` + `nodeModulesPaths`, depending on the exact versions in use.

The `.npmrc` setting `node-linker=hoisted` (kept at the workspace root, see below) remains essential for Expo+pnpm compatibility regardless of this restructuring — it's what makes a flat, npm-like `node_modules` layout available for both Metro and TypeScript to resolve against.

## Package Structure

```
.
├── package.json              # orchestration only — delegates to packages/* via pnpm -r / --filter
├── tsconfig.base.json         # shared TS compiler options, extended by every package's tsconfig.json
├── eslint.config.mjs          # shared flat ESLint config, resolved by every package's `lint` script
├── .prettierrc                # shared Prettier config
├── .npmrc                     # node-linker=hoisted — required for Expo+pnpm (see below)
└── packages/
    ├── app/                    # the Expo project — the entry package
    │   ├── app.json
    │   ├── babel.config.js
    │   ├── metro.config.js     # monorepo-aware Metro config (see caveat above)
    │   ├── expo-env.d.ts
    │   ├── assets/             # icon, adaptive-icon, splash-icon, favicon (placeholders)
    │   └── src/
    │       ├── app/            # Expo Router routes (file-based navigation)
    │       │   ├── _layout.tsx     # root Stack layout: the account mount, the header entry, the stack
    │       │   ├── index.tsx       # home screen ("/")
    │       │   ├── about.tsx       # about screen ("/about")
    │       │   ├── preferences.tsx # local persistence example ("/preferences")
    │       │   └── account/        # one route per account screen (sign-in, register, profile, ...)
    │       ├── account/        # the React Native binding of the account kit (see "Accounts")
    │       └── ui/             # the app's own presentational kit
    │           ├── ScreenContainer.tsx   # safe-area + theme-aware screen wrapper
    │           ├── useThemeColor.ts      # resolves a token for the active color scheme
    │           ├── theme.ts              # light/dark color tokens
    │           └── index.ts
    ├── core/src/{index.ts,usePersistedState.ts,MobileCoreAPI.ts,MobileCoreService.ts}
    ├── eywarian/src/{MobileEywarianAPI.ts,mobileEywarian.ts}
    ├── client/src/{accounts/,readExpoEywariaEnvironment.ts,readExpoAccountReturnOrigin.ts,runsInBrowserPage.ts}
    └── test/src/{ui,core,eywarian,client,app}/
```

### The preference is not in the screen

`MobileCoreService` owns the on-device store, and `usePersistedState` is the React binding over the
same key — `PREFERRED_NAME_KEY`, exported once so a literal cannot drift between the screen and the
service. A preference written by the Eywaria server through `eywarian.api.core` is the value the
next screen mount reads.

`core` and the other non-entry packages ship TypeScript source (`main`/`types` point at
`src/index.ts`); Metro and Babel transpile workspace packages the same way they transpile the app.
Their `build` script is `tsc --noEmit` — a type check, not an artifact.

### Registration lives in the account mount

`packages/app/src/app/_layout.tsx` mounts `NativeAccountApp`, which opens the device's accounts, connects
the signed-in account to the Eywaria server and registers the definition for it, once per account, and
disposes each client on unmount so a fast-refresh cycle does not leak a transport. Failure is shown or
logged, never thrown into the screens: a phone with no connectivity must still get the app.

## Getting Started

```bash
pnpm install       # install all workspace packages
pnpm dev           # start Metro for packages/app (see caveat above)
pnpm ios           # open in the iOS simulator
pnpm android       # open in the Android emulator
pnpm web           # open in a browser
pnpm test          # @eywaria-tpl-expo/test — the only package with test files
pnpm typecheck     # type-check every package
pnpm lint          # ESLint over the whole workspace root
pnpm format:check  # Prettier --check (non-mutating)
```

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package, and every
root script filters to `@eywaria-tpl-expo/*`: a bare `pnpm -r` from a generated project
would fan out across the whole Pandora container.

There is no `pnpm-lock.yaml` in the template: the generated project becomes a member of the Pandora
container workspace, whose root lockfile is the only one that describes the real graph.

## Capability Modules

- **Navigation** — Expo Router file-based routing (`packages/app/src/app/`).
- **Local persistence** — `packages/core/src/usePersistedState.ts` + `packages/app/src/app/preferences.tsx` demonstrate
  saving a preference with `@react-native-async-storage/async-storage`. This module is isolated on
  purpose: delete `usePersistedState.ts` (and its barrel export), `preferences.tsx`, and the
  `Stack.Screen name="preferences"` entry in `_layout.tsx` to remove it without touching anything else.

## UI library: a documented gap, not an exemption

Every other UI-bearing Eywarian template takes its generic UI from `@eywaria-libs/ui-library` and
its application frame from `@eywaria-libs/ui-prebuilt`. This one cannot: both target SolidJS and
have no React Native renderer, so there is nothing for an RN tree to mount.

The consequence is that `packages/app/src/ui/` is an app-local kit — the one place in the template
set where generic UI is owned locally. That is an **upstream gap in `ui-library-system`**, recorded
here rather than papered over. If a React Native target ever ships, this kit is what moves out.

Until then, keep it minimal: a screen container, tokens, and a color-scheme hook. Anything that
starts to look like a component library belongs upstream, not here.

## Accounts

Like every other UI-bearing Eywarian template, this app signs several accounts in at once and has the
account screens and the account menu - the person never leaves the app to sign in, register or recover
a password. The shared kit (`@eywaria-libs/ui-integrations`, `@eywaria/eywaria-client-solidjs`) draws
SolidJS, so the template carries a React Native binding of it in `packages/app/src/account`, on a
framework-neutral accounts model in `packages/client/src/accounts` (the shared registry over an
AsyncStorage-backed port, one client per account, the sign-out and resumption rules of the web provider).

| Where | What |
| --- | --- |
| `app/_layout.tsx` | `NativeAccountApp` (the provider, the session check and the gate) around the stack; `AccountEntry` in the header |
| `app/account/*.tsx` | The eight screens as routes: sign in, register, forgot password, reset password, verify email, confirm email change, profile, provider return |
| `AccountEntry` / `AccountMenu` | A Sign in button when signed out; otherwise the menu: the accounts, switch, add account, profile, sign out, sign out of all |
| `account/kit/` | Wording, validation and error tables copied byte for byte from the web kit; a test holds each file to its source |
| `account/labels/`, `account/screens/`, ... | The native screens, with the same words as the web ones |

The app is local-first: `sessionRequired={false}`, so every screen works with no account, offline and while
the accounts open. Signing in is an addition (the header entry), never a gate. Every security step
(hashing, tokens, mail, provider exchanges) stays in the server; this package stores no password or token
in AsyncStorage - the checker fails one that does.

Where the web delivery differs, and why:

- **A mailed link** (verify email, reset password, confirm an email change) opens a web address, not the
  app, so it returns to the Expo web target: `http://localhost:8081` in development, or the origin in
  `EXPO_PUBLIC_EYWARIA_ACCOUNT_RETURN_ORIGIN` for a build that runs on a device. That origin must be one the
  registration lists (below). A person on a device signs in with a password there and finishes a mailed link
  in the browser.
- **Sign-in with an outside provider** is offered on the web target only, and only for the default account:
  the provider's return page opens on the default account. A device draws none of it.
- **Staying signed in across a relaunch**: a device has no session cookie, so the app passes
  `shellSessionResumption`, whose store (`secureStoreOfShell`) must sit over the iOS Keychain and the Android
  Keystore - never AsyncStorage, because the credential is a bearer secret good for days. The template
  declares no secure-storage module (a native module that a check running no device cannot prove), so until
  you supply one the seam throws `NoSecureStoreSuppliedError` and nothing is kept: the person signs in again
  at each start. `account-access.json` records this as `optional` with `resumptionStore:
"unsupplied-secure-store"`; fill `secureStoreOfShell` and nothing else changes.
- **Why the kit is copied and not imported.** The libraries now declare the pieces as neutral entries (`@eywaria-libs/ui-integrations/account-neutral`, `@eywaria-libs/ui-prebuilt/templates/auth/neutral`: leaf files only, tested free of SolidJS and the DOM). `packages/app/src/account/kit` is still a byte copy of exactly what they reach, because whether Metro (the app) and jest-expo (its tests) resolve library source outside an Expo workspace through package exports is not something a headless check can prove, and a bundle that fails to resolve is a failure the owner meets first. What changed is that the copy can no longer drift unseen: `tests/templates/reactNativeAccountKitMirror.test.ts` holds every file byte for byte to its source and holds the copy to the list the entries define (every file they reach is in it, bar `pathKeepingReturnTo`, which the template writes itself). When a device build has resolved them, replace the copy with imports from the two entries and delete the test.
- **The origin a device's sockets announce.** A React Native socket has no page, so it sends no `Origin` header, and the server refuses to issue a sign-in credential to a connection whose origin no registered app owns. On a device the template opens each socket with an `Origin` header equal to its return origin (`EXPO_PUBLIC_EYWARIA_ACCOUNT_RETURN_ORIGIN`, development default `http://localhost:8081`), which `eywaria.registration.json` already lists, so the server binds it to this app's client id. React Native's `WebSocket` takes headers as a third argument; the shared client has no place to pass a socket factory through its registrar, so `registerOriginTransport` replaces the one transport module with the same provider and the factory (`createOriginWebSocketFactory`). The web target keeps the page's real origin. `Origin` is a guard browsers enforce, not a secret: a native client could send any string, so a registered native origin protects exactly as much as a web one and no less (what protects the person is the credential, its device binding and the secure store). Set the variable to an origin you registered, or a production device build sends none and cannot keep a sign-in. Not run on a device or simulator: whether iOS keeps a header the app sets is unverified.
- **What a device still lacks to stay signed in across a relaunch**: a Keychain or Keystore store in `secureStoreOfShell` (the seam is empty), and, per the point above, a registered origin in the variable. Nothing else.
- **The server's client policy**: the account client announces itself as a browser client (`ACCOUNT_CLIENT_KIND`). `AuthenticationClientKind.NATIVE` exists, but no server code reads it to decide anything (sessions, lifetimes and origin checks are keyed by the connection and its registered origin), so sending it would assert a difference the server does not act on. This is a known residual with no change here, recorded in eywaria's `user-registration-and-account-self-service.md`; when the server gains a native policy, move the one constant.

Add another account screen or a link to one with `accountPagePath` from `account`; read the active session
with `useNativeSessionPhase` and the accounts with `useNativeAccounts`. Keep personal data by the signed-in
person's id (see the section on users below), never in a screen.

## Adding a New Screen

1. Create `packages/app/src/app/my-screen.tsx` — the file path becomes the route (`/my-screen`).
2. Register it in the `Stack` in `packages/app/src/app/_layout.tsx` if it needs a custom header title.
3. Navigate to it with `<Link href="/my-screen">` or `router.push('/my-screen')` from `expo-router`.
4. Reuse the presentational pieces from `../ui` and product behaviour from
   `@eywaria-tpl-expo/core` — and expose anything new through `MobileCoreAPI` so the
   Eywaria server reaches it too.

## App Icons & Splash Screen

Replace the placeholder paths referenced in `packages/app/app.json` with real assets:

- `packages/app/assets/icon.png` — app icon (1024x1024)
- `packages/app/assets/adaptive-icon.png` — Android adaptive icon foreground
- `packages/app/assets/splash-icon.png` — splash screen image
- `packages/app/assets/favicon.png` — web favicon

## Building & Deploying

This template targets Expo's managed workflow — native `ios/`/`android/` folders are not checked in; they're generated on demand. Run these from `packages/app` (or via `pnpm --filter @eywaria-tpl-expo/app <script>` from the root):

```bash
npx eas build --platform ios       # Cloud native build (iOS)
npx eas build --platform android   # Cloud native build (Android)
npx eas update                     # OTA JS update
```

Need a native customization with no config plugin equivalent? Run `npx expo prebuild` to generate the native folders, or switch to the bare React Native CLI workflow.

## Tech Stack

| Component | Choice | Version |
| --- | --- | --- |
| Framework | Expo | 57.0.1 |
| UI Runtime | React Native (New Architecture) | 0.86.0 |
| Routing | Expo Router | 57.0.2 |
| Language | TypeScript | 6.0.3 |
| JS Engine | Hermes | default |
| Testing | Jest + jest-expo (packages/test) | 29.7.0/57.0.0 |
| Linting | ESLint + eslint-config-expo | 10.4.0/57.0.0 |
| Monorepo | pnpm workspaces | 10.33.2 |

## Connecting to Eywaria

`packages/client` comes online when the account mount opens an account. On the web target it uses the browser
client options, as every browser template does: the session cookie comes from the server's `/session`
before each connect. On a device the same options go without the cookie attachment, and the account slot
travels on the wire bare. It reads Expo's environment (`packages/app/.env`, see
[Expo's environment variables](https://docs.expo.dev/guides/environment-variables/)):

| Variable | Meaning |
| --- | --- |
| `EXPO_PUBLIC_EYWARIA_SERVER_WEB_SOCKET_URL` | The Eywaria server to dial, a whole `ws://` or `wss://` URL. Unset in development: `ws://localhost:4000/ws` |
| `EXPO_PUBLIC_EYWARIA_REQUIRE_MESSAGE_PROTECTION` | `true` to protect messages in a development build, with the two below |
| `EXPO_PUBLIC_EYWARIA_TRANSPORT_MASTER_KEY_BASE64URL` | The development transport master key |
| `EXPO_PUBLIC_EYWARIA_TRANSPORT_KEY_ID` | Its key id |
| `EXPO_PUBLIC_EYWARIA_ACCOUNT_RETURN_ORIGIN` | Where a mailed account link returns a person on a device: a registered web origin. Unset in development: `http://localhost:8081` |

The native targets keep the library's defaults for now: no endpoint or transport profile is read
for them.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is an **app** eywarian: an
application people use. It holds no key — a bundle is not a place a secret can live — and reaches
the system only through a person who signs in to it, never further than that person. Its eywarian
id is the id its definition declares (`eywarian:<id>`), and it is the `clientId` its sign-in names.

It is declared in `eywaria.registration.json` at this project's root, with the origins its dev
server is reached at — set `eywarianId` to its definition's id and the origins to its ports when you
rename it. A native app (Capacitor, Tauri) lists its webview's origins; one with no browser origin
lists none. This one lists the Expo web target's (`http://localhost:8081`, `http://127.0.0.1:8081`): the
mailed account links return there, so a build for a device adds the origin it sets in
`EXPO_PUBLIC_EYWARIA_ACCOUNT_RETURN_ORIGIN`.

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url>` signed in with your own key, or
  register it on the console's Eywarians page.

A sign-in from an origin it does not list is refused `EYWARIAN_ORIGIN_REFUSED`.

## Users, permissions and data from Eywaria

Eywaria is its user system; it writes none of it. Every call is decided as the signed-in person AND
this app's layer, and the server refuses whatever they do not hold — so hiding a control the person
lacks (in a SolidJS app, `useCaller()` and `useEywarianAccess(id)` from
`@eywaria/eywaria-client-solidjs`) is a convenience, not the protection. Its tables come from its store:
`(await eywaria.store()).table(name, spec)` is the signed-in person's own; data every user shares
is in the app's, `eywaria.store({ for: 'app' })`. People see their access on every eywarian at the Eywaria console's
`/account/access`. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.

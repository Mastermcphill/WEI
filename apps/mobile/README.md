# WEI Mobile

React Native via Expo (expo-router), per Volume 3 §1's stack choice — not Flutter, which is what
every prior reviewed project (LifeNest, STARRIA, HAIL-0, GTEX) used, so there was no directly
portable mobile code from that survey; only design/architectural patterns carried over.

## What's here

```
app/                        expo-router file-based routes — same golden path as apps/web:
  index.tsx                   home (Trust Ledger + category grid)
  login.tsx, register.tsx,
  set-pin.tsx                 auth flow, SecureStore-backed session (see lib/auth-storage.ts)
  cases/[lane]/index.tsx      category browse — no search field, ever (Article VIII)
  cases/[lane]/[id].tsx       case detail + ContributeForm
  cases/new.tsx                case submission form, PIN-gated
  circles/index.tsx, [id].tsx  Circles list/create + detail (join/leave, member list)
  leaderboards.tsx             Category/Recognition Wall/Circle rankings + opt-in/out
  notifications.tsx            Notification list + mark-read + preference toggles
components/
  ContributeForm.tsx           PIN-gated donation form; opens Korapay checkout via
                                expo-web-browser (in-app browser tab, not a WebView — see its
                                own comment for why that matters)
  NotificationBadge.tsx        Home-screen unread-count badge, polls every 30s
lib/
  api.ts                       Typed fetch wrapper, same shape as the other two apps' lib/api.ts
  auth-storage.ts              expo-secure-store (iOS Keychain / Android Keystore) on native;
                                falls back to localStorage on web, since SecureStore has no web
                                implementation at all (see Known gaps)
  use-auth-token.ts             Async session-loading hook (SecureStore reads are async, unlike
                                 web's synchronous localStorage)
metro.config.js               Monorepo-aware Metro config — without this Metro can't resolve
                               @wei/contracts or @wei/ui from the workspace root
```

## The one real architecture problem this app required solving

`@wei/ui`'s `Logomark`/`CategoryIcon`/`PriorityBandChip` were built with web `<svg>`/DOM JSX,
which React Native cannot render at all (no DOM). Rather than duplicate them ad hoc inside this
app, `packages/ui/src/native/` holds `react-native-svg`-based counterparts with the same path
data and the same token source (`tokens.ts` is plain JS, no DOM dependency, so it's shared
as-is). Exported via `@wei/ui/native` — `react-native-svg` is an optional peer dependency of
`@wei/ui`, so `apps/web`/`apps/admin` never need to install it. Also added: `px()`, a small
helper converting `tokens.ts`'s CSS px-strings (`"16px"`) into the plain numbers RN's style
values require — every screen that uses `spacing`/`radii` tokens needs this conversion.

## Verified

`npm run web --workspace=@wei/mobile` (i.e. `expo start --web`) builds and serves a working app,
confirmed by actually loading it in a browser and reading the rendered DOM: header (WEI /
Log in / Join WEI), hero copy, Trust Ledger section, and the full 10-lane category grid all
render, with zero console errors and the correct Ink (`#16241C`) text color from the design
tokens. Getting here required several fixes to the monorepo's dependency resolution — see the
hoisting note below and the root `package.json`/`.npmrc` for the specifics. Notably, a bundle
that fetches successfully (HTTP 200, valid Metro bundle) is **not** sufficient evidence the app
actually renders — a `react`/`react-dom` version mismatch (nested `react@18.3.1` paired with the
workspace root's hoisted `react-dom@19.x`) let the bundle load and execute with zero errors while
silently rendering nothing (Metro's guarded module loader swallowed the `TypeError` instead of
surfacing it to the console). Fixed by pinning `react-dom` as an exact dependency of
`apps/mobile`, matching its `react` version. Always verify with an actual DOM read, not just an
HTTP status.

**Circles** (create/join/leave a leaderboard affinity group — see `apps/web`'s README for the
full feature description) is now built on both web and mobile, backed by the existing
`CirclesController`. Verified: both apps' `/circles` and `/circles/[id]` routes render correctly
(not-logged-in gate, nav links, zero console errors) with no API running. **Not verified**: an
actual create/join/leave round trip against a live backend — this environment has no Postgres/
Redis instance, so that needs a real dev-stack run before shipping.

**Case submission** (`/cases/new`, PIN-gated, backed by the existing `POST /cases`) is also now
built on both web and mobile — see `apps/web`'s README for the full feature/field spec (same DTO,
same lane restriction to Phase 1, same "pending_verification, not live yet" success state).
Verified the same way: renders correctly and redirects to `/login` when unauthenticated, zero
console errors, on both web and mobile-web targets. Not verified: the actual submit round trip.

**Leaderboards** (`/leaderboards` — category/Recognition Wall/Circle rankings, plus opt-in/out)
is also now built on both web and mobile — see `apps/web`'s README for the full spec (periodic
snapshots, no movement indicator, no GET for current opt-in status so it's action buttons not a
checkbox). Verified live on both web and mobile-web targets: renders all four sections correctly
with graceful "No entries yet." empty states, zero console errors. This surfaced a real bug — the
category-lane fetches weren't `.catch()`-wrapped like the other two sections, so the whole page
crashed (web: server-side exception; mobile: unhandled rejection) the moment the API was
unreachable. Fixed to match the rest of the app's established graceful-degradation pattern.

**Notifications** (list + mark-read + preference toggles, plus a nav-bar unread badge) is also
now built on both web and mobile — see `apps/web`'s README for the full spec. In-app only, no
push/email/SMS delivery exists yet, so the badge polls every 30s. Verified live on both web and
mobile-web targets: `/notifications` renders the auth gate correctly, the badge is absent when
logged out, zero console errors. **Not verified**: the actual list/mark-read/preference-save
round trip against live data — no Postgres/Redis in this environment.

## Known gaps

- **Custom fonts (Sora/Inter) aren't wired up on this app** — the home screen currently falls
  back to system fonts; there's no `useFonts` hook or bundled font assets yet. Low-effort fix,
  just not done yet.
- **`expo-secure-store` has no web implementation** — every call threw
  `_ExpoSecureStore.default.getValueWithKeyAsync is not a function` when this app ran via
  `expo start --web`, which broke every auth-gated screen (`ContributeForm`, `useAuthToken`,
  now Circles too) the moment they tried to read a token on the web target. This was live and
  undiscovered until building the Circles feature actually exercised the auth-gated path in a
  browser — confirms that "the homepage renders" is not the same as "the app works." Fixed:
  `lib/auth-storage.ts` now branches on `Platform.OS === 'web'` and uses `localStorage` there
  (same tradeoff apps/web already accepts), keeping SecureStore for native builds.
- **Not verified in a simulator/device** — this was built and tested on a machine without an
  iOS/Android toolchain. `expo start --web` (react-native-web) is the available verification
  path here, and it now has an actual browser-rendered confirmation (see above) — but native
  iOS/Android behavior (including native-only APIs like `expo-secure-store`) remains unverified.
- **`EXPO_OFFLINE=1` is baked into `dev`/`start`/`web` via `cross-env`** — required because
  `@expo/cli@0.22.28`'s network-based dependency-doctor check (`getNativeModuleVersionsAsync`)
  crashes the whole process with an unhandled `TypeError: Body is unusable` on this setup. This
  is an upstream `@expo/cli` bug, not something introduced by this repo; the tradeoff is that
  Expo's own dependency-version warnings are silently skipped. Worth revisiting on a future
  `expo`/`@expo/cli` upgrade — the bug may be fixed upstream by then.
- **A stray `@expo/cli` favicon-middleware crash** — when a real browser auto-requests
  `/favicon.ico`, `FaviconMiddleware` throws a `ConfigError` (`getRootPackageJsonPath` reports
  the app's `package.json` as missing, even though it exists) and kills the dev server shortly
  after. Root cause not fully isolated; a real request to any other path (including the entry
  bundle itself) does not trigger it. Workaround for now: restart the server if it dies after
  opening a browser tab. Worth a proper fix or an upstream bug report before this ships.
- **Monorepo hoisting is brittle on this setup** — the Metro/Babel/Expo toolchain
  (`@expo/cli`, `expo`, `expo-router`, plus several of their own transitive deps like `styleq`
  and `expo-linking`) had to be pinned as exact-version root `devDependencies` (see root
  `package.json`) purely so npm hoists them to the workspace root *consistently* — several of
  these tools do a bare `require.resolve('some-package')` with no path hints, so if that
  resolution lands in a different node_modules tier than the tool itself, it silently picks up
  the wrong (or no) version. If a new expo/metro/babel-preset-expo version changes any of these
  paths, expect this to break again in the same way; the fix pattern (pin the exact version as a
  root devDependency matching `apps/mobile`'s version) is the thing to reach for.
- **No push notification wiring** — `Notification` rows exist in the API (Volume 1.1 §16) but
  nothing in this app subscribes to or displays them yet; would need `expo-notifications` plus a
  device-token registration endpoint that doesn't exist in `apps/api` yet either.
- **Session hardening** — SecureStore is a better storage primitive than localStorage, but this
  app still has no refresh-token rotation, no biometric re-auth gate, and no explicit session
  expiry handling beyond whatever the JWT itself carries — same auth-hardening backlog as the
  other two apps.

## Local setup

```
cp .env.example .env
npm install                        # from the monorepo root
npm run build --workspace=@wei/ui   # builds both the web AND native entry points
npm run dev --workspace=@wei/mobile # opens Expo Dev Tools — scan the QR code with Expo Go,
                                     # or press 'w' for the web target
```

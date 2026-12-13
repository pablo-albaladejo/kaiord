# @kaiord/garmin-bridge

## 10.6.0

### Minor Changes

- 17c8a6e: Checking whether a Connection works costs the athlete nothing. Every extension's Session check answers a typed outcome (`signed-in`, `signed-out`, `not-answering`, `not-checked`) and yes or no only: no id, name, note, workout or token, and it mints and stores nothing.

  - Kaiord for Tanita checks with a `HEAD` of the export instead of downloading it.
  - Kaiord for TrainingPeaks and Kaiord for Garmin send no request: a token minted for an earlier read or send that has not expired is `signed-in`, otherwise `not-checked`, and the first real read or send mints the token. The TrainingPeaks athlete number travels only to the new `read-athlete-id`, read just before a send.
  - Kaiord for Train2Go's `ping` answers yes or no; the Kaiord App links from Train2Go's profile ping read through `request`, and the popup reads the coach's name and notes through the new internal `read-profile`.
  - The WHOOP extension's `status` carries no WHOOP id or capture time; the id travels only to the new `read-user-id`, read before an import.

  The Kaiord App reads the outcome, shows a check that asked nothing as detected rather than as needing attention, lets a send or an import go ahead on it, and falls back to the previous actions for an older extension.

- 2e86e61: Each extension is named Kaiord for its Platform (Kaiord for Garmin, Kaiord for Train2Go, Kaiord for Tanita, Kaiord for TrainingPeaks, Kaiord for WHOOP), the same in English and Spanish, and speaks the browser's language: the popup, its Connection notice, its outage date, the store name and the description are in Spanish when Chrome is in Spanish and in English otherwise. The store listings carry a Spanish description. The Kaiord App's settings, the privacy policy and the docs no longer call an extension "bridge" or "the Kaiord extension".
- dca721b: Kaiord deletes nothing from the athlete's Garmin library: an edit sent again leaves the earlier version there, and Kaiord for Garmin refuses `DELETE /workout-service/workout/{id}`. The Kaiord App records each library version Kaiord created, and its delete of an earlier version no calendar entry uses is built and tested but off (`GARMIN_LIBRARY_DELETES`) until the owner's live capture of how Garmin answers that delete. Kaiord for TrainingPeaks can read the workouts of one day (`GET /fitness/v6/athletes/{id}/workouts/{day}/{day}`). After a send whose answer never arrived, the next send of that workout reads that day first: if a workout with the same title is there, or the day cannot be read, it sends nothing and asks, with "Send anyway". In English and Spanish. The store listings, justifications and privacy policy say the same.

### Patch Changes

- e2952ed: Each extension now answers the exact Kaiord App origin, `https://kaiord.com`, and no other: a message from a subdomain (`www` included) or any other site gets no answer at all. The manifests declare `https://kaiord.com/*` instead of `https://*.kaiord.com/*`, and the Vite dev origins are accepted only in a development build.

  In a development build the announce content script runs on the two Vite dev servers (`http://localhost:5173`, `http://localhost:5174`) only, no longer on every localhost port.

- 745a962: When an extension cannot load its list of personal fields, it no longer hands the Kaiord App untrimmed answers: every request fails before anything is asked of the Platform, as when its answer code is missing.
- fbca74d: No extension hands the Kaiord App a secret tied to the athlete's sign-in: Train2Go's anti-forgery token is removed from the pages it returns, and every extension removes token, CSRF and session fields from its answers. Kaiord for Garmin uploads only the body-composition file and the workout shape the App builds; the WHOOP content script reads only its closed list. A Connection is said to be signed out only when the Platform said so. The store Garmin and TrainingPeaks extensions are no longer asked a check that reads a workout or creates a token. A WHOOP sign-in with no account id, or with no WHOOP tab open, shows the same notice in the popup and the App, and "not checked" says the real reason for each Platform. Install and Update open Garmin's store listing or the new guide to installing the extensions.
- af46b38: The identity and contact fields every extension removes from its answers (name, contact details, birth date and gender) are now one shared list, vendored into each extension; each extension's own list adds its Platform's fields to it. What is removed is unchanged.
- 6ed56a4: A Workout built from a Coaching Activity keeps the coach's cue for each stretch as that step's note. The AI parser's output carries each step's note and whether the coach or the AI wrote it (prompt 1.4.0). A Workout read from the coach's steps table keeps the table's steps and, when an AI is configured, a notes-only call adds the cue before each step's HR range; it can only add notes, and when it fails the Workout keeps its HR ranges and a notice says so. The editor labels a note the AI wrote on its own "AI" until it is edited. `@kaiord/core` exports `markAiNote`, `isAiNote`, `clearNoteOrigin` and `STEP_NOTE_MAX`; `@kaiord/ai/agents` exports the step-notes agent. The Garmin bridge admits a workout description up to 1024 characters, and the Garmin writer cuts a longer one to fit.
- 4c46bd3: A Connection that does not work shows one notice with one fix, worded once for the Kaiord App and every extension popup, in English and Spanish: Install Kaiord for the Platform, Update Kaiord for the Platform, Sign in to the Platform, or Try again when the Platform is not answering. A working Connection shows no notice. An outdated extension is offered Update on every Platform instead of being reported as a signed-out Session, and an extension on another protocol version is no longer taken for one that is not installed; a check that failed or got no answer never says "signed out"; the WHOOP popup and the App read the same answer the same way. The popups show the English wording until the extensions are translated. `pnpm lint` fails on a fifth fix or a second wording in the App or an extension.
- 8c1a3f7: The comment on the extension's calendar entries says what holds, that no entry deletes a library workout, without the history of the decision.
- f8f8142: Kaiord for Garmin, Tanita, TrainingPeaks and WHOOP become thin Bridges (protocol version 2): each lends the athlete's Session and executes `{ action: "request", method, path, body? }` only for an entry of its closed list, accepting a body only on the writes that need one and only in the shape declared for it, and hands the Kaiord App the Platform's answer as it came. Reading Garmin's schedule ids and calendar months, pacing and retrying the Garmin activities pull, telling a MyTANITA login page from the export, building TrainingPeaks paths and reading its answers, and reading WHOOP's bodies move to the Connectors in the Kaiord App, typed and tested. Tokens stay in the extensions and are minted only before a real request. The App still works with an extension on protocol 1 while it updates. Each extension's internal channel now answers only its own popup, never a content script. The shared Bearer transport no longer collides with the cookie transport in one service worker, which kept Kaiord for TrainingPeaks from loading it. The popups show what they showed before.

## 10.4.0

### Minor Changes

- 5ec4d9f: The extension popup now follows the theme picked in the Kaiord app — light, dark or system — instead of always rendering dark. The app sends its preference through the new `set-theme` action (Kaiord origins only, three accepted values); until the app has sent one, the popup follows the operating-system colour scheme.

## 10.3.0

### Minor Changes

- cb4bc1d: Add the `schedule` and `unschedule` actions, which place a library workout on a Garmin Connect calendar date and remove a calendar entry Kaiord placed. Each runs under a 25-second deadline that also bounds the wait for a token, starts no write after 15 seconds, and reports `deadline-before-send` or `deadline-exceeded` so the editor can tell a write that never left from one whose outcome is unknown. Add the read-only `calendar-find` action, which reads one month of the Garmin calendar and returns only the entries of one workout, as `{ workoutScheduleId, date }`; nothing else in the calendar leaves the extension. `ping` now reports `features: ["calendar-write-v1", "calendar-find-v1"]`.

### Patch Changes

- cb65d56: Accept external messages from the apex production origin `https://kaiord.com`. The editor is served at `https://kaiord.com/app`, but the sender allowlist required a subdomain, so every message from production was refused with "Origin or action not permitted" and the editor detected no installed bridge. Subdomains of kaiord.com and the localhost dev ports are still accepted; any other origin is still refused.

## 10.1.1

### Patch Changes

- d42c48b: Repaint the shared bridge popup shell onto the rebuilt brand palette. The
  `--kd-*` literals in `packages/_shared/bridge-core/popup.css` now mirror the
  achromatic neutrals and the control ramp instead of the retired accent blue and
  the tip/warning hues, which collided with training zones Z3 and Z4 and failed
  WCAG AA. A primary CTA paints `--kd-control` with `--kd-control-ink` on top —
  white-on-white was the failure mode the old `--kd-text-primary` pairing would
  have produced. Status blocks encode state by lightness rather than hue until
  the popup redesign adds icons.

  `scripts/check-bridge-popup-tokens-parity.test.mjs` still pins every literal to
  its source, now resolving each role's `var()` chain and oklch value rather than
  string-matching hex, so the guard survives the palette being expressed in
  oklch. Layout, copy and the per-bridge accent dot are unchanged.

## 10.1.0

### Minor Changes

- f3aed23: Add a `push-body-composition` action that uploads a FIT file (received from the
  editor as a base64 string or byte array) to Garmin Connect as multipart
  form-data via `POST /upload-service/upload/.fit` with `Authorization: Bearer`
  and no cookies (`credentials:"omit"`). The Bearer transport — JSON and multipart
  bodies, status→envelope, and the 401→re-mint retry that now flags `needsReauth`
  on a repeated 401 — is extracted into the identity-free `bearer-fetch`
  bridge-core master; all Garmin identity (consumer keys, URLs, OAuth1 signer,
  mint/exchange) stays in `garmin-oauth.js`. The bridge declares the new
  `write:body` capability and allowlists only `POST /upload-service/upload`.
- ef02171: Authenticate to Garmin with an OAuth token minted from the user's session
  instead of the cookie/CSRF content-script relay.

  **Why**: the old flow needed an open `connect.garmin.com` tab, captured the
  `connect-csrf-token` via `webRequest`, and relayed every call same-origin
  through a content script — fragile across tab reloads and service-worker cold
  starts, and it demanded the `tabs`/`webRequest`/`scripting` permissions.

  **What changed**: a new `garmin-oauth.js` module mints an OAuth token by
  reusing the user's existing Garmin single-sign-on session — **no password is
  entered or seen by the extension**. It exchanges the session for a service
  ticket, then an OAuth1 token (2-legged HMAC-SHA1), then an OAuth2 Bearer
  (3-legged), and calls `connectapi.garmin.com` directly with
  `Authorization: Bearer`. The access token is refreshed with the long-lived
  OAuth1; a 401 re-mints from the session. Tokens persist in
  `chrome.storage.local` and survive cold starts. The OAuth1 signer is verified
  byte-for-byte against the `oauth-1.0a` reference in the unit tests.

  **Surface impact** (Chrome Web Store re-review): permissions drop from
  `storage, tabs, webRequest, scripting` to just `storage`; host permissions add
  `connectapi.garmin.com` and `sso.garmin.com` (for the API and the ticket
  exchange) alongside `connect.garmin.com`; the `connect.garmin.com` content
  script and `content.js` are removed. The `ping` response reports
  `authenticated` in place of `csrfCaptured` (the SPA's Zod schema strips both);
  auth failures now carry `needsReauth: true`. The SPA message contract
  (protocolVersion, capabilities, list/push/activities/profile-snapshot) is
  unchanged.

### Patch Changes

- a16c648: Ship English-only extension UI: remove the `_locales/es` (Spanish) locale from
  the Garmin, Train2Go, and Whoop bridges so every bridge exposes a single,
  audited English surface — matching each manifest's `default_locale: "en"`. A
  new `scripts/check-bridge-locales-english-only.test.mjs` guard (run under
  `test:scripts`) now fails CI if any `packages/*-bridge/_locales/` reintroduces a
  non-`en` locale.

## 10.0.0

### Minor Changes

- d21424e: Adopt the vendored bridge-core masters (`packages/_shared/bridge-core/`): shared response envelope/dispatch factories, announce content script (driven by a per-bridge `bridge-identity.js`), popup utilities, snapshot popup module + shared CSS (garmin/train2go), profile-snapshot validator, and test mocks — synced byte-identically via `pnpm bridge:sync` and locked by a parity guard. External dispatch is now uniformly origin-pinned and action-allowlisted in every bridge (previously only snapshot actions were origin-checked in garmin/train2go); allowlists equal each bridge's full external action surface, so SPA flows are unaffected. The train2go announce message now matches its ping manifest (name + `read:training-zones`), fixing a pre-existing announce/ping divergence.

## 7.2.0

### Minor Changes

- b9ca78e: Re-inject content scripts after extension reload (DX). Chrome MV3 terminates content scripts in existing tabs when the extension is reloaded but does NOT re-inject them automatically — `chrome.tabs.sendMessage` to those tabs fails with "Receiving end does not exist", silently breaking `train2goFetch` / `garminFetch` until the user closes and reopens every Train2Go / Garmin tab. Both bridges now run a re-inject pass on `chrome.runtime.onInstalled`, programmatically injecting their content script into matching open tabs whose URL is covered by `host_permissions`. Adds the `scripting` permission and goldens are updated accordingly.
- 07f9c7d: Wire the new SPA → Bridge protocol actions: both bridges now accept `profile-snapshot` (validated, persisted to `chrome.storage.local`) and `profile-snapshot-clear` (idempotent purge of `profileSnapshot` + `lastWeeklyRollup`). Each bridge ships a hand-rolled plain-JS structural validator that mirrors the Zod schema from `@kaiord/core` and rejects prototype-pollution payloads, oversized JSON (>8192 UTF-16 code units), unsupported schema versions, and unknown enum values; parity is enforced by a shared fixture set loaded from `@kaiord/core/test-utils`. The external-message listener gates the snapshot actions on `sender.origin` matching `externally_connectable.matches` (defense-in-depth). Train2Go's manifest gains the `storage` permission. A new `scripts/check-bridge-privacy-surface.mjs` mechanical guard locks the CWS-relevant surface (manifest permissions + host_permissions + content_scripts.matches + externally_connectable.matches + content-script ALLOWED arrays + popup.js fetch URLs) against drift via a checked-in golden snapshot.
- fcdd6c9: Redesign the Garmin bridge popup as an identity card. Drops the `Check Session` and `List Workouts` buttons; auto-fetches on open with bounded per-phase timeouts (snapshot 1 s, ping 3 s); the Retry affordance only appears on user-resolvable failures. Renders the athlete card from the cached `profileSnapshot` (FTP, threshold pace, LTHR, max HR, weight, active sport) with a `prefers-reduced-motion`-aware loading skeleton, "Updated <relative time>" line, distinct stale/empty/no-snapshot placeholders, and a 0/1/≥2 field-count rendering rule. The header is a 3-column grid with a reserved 16×16 slot for a refresh-icon button — `visibility: hidden` during loading and on the failure path so the title row never reflows. CTA hierarchy enforces a single primary "Open editor" button + a secondary "Open Garmin Connect" link.

  Shared structural CSS lives at `packages/_shared/popup/popup.css`; `pnpm popup:sync` copies it byte-for-byte into the bridge, and `scripts/check-popup-css-parity.test.mjs` fails the lint job if either copy drifts.

- 352e9ed: Bridge popup trigger wiring + lastPushReceipt + dead-code sweep.

  SPA: `useProfileSnapshotPush` (mounted in `App`) now reads the discovered bridges from the in-memory `bridgeDiscovery` singleton (the actual source of truth) instead of an empty Dexie table that no other code wrote to. The hook drives a shared `OperationQueue` that enforces the 60/h-per-bridge cap from the SPA Bridge Protocol spec, and parks a `pendingClear` flag when the active profile is deleted while no bridges are reachable so `profile-snapshot-clear` still fires the next tick a bridge appears. The previously-unused `dexie-bridge-repository`, `bridge-registry`/`-helpers`/`-prune`, `push-active-profile`, and `snapshot-pusher` modules are removed; the in-memory singleton is the only registry.

  Bridges (Garmin + Train2Go): `persistSnapshot` now writes `lastPushReceipt: { at, name }` to `chrome.storage.local` atomically with the snapshot, and `clearSnapshot` removes it alongside `profileSnapshot` and `lastWeeklyRollup`. The Garmin popup's "Last push · N min ago — <name>" line now actually renders; before, the writer side was never wired and the popup silently fell back to omitting the line.

### Patch Changes

- b9ca78e: Make `kaiord-announce.js` resilient to "Extension context invalidated". When the bridge is reloaded, Chrome terminates the script's runtime context but does not remove its `window.message` listener (the listener is bound to the page, not the extension). The next `KAIORD_BRIDGE_DISCOVER` would otherwise call `chrome.runtime.id` / `chrome.runtime.getManifest()` and throw an uncaught error in the page console. The listener now detects the invalidated context, bails, and removes itself so future discover requests are silent — the new content script (re-injected on `onInstalled` for tabs covered by `host_permissions`, or via the next page load otherwise) takes over cleanly.
- b9ca78e: Fix the "Open editor" link in both bridge popups to point at `https://kaiord.com/editor/` instead of the non-existent `https://app.kaiord.com/`.
- 08a8195: Regenerate extension icons from a single shared SVG master at `packages/_shared/extension-icon/master.svg`. Both bridges now use a Kaiord hex silhouette with a per-bridge accent: Garmin → blue (`#007cc3`), Train2Go → coral (`#f74464`) — visually distinguishable in the browser toolbar at every size. Adds `pnpm icons:build` and `pnpm lint:icons-distinct` to the repo, with a mechanical guard that fails the lint job if the icons drift below the inter-bridge mean-color-delta or accent-mass thresholds.
- 19537b1: Garmin popup now renders the "Last push · X ago — <name>" line in the disconnected state too. Previously the rollup region was only painted on the happy path (ping ok AND `gcApi.ok`), so users with an expired Garmin Connect session never saw their SPA→bridge sync timestamp even though the data was already in `chrome.storage.local`. The receipt is independent of the upstream Garmin session — it tells the user when the SPA last updated their profile.

## 7.1.0

### Minor Changes

- b126d94: Replace build-time `VITE_*_EXTENSION_ID` env vars with runtime bridge
  discovery via content script announcements.

  **Why**: the old flow baked extension IDs into the SPA bundle at build
  time, which coupled each build to a specific install and required new
  developers to edit `.env.local` before extensions could be detected
  (Twelve-Factor III / V violation). The new flow is zero-config for
  users and developers — install the extension and it announces itself
  to the SPA on every navigation.

  **`@kaiord/garmin-bridge` & `@kaiord/train2go-bridge` (minor — user-visible
  discovery change requiring extension reload):**
  - New `kaiord-announce.js` content script injected at
    `document_start` on `https://*.kaiord.com/*` (and
    `http://localhost/*` in dev) posts `KAIORD_BRIDGE_ANNOUNCE` with
    `chrome.runtime.id`, version, and declared capabilities
  - Listens for `KAIORD_BRIDGE_DISCOVER` from the SPA and re-announces
    to handle the service-worker cold-start race
  - Manifest (`manifest.json` + `manifest.prod.json`) adds a second
    `content_scripts` entry for the announce-only script. Existing
    host-scoped scripts (`connect.garmin.com` / `app.train2go.com`)
    are unchanged

  **`@kaiord/workout-spa-editor` (minor — runtime discovery replaces env-var
  coupling):**
  - New `bridge-discovery` adapter listens for announcements on
    `window.message`, verifies each via a ping against the announced
    `extensionId` (manifest schema + `data.id` match + supported
    protocol version), and exposes `getExtensionId(bridgeId)` to the
    rest of the app. Rejects spoofed announcements
  - `useGarminBridgeActions` and the `train2go-store` actions no longer
    read `import.meta.env.VITE_*_EXTENSION_ID`; they call the
    discovery singleton at call time, so the ID updates reactively
    on announcement
  - `useStoreHydration` starts the discovery listener on app boot
  - `VITE_GARMIN_EXTENSION_ID` and `VITE_TRAIN2GO_EXTENSION_ID` are
    removed from `.env.example` — no extension ID env vars required
  - Privacy policy discloses the new announce-only content script
    (and its localhost-dev variant stripped from the production
    manifest); the `check-privacy-policy` lint now allows the
    announce match set and flags missing disclosure

  **Migration note**: users must reload/update both Chrome extensions
  after this release so the new `kaiord-announce.js` content script is
  picked up. After the reload, the SPA auto-detects the extension with
  no additional configuration.

## 0.2.0

### Minor Changes

- 44de03e: Prepare Chrome Web Store publishing: production icons, dual manifests, packaging script, privacy policy, and store listing
- 20b6fe2: Automate Chrome Web Store publishing via GitHub Actions with version sync and git-tag-based release detection

### Patch Changes

- bd2a385: fix: include bridge manifest in ping response so SPA can register the bridge

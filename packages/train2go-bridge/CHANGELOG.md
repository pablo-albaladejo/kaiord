# @kaiord/train2go-bridge

## 10.6.0

### Minor Changes

- 17c8a6e: Checking whether a Connection works costs the athlete nothing. Every extension's Session check answers a typed outcome (`signed-in`, `signed-out`, `not-answering`, `not-checked`) and yes or no only: no id, name, note, workout or token, and it mints and stores nothing.

  - Kaiord for Tanita checks with a `HEAD` of the export instead of downloading it.
  - Kaiord for TrainingPeaks and Kaiord for Garmin send no request: a token minted for an earlier read or send that has not expired is `signed-in`, otherwise `not-checked`, and the first real read or send mints the token. The TrainingPeaks athlete number travels only to the new `read-athlete-id`, read just before a send.
  - Kaiord for Train2Go's `ping` answers yes or no; the Kaiord App links from Train2Go's profile ping read through `request`, and the popup reads the coach's name and notes through the new internal `read-profile`.
  - The WHOOP extension's `status` carries no WHOOP id or capture time; the id travels only to the new `read-user-id`, read before an import.

  The Kaiord App reads the outcome, shows a check that asked nothing as detected rather than as needing attention, lets a send or an import go ahead on it, and falls back to the previous actions for an older extension.

- 2e86e61: Each extension is named Kaiord for its Platform (Kaiord for Garmin, Kaiord for Train2Go, Kaiord for Tanita, Kaiord for TrainingPeaks, Kaiord for WHOOP), the same in English and Spanish, and speaks the browser's language: the popup, its Connection notice, its outage date, the store name and the description are in Spanish when Chrome is in Spanish and in English otherwise. The store listings carry a Spanish description. The Kaiord App's settings, the privacy policy and the docs no longer call an extension "bridge" or "the Kaiord extension".

### Patch Changes

- e2952ed: Each extension now answers the exact Kaiord App origin, `https://kaiord.com`, and no other: a message from a subdomain (`www` included) or any other site gets no answer at all. The manifests declare `https://kaiord.com/*` instead of `https://*.kaiord.com/*`, and the Vite dev origins are accepted only in a development build.

  In a development build the announce content script runs on the two Vite dev servers (`http://localhost:5173`, `http://localhost:5174`) only, no longer on every localhost port.

- 745a962: When an extension cannot load its list of personal fields, it no longer hands the Kaiord App untrimmed answers: every request fails before anything is asked of the Platform, as when its answer code is missing.
- fbca74d: No extension hands the Kaiord App a secret tied to the athlete's sign-in: Train2Go's anti-forgery token is removed from the pages it returns, and every extension removes token, CSRF and session fields from its answers. Kaiord for Garmin uploads only the body-composition file and the workout shape the App builds; the WHOOP content script reads only its closed list. A Connection is said to be signed out only when the Platform said so. The store Garmin and TrainingPeaks extensions are no longer asked a check that reads a workout or creates a token. A WHOOP sign-in with no account id, or with no WHOOP tab open, shows the same notice in the popup and the App, and "not checked" says the real reason for each Platform. Install and Update open Garmin's store listing or the new guide to installing the extensions.
- af46b38: The identity and contact fields every extension removes from its answers (name, contact details, birth date and gender) are now one shared list, vendored into each extension; each extension's own list adds its Platform's fields to it. What is removed is unchanged.
- 4c46bd3: A Connection that does not work shows one notice with one fix, worded once for the Kaiord App and every extension popup, in English and Spanish: Install Kaiord for the Platform, Update Kaiord for the Platform, Sign in to the Platform, or Try again when the Platform is not answering. A working Connection shows no notice. An outdated extension is offered Update on every Platform instead of being reported as a signed-out Session, and an extension on another protocol version is no longer taken for one that is not installed; a check that failed or got no answer never says "signed out"; the WHOOP popup and the App read the same answer the same way. The popups show the English wording until the extensions are translated. `pnpm lint` fails on a fifth fix or a second wording in the App or an extension.
- f8f8142: Kaiord for Garmin, Tanita, TrainingPeaks and WHOOP become thin Bridges (protocol version 2): each lends the athlete's Session and executes `{ action: "request", method, path, body? }` only for an entry of its closed list, accepting a body only on the writes that need one and only in the shape declared for it, and hands the Kaiord App the Platform's answer as it came. Reading Garmin's schedule ids and calendar months, pacing and retrying the Garmin activities pull, telling a MyTANITA login page from the export, building TrainingPeaks paths and reading its answers, and reading WHOOP's bodies move to the Connectors in the Kaiord App, typed and tested. Tokens stay in the extensions and are minted only before a real request. The App still works with an extension on protocol 1 while it updates. Each extension's internal channel now answers only its own popup, never a content script. The shared Bearer transport no longer collides with the cookie transport in one service worker, which kept Kaiord for TrainingPeaks from loading it. The popups show what they showed before.
- 2ba463a: Kaiord for Train2Go becomes a thin Bridge (protocol version 2): it lends the athlete's Train2Go Session and executes `{ action: "request", method, path }` only for the five read-only paths on its closed list, refusing any other path, method, header or body without sending it, and hands the Kaiord App Train2Go's answer as it came. Reading the week, a day, its comments and the profile page (kept to zones and weight), and the date of a day's activities, move to the Train2Go Connector in the Kaiord App, typed and tested. The App still works with an extension on protocol 1 while it updates. The extension's internal channel now answers only its own popup, never a content script. The popup shows what it showed before.
- b70d31a: Kaiord for Train2Go's popup again reads this week's plan from Train2Go at most once every 5 minutes; Refresh still reads it again. The week it read is kept only in the extension's memory, never on disk, and never reaches the Kaiord App. The privacy policy, the store listing and the privacy justification say so.

## 10.4.0

### Minor Changes

- 5ec4d9f: The extension popup now follows the theme picked in the Kaiord app — light, dark or system — instead of always rendering dark. The app sends its preference through the new `set-theme` action (Kaiord origins only, three accepted values); until the app has sent one, the popup follows the operating-system colour scheme.
- 16ee321: Train2Go is a proper weight source in the Data Hub. The Train2Go extension announces `read:body` (manifest and page announcement alike) and its popup lists Weight among the types it feeds; it reads nothing new, the weight already came from the zones sync. The editor narrows Train2Go to planned sessions, training zones and weight, seeds the weight route when Train2Go is linked, lets the weight row switch it on and off, and lets Train2Go be ranked as the weight's source of truth. The zones sync obeys that route: switched off, the weight is neither recorded nor offered as a conflict. With no route at all (an extension released before this one, or a link made before the update) the weight is recorded exactly as before.

## 10.3.0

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

- 2cdca01: Migrate the Train2Go Bridge from a content-script relay to service-worker-direct.
  The service worker now fetches the training-plan endpoints on `app.train2go.com`
  itself with `credentials:"include"` via the shared identity-free `session-fetch`
  transport, so the site's HttpOnly session cookie travels automatically — no
  content script on `app.train2go.com` and no relay hop. Permissions shrink from
  `["tabs","storage","scripting"]` to `["storage"]`. A dead session (redirect or
  login response) is now reported as `needsReauth` so the editor can prompt a
  re-login. The path allowlist, HTML parser, and profile-snapshot surface are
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

## 9.2.0

### Patch Changes

- 2009aa7: feat(train2go): preserve coach hyperlinks and surface day comment threads

  The Train2Go bridge now keeps hyperlinks from activity descriptions instead of stripping them: `<a href>` anchors are converted to markdown `[label](url)` in the parser (mirroring the existing `<strong>` → `**` handling). It also parses the day-scoped coach/athlete comment thread from the same daily sidebar HTML — no new endpoints or permissions — and returns it on the `read-day` response (additive; older SPAs ignore it).

  In the SPA, the coaching description renderer gains safe link support: markdown links and bare `https://` URLs render as `target="_blank" rel="noopener noreferrer"` anchors with the full href in the `title`, enforced through an https-only scheme allowlist at render time (no `dangerouslySetInnerHTML`). Day comments persist in a new profile-scoped `coachingDayNotes` Dexie store (v20, additive), are replaced wholesale on each `read-day`, cleared by the profile-delete cascade, and render in a read-only panel inside the coaching activity dialog.

## 9.1.0

### Patch Changes

- d1d759d: Harden HTML sanitization in the Train2Go parser: entity decoding is now
  single-pass (no double-unescaping of payloads like `&amp;lt;`) and tag,
  comment, and script/style stripping repeat until stable so interleaved
  markup cannot re-form a tag after one pass. Resolves the CodeQL
  `js/double-escaping` and `js/incomplete-multi-character-sanitization`
  findings.

## 7.2.1

### Patch Changes

- b3b5cf3: Fix coaching activity description leaking the opening tag of the next sibling block (`<div class="`) into the rendered text.

  `extractDescription` used a lookahead on the literal substring `activity-hint-ecos`, so the captured chunk reached the position just before that text — which is INSIDE the opening `<div class="..."` of the hint-ecos sibling. The strip-divs-with-content regex below only matches complete `<div>...</div>` blocks, so the partial opening tag survived and ended up in the description. Anchored the lookahead on the full `<div[^>]*activity-hint-ecos` opener instead.

## 7.2.0

### Minor Changes

- b9ca78e: Re-inject content scripts after extension reload (DX). Chrome MV3 terminates content scripts in existing tabs when the extension is reloaded but does NOT re-inject them automatically — `chrome.tabs.sendMessage` to those tabs fails with "Receiving end does not exist", silently breaking `train2goFetch` / `garminFetch` until the user closes and reopens every Train2Go / Garmin tab. Both bridges now run a re-inject pass on `chrome.runtime.onInstalled`, programmatically injecting their content script into matching open tabs whose URL is covered by `host_permissions`. Adds the `scripting` permission and goldens are updated accordingly.
- 07f9c7d: Wire the new SPA → Bridge protocol actions: both bridges now accept `profile-snapshot` (validated, persisted to `chrome.storage.local`) and `profile-snapshot-clear` (idempotent purge of `profileSnapshot` + `lastWeeklyRollup`). Each bridge ships a hand-rolled plain-JS structural validator that mirrors the Zod schema from `@kaiord/core` and rejects prototype-pollution payloads, oversized JSON (>8192 UTF-16 code units), unsupported schema versions, and unknown enum values; parity is enforced by a shared fixture set loaded from `@kaiord/core/test-utils`. The external-message listener gates the snapshot actions on `sender.origin` matching `externally_connectable.matches` (defense-in-depth). Train2Go's manifest gains the `storage` permission. A new `scripts/check-bridge-privacy-surface.mjs` mechanical guard locks the CWS-relevant surface (manifest permissions + host_permissions + content_scripts.matches + externally_connectable.matches + content-script ALLOWED arrays + popup.js fetch URLs) against drift via a checked-in golden snapshot.
- c2ccd5c: Redesign the Train2Go bridge popup as an identity card sharing the same structural CSS as Garmin (coral accent `#f74464`, primary "Open editor" CTA + secondary "Open Train2Go" link). Drops the `Read This Week` button; auto-fetches on open with bounded per-phase timeouts (snapshot 1 s, ping 3 s, rollup 8 s) and a 5-minute `lastWeeklyRollup` TTL cache so rapid popup re-opens don't burn the 200 KiB `read-week` parse. Renders a one-line weekly rollup ("<N> sessions planned · <M> done · workload <X>") that auto-loads when the cache is stale; rollup-only failures preserve the connected state with a "Rollup unavailable — try again" line instead of dumping to the disconnected card. The status pill carries the user's name plus an optional coach sub-line — `parsePingJson` now opportunistically extracts `coachName` from `data.user.coach.name` / `data.user.trainer.name` / `coach_name` / `trainer_name` shapes (no new endpoint, no allowlist change). Refresh-icon header button bypasses the rollup TTL on click.
- 352e9ed: Bridge popup trigger wiring + lastPushReceipt + dead-code sweep.

  SPA: `useProfileSnapshotPush` (mounted in `App`) now reads the discovered bridges from the in-memory `bridgeDiscovery` singleton (the actual source of truth) instead of an empty Dexie table that no other code wrote to. The hook drives a shared `OperationQueue` that enforces the 60/h-per-bridge cap from the SPA Bridge Protocol spec, and parks a `pendingClear` flag when the active profile is deleted while no bridges are reachable so `profile-snapshot-clear` still fires the next tick a bridge appears. The previously-unused `dexie-bridge-repository`, `bridge-registry`/`-helpers`/`-prune`, `push-active-profile`, and `snapshot-pusher` modules are removed; the in-memory singleton is the only registry.

  Bridges (Garmin + Train2Go): `persistSnapshot` now writes `lastPushReceipt: { at, name }` to `chrome.storage.local` atomically with the snapshot, and `clearSnapshot` removes it alongside `profileSnapshot` and `lastWeeklyRollup`. The Garmin popup's "Last push · N min ago — <name>" line now actually renders; before, the writer side was never wired and the popup silently fell back to omitting the line.

- 308003f: Train2Go bridge parser now extracts full Z1-Z5 zone bands per block (HR, power, pace) from `/user/details`, alongside the existing `z4Upper` / `z5Lower` convenience scalars (preserved for backwards compatibility). New emitted fields:
  - `payload.hrZones.generic.{z1..z5: {lower, upper}}` (Karvonen-derived; new — was absent before)
  - `payload.hrZones.{cycling, running, swimming}.{z1..z5: {lower, upper}, z4Upper}` (full bands; swimming is new — only cycling and running were emitted before)
  - `payload.paces.cycling.{z1..z5: {lower, upper}, z4Upper, z5Lower}` (watts integers; full bands)
  - `payload.paces.{running, swimming}.{z1..z5: {lower:{min,sec}, upper:{min,sec}}, z4Upper}` (min:sec pairs; full bands)
  - `payload.physiological.bpmRest` (allowlisted; previously dropped — flows through but no SPA consumer in this change)

  Privacy surface widens within the already-allowlisted `/user/details` path. No new endpoints, no new Chrome permissions, no new `externally_connectable` matches. The redaction key-walk test enforces the post-change forbidden set: `gender, birthday, fat, smoker, imc, user_notes, email, records, tests` (top-level) plus `coach.email, coach.name` (nested). The DOM-level snake_case `bpm_rest` is still forbidden; only the camelCased emit form is permitted. Store-listing copy enumerates the new fields explicitly.

  Backwards-compat: existing FieldKey-level writes for `cycling.thresholds.ftp`, `cycling.thresholds.lthr`, `running.thresholds.lthr`, `running.thresholds.thresholdPaceSecPerKm`, `swimming.thresholds.cssPaceSecPer100m`, `bodyWeight`, and `heartRate.max` keep working byte-identically — the parser emits both the new band shape AND the legacy z4Upper convenience field.

- 1a20a25: Add `read-details` bridge action and `read:training-zones` capability. The action fetches the server-rendered `/user/details` page and parses the inline DOM into a stable `ZonesPayload` (raw shape: `physiological.{weight, bpmMax}`, `paces.{cycling.{z4Upper, z5Lower}, running.{z4Upper}, swimming.{z4Upper}}`, `hrZones.{cycling.{z4Upper}, running.{z4Upper}}`). Mapping to Kaiord-domain semantic names (`cycling.thresholds.ftp`, etc.) happens in the SPA — the bridge stays platform-shaped.

  Defense-in-depth: `parseDetailsHtml` emits an explicit field allowlist; sensitive fields present on the page (gender, birthday, fat, smoker, IMC, bpm_rest, user_notes, coach.email, coach.name, email, records, tests) are dropped at parse time. A redaction unit test walks the parsed object recursively and asserts no forbidden key appears at any nesting depth.

  Content script `handleFetch` now dispatches by `Content-Type`: `text/html` responses are read via `r.text()`, JSON responses via `r.json()`. ALLOWED list expands by one entry (`/user/details`) and the privacy-surface golden fixture is updated to its full canonical 5-entry shape (Boy-Scout-Rule fix of pre-existing 2-entry drift). New script-level test asserts `bridge-privacy-surface.json.allowed_paths.length === content.js ALLOWED.length` mechanically.

- b9ca78e: Add a collapsible "Coach notes" box to the Train2Go popup. Surfaces the trainer's free-text notes about the trainee (`data.user.user_notes`) returned by the existing `/api/v2/profile/ping` endpoint — no new network call, no new permissions. Notes are HTML-stripped to plain text in the parser before they reach the popup, and the body element uses `textContent` (never `innerHTML`) so the popup XSS surface stays at zero. The box is collapsed by default and capped at 200px scrollable height so long notes don't blow up the popup. Empty / missing notes render nothing.

### Patch Changes

- b9ca78e: Make `kaiord-announce.js` resilient to "Extension context invalidated". When the bridge is reloaded, Chrome terminates the script's runtime context but does not remove its `window.message` listener (the listener is bound to the page, not the extension). The next `KAIORD_BRIDGE_DISCOVER` would otherwise call `chrome.runtime.id` / `chrome.runtime.getManifest()` and throw an uncaught error in the page console. The listener now detects the invalidated context, bails, and removes itself so future discover requests are silent — the new content script (re-injected on `onInstalled` for tabs covered by `host_permissions`, or via the next page load otherwise) takes over cleanly.
- b9ca78e: Fix the "Open editor" link in both bridge popups to point at `https://kaiord.com/editor/` instead of the non-existent `https://app.kaiord.com/`.
- 08a8195: Regenerate extension icons from a single shared SVG master at `packages/_shared/extension-icon/master.svg`. Both bridges now use a Kaiord hex silhouette with a per-bridge accent: Garmin → blue (`#007cc3`), Train2Go → coral (`#f74464`) — visually distinguishable in the browser toolbar at every size. Adds `pnpm icons:build` and `pnpm lint:icons-distinct` to the repo, with a mechanical guard that fails the lint job if the icons drift below the inter-bridge mean-color-delta or accent-mass thresholds.
- 4e07a9c: Fix `read-day` clobbering activity dates with `""`. The daily HTML fragment from `/api/v2/workplan/daily/{date}` contains no date anchor (the weekly endpoint uses the CSS class `workplan-table-date-YYYY-MM-DD`, absent in the daily endpoint), so `parseDailyHtml` left every activity with `date: ""`. The bridge transport now backfills the date from the request param before returning, restoring the SPA's per-day calendar bucketing.

  Visible symptom this resolves: when the user clicked a Train2Go coaching activity card to open its detail dialog, the dialog's lazy description-fetch (`expandDay`) upserted the activity with `date: ""`, dropping it out of every calendar day bucket. The card vanished from the calendar the moment the dialog opened, even after the dialog was dismissed.

- f842ec7: Fix `parseDailyHtml` returning empty descriptions for non-default-intensity activities. T2G's daily HTML labels each activity wrapper with `activity activity-{level}` where `{level}` mirrors the workload intensity (`default` | `low` | `medium` | `high`). The split-on-activity-boundary regex was anchored on `activity-default` only, so any other intensity left `extractDescription` running on an empty slice and persisting `description: ""`.

  Visible symptom: clicking a coaching card with non-default intensity opened a dialog whose description never populated (the upsert ran with `description: ""`, so subsequent renders showed neither the loading state nor the actual content). After this fix all four documented intensity levels split correctly and the description body is extracted.

- 550a035: Fix Generic HR block extraction in production T2G HTML. The `heart-rate-zone-generic` wrapper is rendered as a sibling under `<section class="pupil-details">` — outside the per-user `<div id="hrzones-{id}">` container that holds the sport-specific blocks. The parser used to slice `id="hrzones-{id}"` → first `</section>` and scan for all four zone wrappers in that slice, so on real T2G HTML it never reached generic and emitted only the cycling Specific block. The SPA mapper's Specific → Generic → skip fallback (D-FB1) consequently never fired for running and swimming, leaving those HR tables at 0-0 after sync.

  Now the parser parses Generic from the full HTML (with comments stripped first so prose mentions of `heart-rate-zone-generic` in fixture headers can't anchor the wrapper regex). The lazy match in `extractHrFullBands` stays self-anchored on the literal class name and stops at the next `heart-rate-zone-X` or `</section>`, so the wider scope cannot bleed into sport-specific blocks. Sport-specific extraction continues to operate on the narrower slice for safety.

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

## 0.1.1

### Patch Changes

- 0dc2721: Add Chrome Web Store listing assets and generalize CI publishing for multi-extension support

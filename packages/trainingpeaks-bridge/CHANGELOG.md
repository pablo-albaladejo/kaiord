# @kaiord/trainingpeaks-bridge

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
- 4c46bd3: A Connection that does not work shows one notice with one fix, worded once for the Kaiord App and every extension popup, in English and Spanish: Install Kaiord for the Platform, Update Kaiord for the Platform, Sign in to the Platform, or Try again when the Platform is not answering. A working Connection shows no notice. An outdated extension is offered Update on every Platform instead of being reported as a signed-out Session, and an extension on another protocol version is no longer taken for one that is not installed; a check that failed or got no answer never says "signed out"; the WHOOP popup and the App read the same answer the same way. The popups show the English wording until the extensions are translated. `pnpm lint` fails on a fifth fix or a second wording in the App or an extension.
- f8f8142: Kaiord for Garmin, Tanita, TrainingPeaks and WHOOP become thin Bridges (protocol version 2): each lends the athlete's Session and executes `{ action: "request", method, path, body? }` only for an entry of its closed list, accepting a body only on the writes that need one and only in the shape declared for it, and hands the Kaiord App the Platform's answer as it came. Reading Garmin's schedule ids and calendar months, pacing and retrying the Garmin activities pull, telling a MyTANITA login page from the export, building TrainingPeaks paths and reading its answers, and reading WHOOP's bodies move to the Connectors in the Kaiord App, typed and tested. Tokens stay in the extensions and are minted only before a real request. The App still works with an extension on protocol 1 while it updates. Each extension's internal channel now answers only its own popup, never a content script. The shared Bearer transport no longer collides with the cookie transport in one service worker, which kept Kaiord for TrainingPeaks from loading it. The popups show what they showed before.
- 191f122: The popup no longer shows "Weight ↑ back to TrainingPeaks" under "Will feed Kaiord": the extension writes no weight to TrainingPeaks.
- 94b593d: Sending a workout to TrainingPeaks states the Basic account limit where the athlete acts: for any day the account may count as after tomorrow (TrainingPeaks counts in the account's time zone, which the App cannot know, so the notice assumes the zone furthest behind, UTC-12:00), the Kaiord App says, before sending, that a Basic account accepts only today and tomorrow, counted in the account's time zone, and TrainingPeaks' refusal of such a day (a 402) says the workout was not sent and why, in English and Spanish, instead of a raw error.

  Before sending a workout again, the Kaiord App reads the copy it sent earlier through a new `read-workout` action (`GET /fitness/v6/athletes/{id}/workouts/{workoutId}`, returning only the workout's id and day). A copy the athlete deleted on TrainingPeaks is sent again instead of being reported as already there, and a changed workout whose earlier copy is gone is sent without asking. Only a 404 counts as gone; any other answer keeps the existing behaviour, so a re-send never adds a second copy silently.

  A server error on the token exchange no longer reaches the Kaiord App as a revoked sign-in (#1105): only a redirect, 401 or 403 sets `needsReauth`, and `checkSession` reports whether TrainingPeaks said the session is dead or only failed to answer, so the App says "TrainingPeaks is not answering. Try again." instead of asking the athlete to sign in.

## 10.4.0

### Minor Changes

- 5ec4d9f: The extension popup now follows the theme picked in the Kaiord app — light, dark or system — instead of always rendering dark. The app sends its preference through the new `set-theme` action (Kaiord origins only, three accepted values); until the app has sent one, the popup follows the operating-system colour scheme.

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

- b95f6a7: Add the `@kaiord/trainingpeaks-bridge` Chrome extension: an SW-direct
  TrainingPeaks bridge with a dual transport and no password. The durable
  credential is the user's own `Production_tpAuth` session cookie; the service
  worker exchanges it cookie-only (`credentials:"include"`, no `Authorization`)
  at `GET /users/v3/token` via the vendored `session-fetch` master, caches the
  ~1h Bearer, then reads/writes body metrics on `tpapi.trainingpeaks.com` via the
  vendored `bearer-fetch` master (`credentials:"omit"` + `Authorization: Bearer`),
  re-exchanging once on a 401. It reads consolidated timed metrics (`read:body`)
  and can push a `type 9` weight measurement (`write:body`); raw JSON is parsed
  SPA-side in `@kaiord/trainingpeaks`. Single disclosed host
  (`https://tpapi.trainingpeaks.com/*`), `storage` permission only, no `cookies`
  permission, and no content script on TrainingPeaks. On a dead session it reports
  `needsReauth` so the editor can prompt a re-login.

## 10.0.0

### Minor Changes

- b95f6a74: Add `@kaiord/trainingpeaks-bridge`, an SW-direct MV3 Chrome extension with a dual transport and no password. The durable credential is the user's own `Production_tpAuth` session cookie; `tp-auth.js` orchestrates two vendored identity-free masters: a cookie-only `GET /users/v3/token` exchange (`credentials:"include"`, no `Authorization` header) that mints a ~1h Bearer, cached with a 60s refresh buffer, and Bearer-authenticated data calls (`credentials:"omit"`) that re-run the exchange once on a 401. Actions: `read-metrics` (`read:body`), `push-weight` (`write:body`, a type-9 weight metric), and `ping`/`checkSession`. Raw JSON is returned verbatim and parsed SPA-side by `@kaiord/trainingpeaks`. Declares a single disclosed host (`https://tpapi.trainingpeaks.com/*` — the domain-wide `.trainingpeaks.com` cookie reaches it automatically) and only the `storage` permission; no `cookies`, `tabs`, `webRequest`, or `scripting`.

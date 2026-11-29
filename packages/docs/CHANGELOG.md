# @kaiord/docs

## 0.2.1

### Patch Changes

- c0a1a12: Every run of the assistant leaves a Trace on the athlete's device: a chat turn, a workout generation, a batch or a lab document read. It records when it ran, the feature, the Provider and model, the prompt version, each Tool with whether the athlete confirmed it and how it ended, retries, how long it took, the outcome, its cost per model and which kinds of data went to which Provider; never a message, prompt, document or answer. Traces never leave the device: they are not in the Drive sync snapshot nor in a backup file, and nothing that is names a Trace. The newest 200 are kept, none older than 90 days. Settings, Privacy lists them, opens each one, exports them all as JSON and deletes them; the data-flow inventory lists them as kept on this device. The generation debug line in the console is gone. In English and Spanish. The privacy policy says the same.
- eba562c: Serve the Kaiord App, the landing and the docs with a content security policy. Scripts run only from the site itself, by the hash of each inline script, and from the origins the code already uses (Umami, the Google sign-in client for Drive sync); a script injected into a page does not run. The App connects only to the athlete's Provider APIs, Drive, intervals.icu and Umami; the landing and the docs only to Umami.
- 2e86e61: Each extension is named Kaiord for its Platform (Kaiord for Garmin, Kaiord for Train2Go, Kaiord for Tanita, Kaiord for TrainingPeaks, Kaiord for WHOOP), the same in English and Spanish, and speaks the browser's language: the popup, its Connection notice, its outage date, the store name and the description are in Spanish when Chrome is in Spanish and in English otherwise. The store listings carry a Spanish description. The Kaiord App's settings, the privacy policy and the docs no longer call an extension "bridge" or "the Kaiord extension".
- dca721b: Kaiord deletes nothing from the athlete's Garmin library: an edit sent again leaves the earlier version there, and Kaiord for Garmin refuses `DELETE /workout-service/workout/{id}`. The Kaiord App records each library version Kaiord created, and its delete of an earlier version no calendar entry uses is built and tested but off (`GARMIN_LIBRARY_DELETES`) until the owner's live capture of how Garmin answers that delete. Kaiord for TrainingPeaks can read the workouts of one day (`GET /fitness/v6/athletes/{id}/workouts/{day}/{day}`). After a send whose answer never arrived, the next send of that workout reads that day first: if a workout with the same title is there, or the day cannot be read, it sends nothing and asks, with "Send anyway". In English and Spanish. The store listings, justifications and privacy policy say the same.
- 28a9865: The first time health data would go to a Provider, the Kaiord App stops before sending, names the Provider and each kind of health data, and asks: send this time, always allow that Provider, or don't send. With "don't send" the assistant answers without the athlete's health data (and without its earlier answers that used it), a workout is generated without the heart-rate threshold and zones, and a lab document is not sent. The answer is kept per Provider in this browser and can be changed in Settings, Privacy, which now lists every destination data can leave the device for, drawn from the code that sends it, with whether each one is set up. The privacy policy says the same.
- 0768184: What the athlete is told about their health data holds on every path.

  - `@kaiord/ai`: a chat turn's result names the tools it ran (`toolNames`), a stopped turn included, and `@kaiord/ai/providers` exports `LLM_PROVIDER_TYPES`.
  - Kaiord App: a workout the assistant creates after reading health data goes to the Provider that generates workouts only once the athlete allows that Provider; on "don't send" it is not created, and the athlete is told why. After "don't send", no reply that may quote health data is replayed, a stopped one or one stored by an older build included. Stop while the health question waits sends nothing; two requests for one Provider share one answer. A Trace lists the kinds of data each request carried, and apart the ones it may have carried but cannot count; a run waiting on the question already leaves a Trace. In English and Spanish. The privacy policy says the same.

- f7820db: "How Kaiord is built" now quotes the owner's statement in the owner's exact words, in Spanish, with an English translation marked as one. That the bots' automation commits are counted apart is said in the page's own text, not inside the quote.
- b70d31a: Kaiord for Train2Go's popup again reads this week's plan from Train2Go at most once every 5 minutes; Refresh still reads it again. The week it read is kept only in the extension's memory, never on disk, and never reaches the Kaiord App. The privacy policy, the store listing and the privacy justification say so.
- 1ff45ff: The MCP server's instructions describe the Kaiord SDK instead of a "fitness data framework". `@kaiord/garmin-connect` says it is an unofficial Garmin Connect client, not a Garmin API. The landing's data statement names every destination of the athlete's data, intervals.icu included, and says separately what Umami analytics records. The App's page description no longer says data never leaves the browser or that it syncs with Garmin and WHOOP: it sends workouts to Garmin Connect and reads WHOOP recovery and sleep. The docs home, getting started and converters pages drop "framework", "lossless" and "round-trip safe".

## 0.2.0

### Minor Changes

- a46ce42: Add the "Move coach sessions to another day" athlete guide, in English and Spanish with hreflang: the three ways to move a session, what "Moved from" and "Garmin still on" mean, how a coach's move in Train2Go now moves the card on the next sync, and that a move in Kaiord never updates Train2Go.

## 0.1.0

### Minor Changes

- 5a5a95d: Add a converter deep link (`/app/#/convert?from=<format>&to=<format>`) that converts one file without touching the open workout or storage; link it from every converter page with a scope note on workouts vs. activities; publish three athlete guides in English and Spanish with hreflang; and link the guides from the landing page and `llms.txt`.

### Patch Changes

- 30817bf: Docs: API symbol pages are `noindex,follow` and leave the sitemap (374 → 37 URLs), the root README and CHANGELOG are no longer built as pages, and pages show a git "Last updated" date with `dateModified`. Landing: `sitemap-landing.xml` is generated at build with git `<lastmod>`, and the EN/ES descriptions fit in 160 characters.
- dded57a: Converter pages link the editor at `kaiord.com/app/` instead of the legacy `/editor/` path, and docs breadcrumbs link only pages that exist. The SPA gains a route-segment registry, kept in parity with its router, which the new site-link checker uses to validate `/app/#/<route>` links.
- 9c4b3bf: Load the Health and new-workout route dispatchers and the Google Drive cloud sync lazily, and budget the SPA's initial JS in CI. The docs now ship one self-hosted Inter file (the preloaded `/docs/fonts/inter-var-latin.woff2`, which was a 404) instead of the 16 Inter subsets bundled by VitePress.
- 1f473a1: Privacy policy now discloses the cookie-less, anonymous Umami analytics used on the website, docs and web editor, replacing the false "no analytics" statement. kaiord.com/privacy/ now forwards to the single docs policy instead of carrying a stale copy.

## 0.0.3

### Patch Changes

- 8defa1c: Add a "Convert" section to the docs site with a hub and six long-tail
  "how to convert X to Y" pages (FIT↔ZWO, FIT↔TCX, ZWO↔Garmin). Each page
  covers the Editor, CLI, and SDK paths plus a grounded "what survives the
  conversion" table and per-pair gotchas. Link the hub from the sidebar, top
  nav, and the landing `llms.txt`.
- 9dd3625: Add the wave-2 long-tail converter pages to the docs site: the remaining six
  directed pairs (FIT↔Garmin, TCX↔ZWO, TCX↔Garmin). Each page covers the Editor,
  CLI, and SDK paths plus a grounded "what survives the conversion" table and
  per-pair gotchas. Every cell in the hub's conversion matrix is now a guided
  walkthrough, and the six new pages are linked from the sidebar.
- 42f3228: Emit `rel=canonical` on every docs page and align TechArticle URLs with the
  clean URLs actually served. Each docs page is reachable under three variants
  (clean, `.html`, and the `.md` LLM mirror); without a canonical, search
  engines pick arbitrarily across ~330 pages.
- a1ef519: Fix the docs theme-color helper reading the light `:root` value instead of
  the dark palette: `extractDarkBlock` matched a `.dark { … }` reference inside
  a comment (capturing an ellipsis) rather than the real `.dark` rule, so it
  silently fell back to `:root`. Anchor the selector to the start of a line.
  The brand-tokens tests (which pin the dark-first theme-color) pass again.

## 0.0.2

### Patch Changes

- 36efe53: Enable VitePress `cleanUrls` so canonical docs URLs are extensionless
  (better for search-engine and AI-agent citations; the `.html` files are
  still emitted, so existing links keep working), and fix the docs sitemap
  to include the `/docs/` base — VitePress does not prepend `base` to
  sitemap entries, so every URL pointed at the site root
  (`kaiord.com/CHANGELOG` instead of `kaiord.com/docs/CHANGELOG`).
- 7764f5d: Refresh the docs and editor OG images to match the platform brand: add the ambient radial glow and a sky-accented subtitle. The editor now ships its own OG card (og-image-editor.png, subtitle "Editor") instead of reusing the landing image, with its meta tags repointed accordingly. Both are reproducible via each package's generate-og-image.mjs script.

## 0.0.1

### Patch Changes

- a2888cf: Close eight spec-vs-code drift gaps identified by the 2026-04-20
  `/opsx-sync` audit. No public API breaks; the SPA changes are
  internal to `@kaiord/workout-spa-editor` and ship behind a Dexie
  v2+v3 schema bump with additive, backwards-compatible migrations.

  **`@kaiord/workout-spa-editor` (minor — new UI affordances, new
  Dexie stores, additive schema):**
  - Surface a storage-unavailable banner when `probeStorage()` reports
    failure ("Storage unavailable — changes in this session won't be
    saved"). Wired through a new `storage-store` + single-mount
    invariant in `MainLayout`.
  - Introduce `BridgeStatus = "verified" | "unavailable" | "removed"`.
    Pruning now transitions `unavailable → removed` after 24h (with a
    user notification) and deletes the row 24h after that. Registry
    persists to a new `bridges` Dexie store so the lifecycle timers
    survive browser restarts.
  - Pin the Train2Go 30s detection cache behavior (never-detected,
    cached-and-stale, cached-not-installed, no-rolling-window).
  - Advance `modifiedAt` on every KRD edit via a new
    `onWorkoutMutation` helper wired into the editor save path — edits
    in STRUCTURED/READY now bump the timestamp, not only the legacy
    PUSHED→MODIFIED transition.
  - Enrich `BatchProgress` with `counts` and per-workout `byId` so the
    calendar batch-progress panel can render per-workout status.
  - Split `UsageRecord.totalTokens` into `inputTokens` / `outputTokens`
    (derived `totalTokens` retained for legacy readers, Zod `.refine`
    pins the invariant). Dexie v3 migration backfills legacy rows
    (`inputTokens = totalTokens`, `outputTokens = 0`, `legacy: true`);
    the usage-panel renderer shows `—` for `outputTokens` on legacy
    rows.

  **`@kaiord/docs` (patch — head meta tag + token-parsing helper):**
  - Add `<meta name="theme-color">` to the VitePress docs head. Value
    is parsed at config-load time from `--brand-bg-primary` in
    `styles/brand-tokens.css`; CI invariant blocks re-introducing a
    hex literal under `packages/docs/`.

  **Repo-level** (not a publishable-package bump, called out here for
  the release log):
  - `.changeset/config.json` adds `@kaiord/garmin-bridge` and
    `@kaiord/train2go-bridge` to `linked[0]` so bridge extensions
    version in lockstep; guarded by `scripts/check-changeset-config.test.mjs`.

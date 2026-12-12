# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Kaiord's axis (ADR 0006): "All your training and health data is yours: the plan, what you did, your notes and your health. Bring it from anywhere, take it anywhere." It is for athletes who plan and manage their own training, with or without a coach: the Kaiord App brings a Platform export in, takes everything out (Full export as KRD, CSV, FIT, TCX, ZWO, GCN, GPX, sends to Garmin Connect, TrainingPeaks and intervals.icu) and shows a Loss notice before any lossy Export. KRD is a public, versioned standard (ADR 0005). Developers are a secondary audience, served by the Kaiord SDK: this TypeScript monorepo's libraries, CLI and MCP server across FIT, TCX, ZWO, GCN, CSV, GPX and KRD.

**Packages:**

- `@kaiord/core` - Domain types, schemas, ports, use cases (no adapter implementations)
- `@kaiord/fit` - FIT format adapter (Garmin FIT SDK)
- `@kaiord/tcx` - TCX format adapter (fast-xml-parser)
- `@kaiord/zwo` - ZWO format adapter (fast-xml-parser, XSD validation)
- `@kaiord/csv` - CSV writer, write only (one row per item with its totals)
- `@kaiord/gpx` - GPX format adapter, writer of an Activity's track (fast-xml-parser)
- `@kaiord/garmin` - Garmin Connect API (GCN) format adapter
- `@kaiord/garmin-connect` - unofficial Garmin Connect client (SSO auth, send/list workouts)
- `@kaiord/cli` - Command-line interface
- `@kaiord/mcp` - Model Context Protocol (MCP) server for AI/LLM integration
- `@kaiord/mcp-worker` - Cloudflare Worker serving the stateless MCP tools at kaiord.com/mcp and as A2A skills at kaiord.com/a2a (private)
- `@kaiord/garmin-bridge` - Chrome extension for SPA-to-Garmin Connect integration (private)
- `@kaiord/train2go-bridge` - Chrome extension for reading Train2Go coaching plans (private)
- `@kaiord/whoop-bridge` - Chrome extension for WHOOP health data via session piggyback (private)
- `@kaiord/trainingpeaks-bridge` - Chrome extension for TrainingPeaks body metrics (private)
- `@kaiord/tanita-bridge` - Chrome extension for MyTANITA body-composition export (private)
- `@kaiord/workout-spa-editor` - React web application (private)

## Commands

```bash
# Install and build
pnpm install
pnpm -r build

# Test
pnpm -r test                    # All tests
pnpm -r test:watch              # Watch mode
cd packages/core && pnpm test   # Single package

# Lint and format
pnpm lint                       # Lint + type check + format check
pnpm lint:fix                   # Auto-fix all
pnpm format                     # Format with Prettier

# Changesets (for version-worthy changes)
pnpm exec changeset             # Create changeset before PR

# Archive maintenance
pnpm lint:archive               # Enforce archive folder-vs-Completed invariant
pnpm lint:archive-index         # Verify archive/README.md is up to date
pnpm archive:index              # Regenerate archive/README.md
pnpm test:scripts               # Run node:test for scripts/*.test.mjs

# NPM optimization (Claude Code skills)
/check-deps                     # Analyze dependencies (unused, duplicates, security)
/analyze-bundle                 # Check bundle sizes and optimization opportunities
/optimize-imports               # Refactor imports for better tree-shaking
```

## Quality Standards

**CRITICAL: Zero Tolerance for Warnings and Errors**

When working on this codebase, ALL problems must be fixed, regardless of whether they were introduced in the current branch or pre-existing:

- ✅ **Zero ESLint warnings** - All linting rules must pass
- ✅ **Zero TypeScript errors** - Strict type checking with no `any` escapes
- ✅ **Zero test warnings** - Clean test output (React act(), accessibility, etc.)
- ✅ **Zero build warnings** - Vite, ESBuild, etc. must produce clean output
- ✅ **Zero IDE warnings** - SonarQube, accessibility, and static analysis warnings must be resolved (treat as lint errors)
- ✅ **Coverage thresholds met** - 80% for core packages, 70% for frontend
- ✅ **All tests passing** - 100% pass rate across all packages
- ✅ **Mechanical guards passing** - `pnpm test:scripts` enforces:
  - `check-no-zustand-writethrough.mjs` — no Zustand store writes Dexie directly (R-DexieImport / R-PersistStateImport / R-AppDexieImport)
  - `check-no-pii-leakage.mjs` — toast and `console.*` first arguments under `packages/workout-spa-editor/src/{components,hooks,lib}/**` are static (bare string literal or top-level SCREAMING_SNAKE_CASE constant referencing a literal); rule R-PIIInterpolation
  - `check-no-library-dual-mount.mjs` — no-dual-mount invariant for the Library content component (spec/spa-routing); only `LibraryPage.tsx` may import `pages/Library/LibraryContent`, and the guard fails if that path disappears (R-LibraryNoDualMount)
  - `check-session-match-id-shape.mjs` — every `coachingActivityId:` literal in a `sessionMatches` write call site, plus every `[profileId+coachingActivityId]` Dexie reader, MUST be constructed via `buildCoachingActivityId(...)`, `toPersistedCoachingActivityId(...)`, or a `CoachingActivityRecord.id` property access; rule R-SessionMatchIdShape (see `.omc/autopilot/bug-trace.md` §H7 for the original SHORT/COMPOSITE divergence)
  - `check-no-barrel-test-suites.mjs` — no `*.test.{ts,tsx}` may target a subject module that is a pure re-export barrel; test the source modules instead (R-NoBarrelTestSuite, spec/test-minimality)
  - `check-discovery-clock-reset.mjs` — any `*.test.{ts,tsx}` whose static imports reach `hooks/connections/use-discovery-settled` MUST call `resetDiscoveryClock` (or `vi.mock` that hook); rule R-DiscoveryClockReset (spec/test-conventions). The gate measures `Date.now()` against a MODULE-LOAD origin, so a case passes on how long its own file took to reach it. Scope is WITHIN a file: `isolate: true` is in force (no `isolate`/`pool` in `vitest.config.ts`), so module state does not leak between files — the risk is elapsed time and case order inside one file, not cross-file bleed. Rooted at the reader, not at `discovery-clock.ts`: `use-bridge-discovery-bootstrap` only WRITES the clock, and rooting at the clock flags four route-level suites that never measure it
  - `check-frozen-hex-parity.mjs` — a `<canvas>` has no cascade and the chart helpers run before the stylesheet exists under jsdom, so a few modules freeze a hex mirror of the role they stand for. Each frozen constant is pinned to its role's resolved value, because a hand transcription goes stale silently when the ramp moves (R-FrozenHexParity)
  - `check-no-raw-chromatic.mjs` — no raw chromatic Tailwind utility (`bg-red-600`, `text-amber-400`, …) under `packages/workout-spa-editor/src`. The palette is achromatic neutrals + five zone hues + one danger ramp, and a component may only name a role; a raw utility is neither role nor ramp, and the rebrand's own greps could not see it because they look for literal hex and `--brand-*` names. Neutral families and comments are exempt (R-NoRawChromatic)
  - `check-no-smooth-scroll.mjs` — nothing under `packages/workout-spa-editor/src` may set a smooth `scroll-behavior` (CSS `scroll-behavior: smooth`, a `scrollBehavior: "smooth"` style, or Tailwind `scroll-smooth`). A default glide moves the page under a press already started and the release lands on another element; a caller wanting a glide asks per call and honours reduced motion (spec/spa-motion, R-NoGlobalSmoothScroll)
  - `check-model-ids-fresh.mjs` — every model id written by hand into `packages/ai/{README,AGENTS}.md` MUST exist in the generated `MODEL_CATALOG`, or be listed in `HISTORICAL` with a reason (R-ModelIdsFresh). The catalog is regenerated from the installed `@ai-sdk/*` type unions and cannot drift silently; an id typed into prose has no such backstop, and `claude-sonnet-4-5-20241022` — an id that never existed — sat in four documents. A catalog parsing to zero ids is a FAULT
  - `check-model-prices.mjs` — every model in the generated `MODEL_CATALOG` MUST have exactly one entry in `packages/ai/src/providers/pricing/model-prices.json`, priced from its Provider's official pricing page or marked `unpriced` with a reason (the App then shows that model's cost as unknown), each with its `source` URL, a `readOn` date no older than 120 days and not in the future, and, for a priced entry read after 2026-11-23, a `quote` with the page's exact line(s) in which every one of its prices appears (renewing `readOn` means reading the page again and updating the quote); an entry for a model the catalog no longer offers fails too (R-ModelPricesFresh, `pnpm lint:model-prices`). Never guess a price
  - `check-no-inert-floors.mjs` — a runner that cannot run in CI may not let a score decide its exit code (R-NoInertFloors). Inert is decided over the TypeScript AST and the runner's transitive closure of local imports: it, or any module it reaches, names the old credential-bound `load-eval-model`, holds a string literal resolving under `packages/ai/src/evals/claude-cli/` (the live lane over the local Claude Code subscription; every string literal is a candidate specifier), lives there, or uses a loader the walk cannot follow (`createRequire`, a non-literal `import()`/`require()`), which fails closed. Runners are `run-*.{ts,mts,cts,mjs,js,cjs}`, recursively. Two rules, because one is evadable: `process.exit` and `process.exitCode =` take a numeric literal, AND no comparison may be applied to a score-shaped name. The plain grep is defeated by `const ok = rate >= 0.9; process.exit(ok ? 0 : 1)`. A KEYLESS runner is exempt and may gate — a directory-wide ban would forbid the gating runner this project should eventually want
  - `check-coverage-floors-ratchet.mjs` — every coverage floor (the `THRESHOLD` arms in `ci.yml`, each package's vitest `thresholds`, the `codecov.yml` status targets, the `check-coverage.js` default) is compared with its value at the merge base with `origin/main`; a floor lowered or removed fails, raising or adding passes (R-CoverageFloorsRatchet, spec/spa-quality-gates). A codecov `threshold` is a tolerance, so for it RAISING fails. An unresolvable base ref fails closed — the lint job checks out with `fetch-depth: 0`
  - `check-untrusted-fields-fenced.mjs` — a recognized externally-authored field (`name`, `title`, `description`, `notes`, `error`, `message`, `reason`) returned to the model from `application/chat/tools/**` MUST be assigned from `fenceUntrusted(...)`; the guard names the file and the field (R-UntrustedFieldsFenced). It is syntactic: a field under a name outside the set is a KNOWN gap, and an opaque nested payload is invisible to it. Values built only from string literals, and zod schema builders, are app-authored by construction and exempt
  - `check-model-facing-sinks.mjs` — every chat tool whose `execute` returns a value the model reads MUST appear in `scripts/model-facing-sinks.mjs` with a status (`clean` / `fenced` / `unbounded`) and a provenance note naming where its strings are produced (R-ModelFacingSinksDeclared). A field-name allowlist catches the fields you named; this catches the sink you forgot, which is the failure that actually happened — a summarizer passed `workout.name` through raw while the fence docstring claimed it was covered, and a coaching bridge's exception text reached the model through a field called `error`, outside the tools directory, with no summarizer involved. Zero files scanned, an unreadable directory, and an unreadable source are FAULTS, not passes. It also scans `hooks/chat/`, where approved actions run: a `catch` block (typed or not) or promise `.catch((e) => …)` there whose body reads the caught value's text or hands on the value itself (`e.message`, `(e as Error).message`, `e["message"]`, `const { message } = e`, `String(e)`, `JSON.stringify(e)`, `"x" + e`, `${e}`, `return { error: e }`) fails, so an exception's text cannot reach the model as a tool result (R-CaughtErrorTextHidden). Comments are ignored; it is a text scan, so an alias (`const err = e`) or a text-returning helper is a KNOWN gap
  - `check-scripts-orphans.mjs` — every file under `scripts/` and `.github/scripts/` MUST be reachable from a real caller (a `package.json` script, a workflow or composite action, a husky hook, `.claude/settings.json`, the root `eslint.config.js`, or another non-test script) or sit in the `scripts/README.md` manual-tools allowlist. Every reference counts only outside a comment and as a whole path (`max.sh` does not reach `x.sh`, `.github/scripts/x` does not wire `scripts/x`), and reachability is a fixpoint from the wired and allowlisted roots, so two scripts naming only each other are both orphans. A `*.test.mjs` importing a script is not wiring, and neither is a row in any Markdown file (`README.md`, `AGENTS.md`): a script reached only by its own test has no real caller, so a guard needs a `lint:*` entry (R-ScriptsNoOrphans)
  - `check-bridge-ci-coverage.test.mjs` — every `packages/*-bridge` and every published (non-private) library MUST appear in each `ci.yml` enumeration (detect-changes filter, docs-only skip chain, `test` matrix or a dedicated job, a named `THRESHOLD` arm) and, for libraries, in a `codecov.yml` flag under the default patch target, and in every publish-side list (`release.yml` paths, changeset-bot `PUBLISHABLE`, `create-github-releases.js`, the `build` verify loop, the `consume-build-artifacts` default); the two publish lists hold nothing private, a published package without a `test` script fails, and so does a package CI runs `test:coverage` for without that script (`pnpm --filter` exits 0 on a missing script); every detect-changes filter MUST be read by the docs-only skip condition itself, by its exact key and polarity (a per-package `*-changed` step does not count, and `core` is not satisfied by `bridge_core`), and replaying the bash with docs plus that one filter MUST yield `should-test=true`, and the real `Analyze changes` bash is replayed so a package change plus a `.md` yields `should-test=true`. `@kaiord/whoop`, `@kaiord/tanita` and `@kaiord/trainingpeaks` were published with suites CI never ran because this guard only scanned bridges
  - `check-bridge-popup-reads.mjs` — ADR 0004's bounded exception: a working extension's popup may read and interpret Platform data only for its own window. Each bridge's `background.js` declares `POPUP_READS` (internal actions that read for the popup) and `POPUP_READ_SCRIPTS` (scripts only they use), possibly empty; from the AST the guard fails when a popup read is external or not internal (R-PopupReadsDeclared), when any other action reaches a popup read's handler or script through the top-level bindings, or a content script loads one (R-PopupReadsUnreachable), when a path a popup read spells matches no `ALLOWED` entry or code it reaches calls `fetch` without `isAllowed` (R-PopupReadsClosedList), and when code it reaches touches `chrome.storage`, popup.js writes it, or a shipped file writes a key outside `scripts/bridge-popup-reads.vocab.mjs`, where each allowed key has its reason (R-PopupReadsNotStored, `pnpm lint:bridge-popup-reads`)
  - `check-ux-glossary-shape.mjs` — `packages/workout-spa-editor/docs/ux-glossary.md` keeps its Verbs / Nouns / State labels sections and a `**Create**` row (R-UXGlossaryShape, `pnpm lint:ux-glossary`)
  - `check-claims.mjs` — every public claim points to its proof. Each unit of text on a surface registered in `claims/*.json` MUST equal the `text` of a register entry, as many times as it appears (an entry's `count` when it is the same claim): a Markdown heading, list item, paragraph or table row; on an HTML page each text node, `aria-label`, `aria-description`, `alt`, `title`, `placeholder`, the description, keywords, `og:*` and `twitter:*` metas and the JSON-LD a search engine shows; a JSON file's named keys, or every string value of a keyless file (a translation). A `kind: "label"` states nothing and carries no proof; a `kind: "external"` names its `url` and a `read_on` date no older than 180 days; any other claim needs a running test (not in a comment, a string or a skipped describe) or a pin of 16+ characters outside its own surfaces. An entry on none of its surfaces, a missing section or key, an unknown field and a proof that no longer holds all fail (`pnpm lint:claims`, which prints the proof summary). Adding a surface: `claims/README.md`
  - `check-method-figures.mjs` — every figure on `packages/docs/project/how-kaiord-is-built.md` equals its command's output at the commit pinned in the front matter. No shell: each command is split into argv and allowed only as `git rev-list`/`log`/`ls-tree` with the note's options, then `grep -c/-v/-e` and `wc -l` on their input; `-c`, `--output`, `-C`, `--git-dir`, aliases, `ext::`, grep `-f`/`-r`, file operands and paths outside the repo are refused, and git runs with no user or system config (`pnpm lint:method-figures`)
  - `check-retired-terms.mjs` — no registered claims surface (English or Spanish) and no file listed in `scripts/retired-terms.vocab.mjs` uses a retired or withdrawn term: framework, cockpit, lossless, zero data loss, round-trip safe, open standard, interchange format, internal model, aggregator, developer-first, platform for Kaiord itself. It also holds "bridge", "the Kaiord extension" and "Capability"/"Capacidad" (GLOSSARY.md "Capability": the athlete reads "Feature", "Función") off every athlete-facing text: the App's dictionaries and UI copy, the extensions' `_locales` and popups, the store listings, the privacy policy and the docs pages that address the athlete (GLOSSARY.md "Bridge"). The lists, their reasons and an allowlist of exact phrases (package names, the published store address) live in that one file (`pnpm lint:retired-terms`)
  - `check-bridge-locales-en-es.test.mjs` — every `packages/*-bridge` ships exactly `_locales/en` and `_locales/es` with the same keys and placeholders and no empty message, is named "Kaiord for <Platform>" in both (manifest `__MSG_extName__`, `default_locale: "en"`) within the store's 75/132-character limits, and every popup string comes from `_locales` or the shared notices: `popup.html` holds no words and the `KAIORD_POPUP_MESSAGES` fallback repeats `_locales/en` (R-BridgeLocalesEnglishSpanish)
  - `check-connection-notices.mjs` — the four Connection fixes (Install, Update, Sign in to the Platform, Try again) are worded once, in English and Spanish, by `packages/_shared/bridge-core/connection-notices.js`: the App reads it through `@kaiord/i18n` (`connectionNotice`) and every popup loads its vendored copy (`KAIORD_CONNECTION_NOTICES.noticeFor`). It fails on a fifth fix, on a sentence in the App's dictionaries, its UI source or a popup that words a fix outside that file (patterns and the reasoned exceptions in `connection-notices.vocab.mjs`), and on a popup whose Platform name or sign-in page differs from the App's (R-ConnectionNoticesSingleSource, `pnpm lint:connection-notices`)
  - `check-capability-surfaces.mjs` — nothing reaches a Capability's surface without a value import of the read API (`useCapabilities()` / `<CapabilityGate surface>`, `packages/workout-spa-editor/src/contexts/capabilities-context.tsx`); a type-only import asks nothing. Reading the catalogue (`lib/capabilities/capability-catalogue.ts`) from its TypeScript AST, it fails when a production file outside a Capability imports one of its modules (`MODULES` in `scripts/capability-surfaces.vocab.mjs`, one entry per Capability) without the read API (the lazy route table only while `App.tsx` mounts `CapabilityRouteGate`; R-CapabilityModuleThroughReadApi), spells one of its routes or the path of a settings section it owns outside the catalogue instead of `capabilityHome(id)` (R-CapabilityRouteLiteral), names a surface registry (nav destinations, settings rows and rail, the assistant's Tools and its list) outside its gate readers, each of which must ask the read API or be handed its answer by a declared file that does, and its reasoned lookups (R-CapabilityRegistryGate), or reads the athlete's decisions (the `capabilityDecisions` store) without resolving them through the read API, `application/` included (R-CapabilityDecisionThroughReadApi). A missing module, reader or lookup, a Capability without modules, or a catalogue that parses to nothing, fails too (`pnpm lint:capability-surfaces`). Adding a Capability is one catalogue entry plus its `MODULES`; a new kind of surface adds a registry row there
  - `check-boundaries-allowlist.mjs` — the `boundaries/dependencies` allowlist in `scripts/boundaries-allowlist.mjs` is shrink-only: it may never grow past `BOUNDARIES_ALLOWLIST_MAX`, every entry needs a reason, an entry absent from the list at the merge base with `origin/main` fails (so a swap under the cap is caught; an unresolvable base fails closed), and an entry whose file no longer imports `adapters/` (static, side-effect or dynamic `import()`, comments ignored) is stale and must be deleted (R-BoundariesAllowlistShrinkOnly). Never park a _new_ violation here — fix the import instead

If you encounter warnings or errors during your work:

1. **Fix them immediately** - Don't defer or document for later
2. **Fix pre-existing issues** - Clean up technical debt proactively
3. **Leave the codebase cleaner** - Boy Scout Rule applies

This policy ensures professional code quality and prevents warning/error accumulation.

## Never auto-remediate

Some actions reach people outside this repository. An agent NEVER takes them on
its own, even to fix a failure it caused. It diagnoses, gathers the evidence,
opens an issue, and messages Pablo with the exact command. Pablo runs it himself
with `!`. Commands typed with `!` skip hooks and permission rules (verified on
Claude Code 2.1.304).

| Class                | What it covers in Kaiord                                                                                                                                                                                                                                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm-publish`        | `npm`/`pnpm`/`yarn publish`, `changeset publish`, `scripts/changeset-publish.sh`, `npm unpublish`/`deprecate`/`dist-tag`/`owner`/`access`. `release.yml` is the only publisher.                                                                                                                                                                                   |
| `release-tags`       | Pushing or deleting release tags (`@kaiord/<pkg>@x.y.z`, `v*`, `--tags`), `gh release create/edit/delete/upload`, `scripts/create-github-releases.js`, deleting `main` or `changeset-release/*`, `git push --mirror/--all/--prune`.                                                                                                                               |
| `prod-deploy`        | Pushing to `main` (`deploy-site.yml` deploys kaiord.com and `release.yml` publishes to npm), `gh workflow run` of a release/deploy/CWS workflow, `scripts/cws-api.mjs upload/publish` (Chrome Web Store), `wrangler deploy`/`delete`/`rollback`/`versions deploy`/`triggers deploy` (Cloudflare Workers and their kaiord.com routes; `--dry-run` allowed).        |
| `force-push`         | `--force`, `--force-with-lease`, `-f`, `+refspec`.                                                                                                                                                                                                                                                                                                                |
| `repo-settings`      | `gh secret`/`gh variable` set/delete, `gh repo edit/delete/rename/archive`, deploy keys, `gh pr merge --admin`, and a mutating `gh api` call on repo settings, rulesets, branch protection, secrets, environments, hooks, releases, tag refs or git tags (also `git/refs` with a tag or protected `ref=`, `merges` into `main`, and `contents` writes to `main`). |
| `security-workflows` | Weakening `security.yml`, `codeql.yml` or any required check, and `gh workflow disable/enable`.                                                                                                                                                                                                                                                                   |
| `athlete-data`       | Writing to or deleting from a real athlete's account: `kaiord garmin push`, and the `kaiord_garmin_push` MCP tool.                                                                                                                                                                                                                                                |

Kaiord runs no backend that stores user data. The one server it runs is the
stateless remote Worker behind `kaiord.com/mcp` and `kaiord.com/a2a`, which
converts workouts in transit and keeps nothing. User data lives in the browser
and in the athlete's third-party accounts, which is why the athlete-data class
covers Garmin Connect.

**Enforced by code** (`.claude/settings.json`, spec `agent-guardrails`). These rules are not advice to follow:

- `.claude/hooks/never-auto-remediate.cjs` (PreToolUse, Bash) denies every class above
  except "weakening" a workflow by editing it, which no parser can judge. It reads
  through `&&`, `;`, pipes, `bash -c`, `$(...)`, env prefixes, `sudo` and `rtk`. It
  allows `--dry-run`. `permissions.deny` repeats the commonest prefixes and denies
  the `kaiord_garmin_push` MCP tool.
- `.claude/hooks/plan-approval-guard.cjs` (PreToolUse, Edit|Write|MultiEdit|NotebookEdit)
  blocks writes to files in any worktree of this repo until Pablo has typed a prompt
  in the session. The receipt is written by `.claude/hooks/record-human-approval.cjs`
  (UserPromptSubmit), stored at `$TMPDIR/claude-guards/approvals/<session_id>.json`,
  and lasts 12 h. Task notifications, cross-session messages and teammate messages
  do not count as a human prompt. Subagents share the parent's `session_id` and so
  inherit its receipt. An agent-team teammate has its own `session_id`, so it uses
  the lead's receipt, found from `--parent-session-id` in its process ancestry. No receipt is needed for `.omc/**`, untracked `.claude/**` state, or
  anything outside the repo. Tracked files under `.claude/` (settings, hooks, agents,
  skills, plugins, commands) do need one, and so does any new file there. The block message is "no human approval in this session: ask Pablo, or
  wait for his message".
- `.claude/hooks/related-tests-stop.cjs` (Stop and SubagentStop) runs the tests
  related to the worktree's changed files: `vitest related --run` per package, and
  the co-located `*.test.mjs` for `scripts/` and `.claude/hooks/`. They run under
  `~/.claude/hostguard/hg-gate.sh` with a 180 s budget. A red result blocks the turn
  and names the failing tests. A timeout or host pressure (exit 75) lets the turn
  close, with a warning and a line in `$TMPDIR/claude-guards/guards.log`. The hook
  never skips because `stop_hook_active` is set. It allows at most 3 consecutive
  blocks per session and agent (`$TMPDIR/claude-guards/<session_id>.json`); the next
  red Stop goes through with a loud message. An unchanged red tree reuses the recorded
  failures instead of re-running. A timeout or host pressure resets the count. A
  deleted code file runs its package's whole suite. A subagent whose transcript shows no
  Edit or Write call is not checked, because it cannot fix the tests. Likewise a Stop
  whose turn (everything after the last user prompt) made no Edit or Write call is
  not checked, so a question in a dirty worktree is not blocked.

**Limits.** These guards stop an agent drifting past a gate by accident. They are
not a sandbox:

- Anything that can write `$TMPDIR/claude-guards/` can forge a receipt or reset the counter.
- A file written by a Bash command (`sed -i`, `>`) is not an Edit.
- A command assembled at run time (a variable, or a script file) is invisible to the parser.
- A `/loop` firing replays its prompt without a marker, so it reads as human.
- `gh run rerun` of a deploy run looks the same as a CI rerun, so it is not blocked.
- A branch named like a version (`v2.0.0-x`) is denied as a release tag.
- A subagent that writes only through Bash is treated as read-only by the Stop hook.
- A session started in a non-repo container directory (for example
  `/Users/pablo/development/kaiord.worktrees`) loads no project hooks at all.
- The Stop hook tests the worktree of the session's cwd; edits made in a
  different worktree are not test-checked.

## Architecture (Hexagonal + Plugin)

```
packages/
├── core/src/
│   ├── domain/           # Pure types & Zod schemas (zod and @noble/hashes only)
│   ├── application/      # Use cases, provider types (depends only on ports)
│   ├── ports/            # I/O contracts (interfaces)
│   └── adapters/logger/  # Console logger only
├── fit/src/adapters/     # FIT reader/writer implementations
├── tcx/src/adapters/     # TCX reader/writer/validator implementations
├── zwo/src/adapters/     # ZWO reader/writer/validator implementations
├── all/src/              # Meta-package wiring all adapters
├── cli/src/              # CLI commands
└── mcp/src/              # MCP server for AI/LLM integration
```

**Critical rules:**

- `domain` depends on nothing except `zod` (schemas) and `@noble/hashes` (canonical hashing)
- `application` MUST NOT import external libs or adapters
- Adapter packages (`fit`, `tcx`, `zwo`) depend on `core` only
- Strategy pattern: readers/writers injected into generic core functions
- KRD is the canonical format; all conversions go through KRD

## Public API

```typescript
// Core: format-agnostic conversion with strategy injection
fromBinary(buffer: Uint8Array, reader: BinaryReader, logger?: Logger): Promise<KRD>
fromText(text: string, reader: TextReader, logger?: Logger): Promise<KRD>
toBinary(krd: KRD, writer: BinaryWriter, logger?: Logger): Promise<Uint8Array>
toText(krd: KRD, writer: TextWriter, logger?: Logger): Promise<string>

// Adapters: dual exports (pre-built + factory)
import { fitReader } from '@kaiord/fit';        // pre-built
import { createFitReader } from '@kaiord/fit';   // factory(logger?)
```

## Language

**All code, comments, documentation, commit messages, and AI-generated content MUST be in English**, regardless of the language the user communicates in. This includes:

- Code comments and documentation
- Commit messages and PR descriptions
- Changeset descriptions
- Error messages and logs
- AI agent responses and plans

## Code Style

- **TypeScript strict mode** - No implicit `any`
  - **Documented exception — bridge extensions**: the `packages/*-bridge`
    packages (`garmin-bridge`, `train2go-bridge`, `whoop-bridge`,
    `trainingpeaks-bridge`, `tanita-bridge`) are plain
    JavaScript. Chrome extensions ship as flat, unbundled files that the
    packager copies verbatim, with shared code vendored by byte-copy (see
    `openspec/specs/bridge-core/spec.md` for the packaging/vendoring
    contract; `openspec/specs/adapter-contracts/spec.md` covers the
    background/content/messaging security pattern). The strict-TS policy
    does not apply there; their correctness is covered by their vitest
    suites.
- **Max 100 lines per file** (tests exempt)
  - Do NOT write JSDoc preambles that justify file extractions, reference
    PRs/issues, or narrate prior code states. The 100-line cap is enforced by
    ESLint; the split itself does not need explanation. Choose a descriptive
    file name instead. Comments are reserved for non-obvious algorithm or
    invariant explanation.
- **Max 40 lines per function** (60 for React components)
- **Use `type` not `interface`**
- **Separate type imports**: `import type { X } from "..."`
- **Functions over classes** - Factory functions (`createValidator()`) preferred

**Schema conventions:**

- Domain schemas use **snake_case**: `indoor_cycling`, `lap_swimming`
- Adapter schemas use **camelCase**: `indoorCycling`, `lapSwimming`
- Access enum values via `.enum`: `subSportSchema.enum.indoor_cycling`

**File naming:**

- Files: `kebab-case.ts`
- Mappers: `*.mapper.ts` (simple transformation, no logic, no tests)
- Converters: `*.converter.ts` (complex logic, requires tests)

## State Management

- **Zustand**: ONLY for `workout-store` (editor runtime: undo/redo, selection, clipboard). Never auto-persisted.
- **Dexie.js + `useLiveQuery`**: All persisted data (workouts, templates, profiles, AI providers, sync state). One query per page.
- **React state**: Ephemeral UI (useState for modals/spinners, useContext for shared runtime like bridge status).

Rule: "Editor runtime -> Zustand. Persisted data -> Dexie. Local UI -> React state."

## Testing

- **Round-trip tolerances**: time ±1s, power ±1W or ±1%FTP, HR ±1bpm (±0.5% as a share of maximum: FIT stores whole percent), cadence ±1rpm, distance ±1m and pace ±0.01m/s (FIT stores distance in whole centimetres and speed in whole mm/s; both bounds are the round-trip validator's defaults); declared once in `DECLARED_TOLERANCES` (`@kaiord/core`)
- **Coverage**: 80% for core, 70% for frontend
- Test utilities: `@kaiord/core/test-utils` exports fixture loaders

**Test types:**

- Unit tests for pure functions
- Integration tests for conversion pipelines
- Round-trip tests (FIT ↔ KRD ↔ TCX)
- CLI smoke: `kaiord convert --in sample.krd --out out.tcx`

### Test conventions (mechanically enforced — see `openspec/specs/test-conventions/spec.md`)

Two structural invariants on every `*.test.{ts,tsx}` file under `packages/**`:

1. **Title rule** (`R-ItTitleShould`) — every `it()`/`it.skip()`/`it.only()`/`it.each([...])(...)` title MUST start with the literal seven characters `s`, `h`, `o`, `u`, `l`, `d`, space (case-sensitive lowercase). Aliases via AST shape (any `it[.<alias>]`); vitest substitution placeholders stripped before the prefix check.
2. **AAA rule** (`R-ItBodyAAA`) — every `it()` body MUST contain canonical Pascal-case line comments `// Arrange`, `// Act`, `// Assert` (in that order, separated by blank lines). Multiple statements per section; empty sections allowed (the marker is required, the body can be empty).

```ts
it("should reject malformed input", () => {
  // Arrange
  const input = "bad";

  // Act
  const result = parse(input);

  // Assert
  expect(result.error).toBe("malformed");
});
```

Out-of-scope: `*.stories.{ts,tsx}`, `test-utils/`, `test-setup.ts`, `e2e/`.

Enforced at IDE (ESLint `vitest/valid-title` at `'error'`), pre-commit (`scripts/check-test-{title-should,aaa}.mjs --changed-files`), and CI (full-tree mode).

## Contribution Flow

1. **Spec phase** (for features and non-trivial fixes):
   - `/opsx:explore` — investigate the area, understand constraints
   - `/opsx:propose` — create proposal, specs, design, tasks in `openspec/changes/<slug>/`
   - Review and iterate on the spec before writing any code
2. Create feature branch: `feature/my-feature`, `fix/my-fix`
3. Implement following spec tasks and hexagonal architecture (`/opsx:apply`)
4. Add tests (follow AAA pattern, verify against spec scenarios)
5. Verify spec compliance: `/opsx:verify`
6. Run: `pnpm -r test && pnpm -r build && pnpm lint:fix`
7. Add changeset: `pnpm exec changeset` (for features/fixes)
8. Commit: `feat(scope): description` (conventional commits)
9. After PR merge: `/opsx:archive` — move change to archive

## OpenSpec Commands

| Command         | Purpose                                      |
| --------------- | -------------------------------------------- |
| `/opsx:explore` | Investigate a feature area before proposing  |
| `/opsx:propose` | Create proposal + specs + design + tasks     |
| `/opsx:apply`   | Implement guided by active spec              |
| `/opsx:verify`  | Verify implementation against spec scenarios |
| `/opsx:archive` | Archive completed change after merge         |
| `/opsx:sync`    | Update domain specs after refactors          |

## Adding a New Package

When adding a new publishable package to the monorepo, update these CI/CD files:

1. **`.changeset/config.json`** - Add to `linked` array
2. **`.github/workflows/changeset-bot.yml`** - Add to `PUBLISHABLE` list
3. **`.github/workflows/release.yml`** - Add to the `paths` trigger
4. **`.github/workflows/ci.yml`** - Add to `detect-changes` (filter + docs-only skip chain), the `test` matrix, a named `THRESHOLD` arm, and `build` verification
5. **`codecov.yml`** - Add a flag over `packages/<pkg>/src/`
6. **`scripts/create-github-releases.js`** - Add package entry for GitHub releases
7. **`.github/actions/consume-build-artifacts/action.yml`** - Add to the `expected-packages` default

`scripts/check-bridge-ci-coverage.test.mjs` fails `pnpm test:scripts` when steps 2-7 are missed.

## Key References

- `AGENTS.md` - Strict AI guidance (non-negotiables)
- `openspec/config.yaml` - Project constraints for AI planning
- `openspec/specs/` - Domain specs (architecture, KRD format, adapter contracts)
- `openspec/SPEC_TEMPLATE.md` - Canonical shape for new domain specs
- `openspec/changes/` - Active feature specs and proposals
- `openspec/changes/archive/README.md` - Auto-generated index of archived changes. Do NOT hand-edit; run `pnpm archive:index` to refresh. CI verifies it is in sync via `pnpm lint:archive-index`.
- `scripts/check-spec-format.mjs` - Spec-format lint; run via `pnpm lint:specs`
- `docs/` - Architecture docs, code style, testing strategies
- `docs/krd-format.md` - KRD format specification

## Authoring a new capability spec

1. Copy `openspec/SPEC_TEMPLATE.md` to `openspec/specs/<capability-slug>/spec.md`.
2. Replace every `<...>` placeholder; leaving one will fail `pnpm lint:specs`.
3. Run `pnpm lint:specs` before committing. It runs the structural lint
   (tests + static checks) and `npx openspec validate --specs`. CI enforces
   the same check via `pnpm lint`.

## Archive conventions

Archived OpenSpec changes live under `openspec/changes/archive/YYYY-MM-DD-<slug>/`.
The date prefix is assigned once when the change is archived and MUST equal the
`> Completed:` marker at the top of its `proposal.md`. This invariant is enforced
by `scripts/check-archive-dates.mjs` via `pnpm lint:archive` (runs in CI as part
of `pnpm lint`).

The auto-generated `openspec/changes/archive/README.md` index MUST stay in sync
with its source folders — run `pnpm archive:index` after adding or renaming an
archive. CI verifies freshness via `pnpm lint:archive-index`
(`scripts/check-archive-index.mjs`), which prints the first differing lines on
failure so the fix is obvious from the log.

## Repo scripts

`scripts/` holds repo-wide tooling (archive invariants, extension packaging,
setup helpers). See `scripts/README.md` for the full inventory. Every
non-trivial script there MUST have a co-located `*.test.mjs` using `node:test`;
CI runs `pnpm test:scripts` in the lint job, and the husky `pre-commit` hook
runs the same suite locally.

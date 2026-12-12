<!-- Generated: 2026-05-14 | Updated: 2026-05-14 -->

# kaiord

## Purpose

Kaiord's axis (ADR 0006): "All your training and health data is yours: the
plan, what you did, your notes and your health. Bring it from anywhere, take it
anywhere." It is for athletes who plan and manage their own training, with or
without a coach. The Kaiord App (`packages/workout-spa-editor`) brings a
Platform export in (Convert only or Import), takes everything out (a Full
export as KRD, CSV, FIT, TCX, ZWO, GCN, GPX, sends to Garmin Connect,
TrainingPeaks and intervals.icu) and shows a Loss notice before any lossy
Export; the browser extensions are a shortcut to each Platform. KRD is a
public, versioned standard (ADR 0005). Developers are a secondary audience,
served by the Kaiord SDK: the libraries, CLI and MCP server in this TypeScript
monorepo, built on a strict hexagonal / ports-and-adapters architecture, with
a VitePress documentation site.

## Key Files

| File                      | Description                                                               |
| ------------------------- | ------------------------------------------------------------------------- |
| `AGENTS.md`               | This file — strict AI/agent guidance (hexagonal rules, KRD, code style)   |
| `CLAUDE.md`               | Claude Code project instructions (commands, conventions, hexagonal rules) |
| `REVIEW.md`               | Review passes and severity for AI and human PR reviewers                  |
| `README.md`               | Human-facing project overview                                             |
| `CONTRIBUTING.md`         | Contributor workflow, OpenSpec flow, changesets                           |
| `DEPLOYMENT.md`           | Release/deployment notes                                                  |
| `LICENSE`                 | MIT license                                                               |
| `NOTICE`                  | Third-party attributions                                                  |
| `THIRD-PARTY-LICENSES.md` | Aggregated third-party license disclosures                                |
| `package.json`            | Workspace root manifest; lint/test/build scripts, pnpm overrides          |
| `pnpm-workspace.yaml`     | Declares `packages/*` as workspace members                                |
| `tsconfig.base.json`      | Base TypeScript config (strict mode) inherited by every package           |
| `eslint.config.js`        | Root ESLint flat config (boundaries, vitest rules, import sort)           |
| `knip.json`               | Dead-code / unused-export configuration                                   |
| `lychee.toml`             | Markdown link-checker configuration                                       |
| `commitlint.config.mjs`   | Conventional Commits rules                                                |
| `commitlint.vocab.mjs`    | Shared vocabulary/scopes for commit messages                              |
| `codecov.yml`             | Coverage upload configuration                                             |
| `CHANGELOG.md`            | Root changelog aggregating per-package changesets                         |

## Subdirectories

| Directory        | Purpose                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `packages/`      | All workspace packages (core + adapters + apps) (see `packages/AGENTS.md`)                    |
| `docs/`          | Project-level docs (architecture, KRD spec, runbooks) (see `docs/AGENTS.md`)                  |
| `openspec/`      | Spec-driven development workflow: proposals, domain specs, archive (see `openspec/AGENTS.md`) |
| `scripts/`       | Repo-wide tooling (lint guards, archive invariants, packaging) (see `scripts/AGENTS.md`)      |
| `styles/`        | Shared CSS/fonts consumed by frontend packages (see `styles/AGENTS.md`)                       |
| `test-fixtures/` | Real-world FIT/TCX/ZWO/GCN/KRD fixtures used across packages (see `test-fixtures/AGENTS.md`)  |
| `assets/`        | Brand/marketing assets used by frontends and docs (see `assets/AGENTS.md`)                    |

## For AI Agents

### Non-negotiables

- **Hexagonal architecture**: `domain` → `application` → `ports` → `adapters`.
  Inner layers MUST NOT import outer layers or external libraries; the only
  exceptions are `zod` (schemas) and `@noble/hashes` (canonical hashing) in
  `domain`.
- **KRD is canonical**: every conversion goes through KRD
  (`application/vnd.kaiord+json`). Zod schemas guard runtime; JSON Schema is
  emitted for external consumers via AJV.
- **Typed API**: TypeScript strict mode, no implicit `any`, no `any` escapes.
- **Never relax rules**: lint, coverage thresholds, and quality gates apply to
  ALL code including pre-existing violations. Fix the code, never downgrade
  the rule.
- **Zero tolerance**: zero ESLint warnings, zero TS errors, zero test warnings,
  zero build warnings, zero IDE warnings.
- **Round-trip safety**: time ±1s, power ±1W or ±1%FTP, HR ±1bpm (±0.5% as
  a share of maximum: FIT stores whole percent), cadence ±1rpm, distance ±1m
  and pace ±0.01m/s (FIT stores distance in whole centimetres and speed in
  whole mm/s; both bounds are the round-trip validator's defaults). Declared
  once, with reasons, in `DECLARED_TOLERANCES` (`@kaiord/core`).
- **Never auto-remediate**: an agent never runs, on its own, an npm publish, a
  release tag, a push to `main`, a production deploy (kaiord.com, Chrome Web
  Store), a force-push, a change to repo settings, rules or secrets, a weakened
  security workflow, or a write to a real athlete's account. Diagnose, gather the
  evidence, open an issue and message Pablo; he runs it with `!`. Hooks in
  `.claude/settings.json` enforce this. See `CLAUDE.md`, "Never auto-remediate".

### Reviewing a PR

Review against [`REVIEW.md`](./REVIEW.md): its passes, the "gate actually
ran" check, and the Important / Nit severity split.

### Spec awareness

Before any non-trivial change:

1. Look in `openspec/changes/` for an active proposal matching the work.
2. If found, read `proposal.md`, `design.md`, and `tasks.md` before coding.
3. Reference `openspec/specs/` for canonical domain/architecture constraints.
4. Follow the hexagonal order in `tasks.md`; tick items `[x]` as you progress.
5. If no spec exists for a non-trivial change, run `/opsx:propose` first.

### Working in this directory

- Install with `pnpm install`; the workspace uses pnpm 9.15+ and Node ≥22.12.0.
- All source/comments/commits/docs MUST be in English (regardless of user
  language).
- Files ≤100 lines; functions <40 LOC (60 for React components). Tests exempt.
  - Do NOT write JSDoc preambles that justify file extractions, reference
    PRs/issues, or narrate prior code states. The 100-line cap is enforced by
    ESLint; the split itself does not need explanation. Choose a descriptive
    file name instead. Comments are reserved for non-obvious algorithm or
    invariant explanation.
- Prefer `type` over `interface`; separate type imports (`import type {...}`).
- Functions over classes; factories like `createValidator()`.
- Domain schemas: **snake_case** (`indoor_cycling`). Adapter schemas:
  **camelCase** (`indoorCycling`).
- Files: `kebab-case.ts`. Mappers `*.mapper.ts` (pure, no tests). Converters
  `*.converter.ts` (logic, requires tests).
- **Worktree hygiene**: one worktree per feature/program under
  `~/development/kaiord.worktrees/`. Remove a worktree as soon as its work is
  finished (branch pushed/merged and no agent still working in it):
  `git worktree remove <path> && git worktree prune`. Branches survive worktree
  removal; regenerated `packages/*/icons/*.png` noise is safe to discard with
  `--force`. Never leave finished worktrees around — keep the workspace clean.

### Testing requirements

- 80% coverage on `core` packages, 70% on frontend.
- Test conventions enforced mechanically (see `openspec/specs/test-conventions/`):
  - `R-ItTitleShould` — every `it()` title MUST start with `"should "`.
  - `R-ItBodyAAA` — every `it()` body MUST contain `// Arrange`, `// Act`,
    `// Assert` line comments in order, separated by blank lines.
- Verify before commit:
  ```bash
  pnpm -r build && pnpm -r test && pnpm lint:fix
  ```

### Mechanical guards (run via `pnpm test:scripts` / `pnpm lint`)

- `check-no-zustand-writethrough.mjs` — Zustand store MUST NOT write Dexie
  directly (R-DexieImport / R-PersistStateImport / R-AppDexieImport).
- `check-no-pii-leakage.mjs` — toast/`console.*` first args under SPA
  `{components,hooks,lib}/**` must be static literals (R-PIIInterpolation).
- `check-no-library-dual-mount.mjs` — only `LibraryPage.tsx` may import the
  Library content component `pages/Library/LibraryContent`, and the guard
  fails if that path disappears (R-LibraryNoDualMount).
- `check-session-match-id-shape.mjs` — every `coachingActivityId:` literal in a
  `sessionMatches` write call site and every `[profileId+coachingActivityId]`
  Dexie reader MUST be constructed via `buildCoachingActivityId(...)`,
  `toPersistedCoachingActivityId(...)`, or a `CoachingActivityRecord.id` access
  (R-SessionMatchIdShape).
- `check-archive-dates.mjs` — `openspec/changes/archive/YYYY-MM-DD-<slug>/`
  date prefix MUST equal the `> Completed:` marker inside `proposal.md`.
- `check-archive-followups.mjs` — `> Deferred to: #N` marker invariants.
- `check-spec-format.mjs` — domain spec structure (run as `pnpm lint:specs`).
- `check-scripts-orphans.mjs` — every `scripts/*` and `.github/scripts/*` file
  is wired; a test importer or a row in any Markdown file is not wiring
  (R-ScriptsNoOrphans).
- `check-bridge-ci-coverage.test.mjs` — every `packages/*-bridge` and every
  published library is in each `ci.yml` / `codecov.yml` enumeration and every
  publish-side list (release paths, changeset-bot, GitHub releases, verify
  loop, consume-build-artifacts default), and the docs-only skip chain is
  replayed so a package change plus a `.md` still tests.
- `check-ux-glossary-shape.mjs` — the SPA UX glossary keeps its required
  sections (R-UXGlossaryShape, `pnpm lint:ux-glossary`).
- `check-bridge-exact-origin.mjs` — every bridge answers the exact App origin
  `https://kaiord.com` only: manifests declare `https://kaiord.com/*` (plus
  the two Vite dev ports in `manifest.json`), and no shipped bridge source
  outside `bridge-envelope.js` tests the origin by suffix, substring, prefix
  or pattern (R-BridgeExactOrigin); every bridge answers its internal channel
  only through `createInternalDispatch`, so a content script gets no answer,
  and any other `onMessage` listener cannot answer (R-BridgeInternalDispatch).
- `check-bridge-popup-reads.mjs` — ADR 0004's bounded exception: each
  bridge declares its popup's reads (`POPUP_READS`, `POPUP_READ_SCRIPTS`);
  a popup read is an internal action only, no other action reaches its code
  (R-PopupReadsUnreachable), it asks only for paths on `ALLOWED` through
  `isAllowed` (R-PopupReadsClosedList), and nothing it reads is stored: every
  `chrome.storage` write uses a key listed with its reason in
  `scripts/bridge-popup-reads.vocab.mjs` and popup.js writes none
  (R-PopupReadsNotStored, `pnpm lint:bridge-popup-reads`).
- `check-security-audit-required.mjs` — the required `Dependency Security
Audit` job keeps its exact name, reports on every pull request and on push
  to `main`, and fails on a high/critical finding or a missing report
  (R-SecurityAuditAlwaysReports).
- `check-security-policy.mjs` — `SECURITY.md` and `/.well-known/security.txt`
  name the same contact and `Expires` stays current (`pnpm lint:security-policy`).
- `check-claims.mjs` — every unit of text on a surface registered in one of
  the ten `claims/*.json` files (the five extensions' listings and policy
  sections, the landing, the App page, the docs intros and `llms.txt`, the
  READMEs, the method note, the platform-access register) equals a register
  entry, as many times as it appears; every entry is still on its surface; a
  label carries no proof, an external claim is read again within 180 days,
  and any other claim is proven by a running test or pinned code, or declared
  by the owner's author statement, counted apart and never as proven
  (`pnpm lint:claims`, which prints a proof summary; how to add a surface:
  `claims/README.md`).
- `check-method-figures.mjs` — every figure on the method note
  (`packages/docs/project/how-kaiord-is-built.md`) equals the output of its
  stated command, and every command names the commit pinned in the note's
  front matter, so new commits never move a figure. Commands run without a
  shell, only from an allowlist of git, grep and wc words, with no user or
  system git config (`pnpm lint:method-figures`; needs full history, as the CI
  lint job has).
- `check-retired-terms.mjs` — no registered claims surface (English or
  Spanish) and no file listed in `scripts/retired-terms.vocab.mjs` uses a term
  GLOSSARY.md retired or withdrew: framework, cockpit, lossless, zero data
  loss, round-trip safe, open standard, interchange format, internal model,
  aggregator, developer-first, platform for Kaiord itself; and no athlete-facing text (the App's dictionaries and copy,
  the extensions' `_locales` and popups, the store listings, the privacy
  policy, the docs pages that address the athlete) says "bridge", "the
  Kaiord extension" or "Capability"/"Capacidad" (the athlete reads "Feature",
  "Función") (`pnpm lint:retired-terms`).
- `check-bridge-locales-en-es.test.mjs` — every extension ships `_locales/en`
  and `_locales/es` at parity (same keys and placeholders, none empty), is
  named "Kaiord for <Platform>" in both, and takes every popup string from
  `_locales` or the shared notices (R-BridgeLocalesEnglishSpanish).
- `check-connection-notices.mjs` — a Connection that does not work shows one
  of four fixes (Install, Update, Sign in to the Platform, Try again), each
  worded once in English and Spanish by
  `packages/_shared/bridge-core/connection-notices.js`, which the App reads
  through `@kaiord/i18n` and every popup vendors; a fifth fix, a second
  wording in the App or an extension, or a popup naming its Platform or
  sign-in page unlike the App fails (`pnpm lint:connection-notices`,
  R-ConnectionNoticesSingleSource).
- `check-capability-surfaces.mjs` — every screen, route, settings section,
  Tool, in-screen part and link reaches a Capability's surface only through a
  value import of the read API (`useCapabilities()` / `<CapabilityGate>`): no
  import of a Capability's modules without it, no route or owned settings
  path spelled outside the catalogue (`capabilityHome(id)`), no surface
  registry read outside its gate, no decision read without resolving it
  there (`pnpm lint:capability-surfaces`; modules and registries in
  `scripts/capability-surfaces.vocab.mjs`).
- `local/no-jsx-literal-text` + `local/no-literal-copy` (ESLint rules in
  `scripts/eslint-rules/`) — every string the athlete reads in the Kaiord App
  comes from the `en`/`es` dictionaries: JSX copy, toasts, error and message
  setters, copy properties and label maps fail `pnpm lint` (scope and allow
  list: `jsx-literal-scope.mjs`).
- `check-site-csp.mjs` — every page of the assembled site (landing, docs,
  App) carries a content security policy first in `<head>` that hashes its
  inline scripts and admits no unsafe script source (run by `e2e-prod-base`
  and the deploy on the assembled site).

### Common patterns

- **Strategy pattern**: format-agnostic conversions take a reader/writer
  injection. Pre-built and factory variants are exported by every adapter
  package:
  ```ts
  import { fitReader, createFitReader } from "@kaiord/fit";
  ```
- **Public API**:
  ```ts
  fromBinary(buf: Uint8Array, reader: BinaryReader, logger?: Logger): Promise<KRD>
  fromText(text: string, reader: TextReader, logger?: Logger): Promise<KRD>
  toBinary(krd: KRD, writer: BinaryWriter, logger?: Logger): Promise<Uint8Array>
  toText(krd: KRD, writer: TextWriter, logger?: Logger): Promise<string>
  ```
- **State (SPA editor)**: Zustand for editor runtime (undo/redo, selection,
  clipboard — never auto-persisted). Dexie + `useLiveQuery` for all persisted
  data. React state for ephemeral UI.

### Contribution flow

0. Active spec? If not, `/opsx:propose`.
1. Implement domain → application → ports → adapters (hexagonal order).
2. Add tests (unit + round-trip where applicable; AAA + `should ` titles).
3. `pnpm -r build && pnpm -r test && pnpm lint:fix`.
4. Add a changeset if version-worthy: `pnpm exec changeset`.
5. Update docs if public API changes.
6. After merge: `/opsx:archive`; then `pnpm archive:index` to refresh the index.

### llms.txt / GEO surfaces

The site serves `llms.txt` files for AI answer engines per the
[llms.txt spec](https://llmstxt.org/): `packages/landing/public/llms.txt`
(served at `https://kaiord.com/llms.txt`) plus the VitePress-generated
`/docs/llms.txt` and `/docs/llms-full.txt` corpus mirrors. Format rules the
hand-maintained landing file MUST keep (Lighthouse's "Agent Accessibility"
audit enforces them):

- A single H1 title followed by a `>` blockquote summary.
- H2 sections listing **markdown links** — `- [Name](https://url): description`.
  Bare URLs are not recognized as links by the spec or the audit.
- New product surfaces (packages, docs sections, the Chrome extension) get a
  link entry when they ship.

## Automated nightly maintenance (maintainer machine)

Autonomous **launchd jobs** run on the maintainer's Mac (not CI, not part of the
repo). They open **labeled PRs**; a paired watcher drives each PR's CI to green.
Recognize these bot-authored branches/labels — they appear without a human
opening them.

| launchd label                    | Schedule    | Script                              | Produces                                                                                                     |
| -------------------------------- | ----------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `com.kaiord.nightly-test-review` | 03:15 daily | `~/.kaiord/nightly-test-review.sh`  | `chore/nightly-test-review-*` → PR label `auto-test-review`                                                  |
| `com.kaiord.watch-test-review`   | every 20m   | `~/.kaiord/watch-test-review-pr.sh` | drives `auto-test-review` PRs to green + merges                                                              |
| `com.kaiord.nightly-minify`      | 04:15 daily | `~/.kaiord/nightly-minify.sh`       | `chore/minify-<pkg>-*` → PR label `auto-minify`                                                              |
| `com.kaiord.watch-minify-pr`     | every 20m   | `~/.kaiord/watch-minify-pr.sh`      | drives `auto-minify` PRs to green (merges only if opted in)                                                  |
| `com.kaiord.watch-main-green`    | every 20m   | `~/.kaiord/watch-main-green.sh`     | read-only guard: opens `needs-human` issue if the tip of `main` has a red **full-CI** run (any merge source) |

Shared conventions: every script does `unset ANTHROPIC_API_KEY` to use the Claude
**subscription** login (`~/.claude`, never the paid API), runs
`claude -p --dangerously-skip-permissions --model claude-opus-4-8`, works in a
**dedicated worktree** under `~/development/kaiord.worktrees/` with `main` as the
fetch anchor, never merges from the nightly (only opens a labeled PR), and logs to
`~/.kaiord/*-YYYYMMDD.log`.

**Invariant — "green" means the FULL CI run, not the required-checks subset.** The
branch-protection-required checks (`detect-changes, lint, typecheck, test, build,
round-trip, Check for Changeset, Link checker`) are a _subset_ of what the `CI`
workflow runs. Non-required jobs (`test-frontend`, `e2e-frontend`, `e2e-prod-base`,
`size-limit`, `jscpd`) still run on both the PR and the `main` push, and a
dependency/SDK **major** bump can turn one red while every required check passes (e.g.
`@ai-sdk/*` v4 renamed the model-id type unions, staling the SPA model catalog and
reddening `test-frontend` on `main`). So when driving a PR to green or verifying `main`
after a merge, require the **whole CI run to succeed** — gate on `gh pr checks` without
`--required`, and treat a red non-required job on `main` as a red `main`. If a bump
staled a generated artifact, regenerate it (e.g. `pnpm generate:model-catalog`) rather
than merging around the red. The `com.kaiord.watch-main-green` watchdog enforces this
for the tip of `main` regardless of who merged (dependabot / human / bot).

### Nightly minify (`nightly-minify.sh`)

Minimizes ONE package per night (queue `~/.kaiord/minify-queue.txt`, hexagonal
order `core → … → landing`), reducing `packages/<pkg>/src` to the least code that
still solves the problem: **dead code, duplication, needless indirection, and
redundant types only** — never rewriting for style, weakening tests, lowering
thresholds, widening `coverage.exclude`, or breaking the size/boundary
conventions. Local gate before the PR: `@kaiord/<pkg>` tests green + lint clean +
coverage (lines/statements/functions/branches) **≥ the pre-edit baseline**.
Outcomes update the queue line to `done` / `nochange` / `blocked`.

### Minify watcher (`watch-minify-pr.sh`)

Every 20 min: rebases conflicts, drives `auto-minify` PRs to green (fixing without
weakening tests/coverage, or reverting the offending reduction), and — only when
`MINIFY_AUTOMERGE=1` is set in `~/.kaiord/env` (OFF by default) — squash-merges on
green. Respects `hold` / `needs-human` / required-review gates. If a merge leaves
`main` red it opens a `needs-human` issue and never auto-edits production.

### Control

- Pause: `launchctl unload ~/Library/LaunchAgents/<label>.plist`; enable:
  `launchctl load -w ~/Library/LaunchAgents/<label>.plist`.
- Retry a package: set its line back to `pending` in `~/.kaiord/minify-queue.txt`.
- Opt into minify auto-merge: add `export MINIFY_AUTOMERGE=1` to `~/.kaiord/env`.

## Dependencies

### External

- **Node** ≥22.12.0, **pnpm** 9.15+ — workspace manager.
- **TypeScript** ^6 (strict mode, project references).
- **Vitest** — test runner across all packages.
- **ESLint** ^10 + `typescript-eslint`, `eslint-plugin-boundaries`,
  `@vitest/eslint-plugin`, `simple-import-sort` — lint stack.
- **Prettier** ^3 — formatter.
- **Changesets** — version bumps and changelog generation.
- **OpenSpec** (`@fission-ai/openspec`) — spec validation.
- **Husky** + lint-staged — pre-commit hooks.
- **Dependency-cruiser** — hexagonal architecture enforcement.
- **Knip** — dead-code detection.
- **size-limit**, **jscpd** — bundle size and duplication monitors.

<!-- MANUAL: Any manually added notes below this line are preserved on regeneration -->

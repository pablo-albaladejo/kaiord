# @kaiord/ai

## 9.7.0

### Minor Changes

- 6ed56a4: A Workout built from a Coaching Activity keeps the coach's cue for each stretch as that step's note. The AI parser's output carries each step's note and whether the coach or the AI wrote it (prompt 1.4.0). A Workout read from the coach's steps table keeps the table's steps and, when an AI is configured, a notes-only call adds the cue before each step's HR range; it can only add notes, and when it fails the Workout keeps its HR ranges and a notice says so. The editor labels a note the AI wrote on its own "AI" until it is edited. `@kaiord/core` exports `markAiNote`, `isAiNote`, `clearNoteOrigin` and `STEP_NOTE_MAX`; `@kaiord/ai/agents` exports the step-notes agent. The Garmin bridge admits a workout description up to 1024 characters, and the Garmin writer cuts a longer one to fit.
- 2ad87d4: The cost of a run of the assistant is the real one: priced per model, with retries and failed attempts included.

  - `@kaiord/ai`: every telemetry event lists the requests it sent to the Provider (`requests: AiRequest[]`). A generate run lists each attempt with its outcome (`ok`, `invalid`, `truncated`, `error`, `stopped`), and a chat turn lists each model step. Each request carries the usage the Provider reported, cache reads and writes included. A request cut before the Provider reported its usage (a Stop, the chat watchdog, a stream dropped after output began) carries `estimated: true` and a usage estimated at 3 characters a token from the request's text and the output streamed; a watchdog timeout is an `error`. A request the Provider answered with an error before any output carries none. `LLM_PROVIDER_TYPES`, `AI_REQUEST_OUTCOMES` and `runCostSchema` are exported. `run_finished.usage` and `GenerateAgentResult.usage` are now the sum over every attempt, not only the one that passed, and `run_failed` carries its billed attempts.
  - `@kaiord/ai/providers` exports `priceRun`, `findModelPrice`, `periodAt` and `MODEL_PRICES`. They price a run from a per-model table of input, output and cache prices, read on 2026-11-23 from each Provider's official pricing page. The table has dated price changes and long-context tiers. A model the page does not list has an unknown price (`usd: null`) rather than a guessed one. An entry renewed after 2026-11-23 must quote the page's line for its prices.
  - Kaiord App: the Usage tab shows cost by model, with the prices used, the date they were read and a link to the price list. A run whose model has no price is shown as unknown and counted beside the total, not added as zero. A cost that includes an estimated request says so. A request the Provider reported no usage for is said to be uncounted. The usage log stays on this device: it is no longer in the Drive sync snapshot nor in a backup file, names no Trace, and the Usage tab says it shows this device's usage. The assistant card shows its model's prices, and the batch estimate prices each workout as its own request, system prompt included, at the model's own prices. Failed runs are recorded. Usage recorded before this change is priced again per model. In English and Spanish.

- 0768184: What the athlete is told about their health data holds on every path.

  - `@kaiord/ai`: a chat turn's result names the tools it ran (`toolNames`), a stopped turn included, and `@kaiord/ai/providers` exports `LLM_PROVIDER_TYPES`.
  - Kaiord App: a workout the assistant creates after reading health data goes to the Provider that generates workouts only once the athlete allows that Provider; on "don't send" it is not created, and the athlete is told why. After "don't send", no reply that may quote health data is replayed, a stopped one or one stored by an older build included. Stop while the health question waits sends nothing; two requests for one Provider share one answer. A Trace lists the kinds of data each request carried, and apart the ones it may have carried but cannot count; a run waiting on the question already leaves a Trace. In English and Spanish. The privacy policy says the same.

### Patch Changes

- dbb3503: `@kaiord/ai/providers` exports `EVALUATED_MODELS` and `isEvaluatedModel(type, modelId)`: the models with a passing result in the committed eval results (today only `claude-sonnet-5`), so an app can label every other model "not evaluated".
- a37a103: The assistant can switch a source's import on or off again whatever Capabilities are on (`set_data_route`, with confirmation as before); choosing which Platform decides a kind of data is its own Tool, `set_authority`, offered only while the matrix Capability is on. Its description names, from the App's own rule, the kinds Kaiord decides by itself and the kinds that keep every source, instead of calling "union" the default. The chat system prompt names the new action Tool (`CHAT_PROMPT_VERSION` 1.2.0).
- b11935e: The landing and the READMEs say only what the code makes true, and every claim on them points to its proof in the claims register (`claims/landing.json`, `claims/readme.json`). Kaiord is described as two products, the Kaiord SDK and the Kaiord App, and KRD as the SDK's internal canonical model. "No backend" and "nothing leaves your device" give way to the real statement: no accounts and no user data stored on Kaiord's servers, and data leaves the device only to destinations the athlete set up. "Lossless" and "round-trip safe" are withdrawn until each format has a Round-trip test. The landing's code example now imports `fromBinary` and `toText` from `@kaiord/core`, where they live.
- Updated dependencies [6ed56a4]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
  - @kaiord/core@10.6.0

## 9.6.1

### Patch Changes

- e2c7f57: A throwing telemetry sink no longer fails a successful generate run or emits a false `run_failed`; the failure is reported as a logger warning. A throwing logger no longer stops the retry loop or replaces the final `AiAgentError`, and a sink or logger that returns a rejected promise is contained the same way (reported, never awaited). `buildUserPrompt` neutralizes a closing `</coach_description>` / `</coach_comment>` tag inside coach text, in any case, with whitespace inside the brackets, or split by a control character (text without one is unchanged). Internal cleanups: one source for the parser prompt version, no duplicate `truncate`, and the removed `debug` log line "Workout parse requested" from the deprecated `createTextToWorkout`.

## 9.6.0

### Minor Changes

- 89f2349: Report a `reasoning` phase while a thinking model reasons before it writes, so a streamed run no longer looks stalled. A retry now carries why the previous attempt failed (`retryReason`: `truncated`, `invalid` or `provider`), an output cut off at the token limit is caught as truncated instead of reaching validation and its retry gets double the output budget (up to 16384 tokens), since a thinking model spends its reasoning from the same budget; and each `generating` update carries the partial output. Streamed runs put their per-phase timings (`timings`) on the telemetry event, and the console sink prints them.

### Patch Changes

- d1f3f3a: Workout-parser validation now rejects `basis` anywhere but a power `range`: on a heart-rate or pace target, or on a single power value such as `{ "unit": "watts", "value": 85, "basis": "percent_ftp" }`. Before, core silently stripped it, so an 85% FTP step could have been stored as 85 W. The retry-with-feedback loop now asks the model to correct the step and names it.
- 33804fb: The workout parser prompt (1.3.0) now shows the explicit heart-rate and power `range` forms (`{ "unit": "range", "min": 130, "max": 150 }`, and `"basis": "percent_ftp"` for a % FTP range) and states that `bpm`, `percent_max`, `watts` and `percent_ftp` take a single value. A heart-rate `range` is always bpm, and a % max HR range is given as a single `percent_max` value (the midpoint). A coached "88-93% FTP" or "130-150 bpm" step was otherwise answered as `{ "unit": "percent_ftp", "min": 88, "max": 93 }`, which strict validation rejects, costing a retry or failing the conversion. The structured-output wire schema now carries `basis` too, so a % FTP range is no longer stripped to a bare range and read as watts.
- Updated dependencies [2fe08dc]
  - @kaiord/core@10.5.0

## 9.5.0

### Minor Changes

- fd698de: AI workout generation now gives every running step a pace target and every cycling step a power target, taken from the athlete's own zones. The workout parser prompt (1.2.0) gains sport target rules and a Spanish/English intensity vocabulary ("suave"/"trote"/RPE 2-3 → Z1, short "fuerte"/"cambio fuerte" → Z4-Z5, "a tope" → Z5, "progresivo" → a zone span, "R: 2'" → a Z1 recovery step, "30' con (…)" → whole repeated cycles). The model emits zone numbers; `createTextToWorkout` resolves them in code against `TextToWorkoutOptions.athlete.zones` into explicit m/s or watt ranges (pace only on running, power only on cycling), keeps a power zone the athlete has not configured as a zone (Garmin, FIT and ZWO carry power zones natively) and turns such a pace zone into `open` rather than guess or block the Garmin push, and gives open warmup/recovery/cooldown steps the zone 1 range when the athlete has one. The athlete blocks are length-capped and cannot close or open each other. `athlete.zonesText` and `athlete.instructions` are appended to the user message in their own delimiters.

  In the editor, every generation path — Train2Go batch conversion, converting a coached session from its card, create-from-text, the AI input and the chat — now sends the athlete's zones and their "Instructions for the AI"; the Train2Go paths previously sent neither, so coached sessions came back with "Open" and bare "Zone 1" targets.

- 8faf447: AI workout conversion reports real progress instead of a static spinner. `createTextToWorkout` (and `runGenerateAgent`) accept an `onProgress` listener: when one is given, the structured output streams and the run reports its phase (`requesting` → `generating` → `validating`), the attempt number of any schema-repair retry, and — for the workout parser — how many steps the partial output already holds. A model that cannot stream falls back to one-shot generation and still reports its phases. `createTextToWorkout` also accepts a `signal`, so cancelling aborts the provider request itself.

  In the calendar's coached-session dialog, "Convert with AI" now shows which model is working, the current phase (announced politely to screen readers once per phase), the steps written so far and the elapsed seconds, and Cancel aborts the request in flight rather than only hiding the wait.

- 620f332: AI settings lead with the athlete's assistant: a card with the main model by name, its account, key status and this month's use; AI accounts shared by every athlete with "Replace key", Rename and confirmed Remove, an add form on demand whose label is optional; per-task models folded until one is set; custom instructions saved on pause or blur with a "Saved" note. `@kaiord/ai` adds `modelDisplayName` and `listedModels` (product names, dated snapshots of a listed alias left out).
- c5e2107: The chat engine can be stopped and is bounded by inactivity. `sendTurn` and `resume` accept `{ signal }`; aborting it resolves the turn with status `aborted`, keeping the text streamed so far as a plain assistant message (no half-finished tool call, so nothing is left pending). An idle watchdog (`turnIdleTimeoutMs`, default `DEFAULT_TURN_IDLE_TIMEOUT_MS` = 60 s) restarts on every streamed chunk and finished step, so a long turn that keeps streaming is never cut, while one that goes silent resolves with status `timeout` instead of a generic error.

  Each turn now emits exactly one `chat_turn_finished` telemetry event (traceId, promptVersion, provider, modelId, steps, toolNames, status, input/output tokens, latency) to the configured `AiTelemetrySink`: ids and metrics only, never message text or tool input. `toolNames` lists only registered tools called with valid input. A turn that throws reports the metrics of the steps it finished. A stopped or timed-out turn reports its finished steps too. The tokens of the step cut mid-stream are not counted, because providers report usage only when a step finishes.

  This widens two public unions: `AiTelemetryEvent` gains `chat_turn_finished`, and `ChatTurnResult.status` gains `aborted` and `timeout` alongside `step_limit`. Exhaustive `switch`es over either need a new case.

### Patch Changes

- 3f3a229: AI settings show what actually runs. Each model row is one select of account and model together, shows the effective resolution, and a purpose without its own model says it follows the main model. The main model is the athlete's default binding (the provider "Default" badge and "Set Default" button are gone). A blank model id is rejected when saved, and `resolveModelForPurpose` heals bindings already stored blank by running the bound provider's model. Provider rows show only the key's last four characters, editing no longer puts the key back into the page, and removing a provider asks for confirmation and deletes the bindings that used it. A cleared or removed model binding no longer comes back from another device on the next sync, and the workout generator's model select shows the model generation runs and saves the choice as the athlete's workout-generation model.
- 5d21ffc: When the model calls several action tools in one step, the chat agent offers the first one for confirmation (previously the last one) and now answers the others with `{ error: "one_action_at_a_time" }`, so every tool call has a result. Before, resuming such a turn failed with `AI_MissingToolResultsError` (and Anthropic rejects a `tool_use` without a `tool_result`).

  A copy of the pending call (same tool, same input) is answered `{ error: "duplicate_of_pending" }` and a copy of another extra call `{ error: "duplicate_action" }` instead, so the model does not ask for them again. The deferred message says that the user's answer to the pending action does not cover it, and `pendingAction.deferredCount` reports how many actions were deferred.

- e645bf3: The chat system prompt now names all six confirmation-gated action tools (`sync_coaching`, `create_workout`, `log_health_metric`, `log_intake`, `push_to_garmin`, `set_data_route`), rendered from the new exported `CHAT_ACTION_TOOL_NAMES` tuple; `CHAT_PROMPT_VERSION` is bumped to 1.1.0. The inert chat-tool eval runner now uses `buildChatSystemPrompt()` instead of its own prompt.
- c4ba5c5: AI-generated workouts get a real name instead of "Untitled Workout". The
  workout parser's structured-output schema now carries `name` (it previously
  omitted it, so any name the model produced was stripped) and the prompt asks for
  a concise title in the language of the input; a blank name is dropped. In the
  editor, a coaching or batch-processed workout falls back to the coached session's
  own title when the AI gives none, and only then to the localized default.
- Updated dependencies [69dfb8c]
- Updated dependencies [aa47f14]
  - @kaiord/core@10.4.0

## 9.4.0

### Minor Changes

- 7478406: Add `verifyProviderKey(credential, fetch?)`. It checks an API key against the provider's list-models endpoint, spending no tokens, and returns `valid`, `invalid` (401, or Google `API_KEY_INVALID`) or `unverified` (network failure or any other status, including 403, which a restricted OpenAI key or a Google project with the API disabled returns for a working key). It also raises the `ai` floor to `^7.0.123`. Below that version, a stream that failed before any step completed left an unhandled `NoOutputGeneratedError` rejection in browsers.
- 97dfd05: A retired model now heals to its same-tier successor instead of the provider default (`claude-3-haiku-20240307` → `claude-haiku-4-5`, `claude-opus-4-1` → `claude-opus-5`): `RETIRED_MODELS` maps each retired id to its successor, and the new `DEPRECATED_MODELS` lists models still served but announced for retirement, with successor and date. New helpers `modelForProvider`, `retiredSuccessor` and `deprecationOf` are exported from `@kaiord/ai/providers`. The Anthropic default is now `claude-sonnet-5`, and `getDefaultModel` returns the curated default with no silent fallback. `isModelNotFoundError` now requires an error body that names a model, so a 404 with an unrelated body is no longer treated as a missing model.
- 97dfd05: New `readProviderError` in `@kaiord/ai/providers` reads a provider failure's structured fields (status code, body `type`/`code`/`status`/`message`) through `lastError`/`cause` wrappers, and `namesMissingModel` classifies them. `isModelNotFoundError` is built on both: a typed body is authoritative, so a 400 whose message merely echoes "not_found_error ... model" is no longer read as a missing model; the message text is consulted only for body-less errors.

### Patch Changes

- fb2d94c: A chat action-tool call whose input fails the tool's schema is no longer offered for confirmation. The SDK already answers such a call with a tool error and continues the loop, so `runTurn` drops it and the turn pauses on the last valid action call instead.
- fb2d94c: The `set_data_route` chat-tool eval fixture now carries the production tool's field descriptions, including which fields each action requires, and its priority-needs-`sourceOrder` rule, so evals grade the model against the schema it actually sees.
- fb2d94c: The `set_data_route` chat-tool eval fixture now serialises to a top-level `type: "object"` input schema, which Anthropic and OpenAI require, mirroring the SPA tool.
- fb2d94c: `runTurn` now rethrows the provider's own error (an `APICallError` with its `statusCode`) whenever a chat turn's stream fails: in place of the SDK's generic `NoOutputGeneratedError` when no step completed, and instead of silently returning the earlier step's partial result when a later step fails. It also no longer lets the SDK log the failed request to the console. Tool failures are unaffected; they stay tool results inside the loop.
- 97dfd05: The model catalog no longer offers models the provider has retired or deprecated (`claude-3-haiku-20240307`, `claude-opus-4-1`, `claude-opus-4-0`, `claude-sonnet-4-0` and their dated ids), and the default model per provider is a curated current model (`claude-sonnet-5`, `gpt-5-mini`, `gemini-2.5-flash`) instead of the catalog's oldest entry. A saved choice pointing at a retired model resolves to its same-tier successor, `isModelNotFoundError` detects a provider rejecting the model, and the SPA shows "This model is no longer available — pick another in Settings → AI" instead of a generic failure.
- Updated dependencies [791740f]
- Updated dependencies [8119609]
  - @kaiord/core@10.3.0

## 9.3.2

### Patch Changes

- 71a5945: Internal code reduction, no behavior change.
- e99dac0: Distinguish "measured and failed" from "never measured" in the eval suite.
  `unmeasured` is now a member of the dimension-outcome union carrying a reason
  and no score, so a criterion nobody measured cannot enter a rate. Reports tally
  each dimension as `{measured, passed, unmeasured, reasons}`, and a dimension
  with no measurements has no rate at all rather than 0% or 100%.
- 55b5701: Stop untrusted text from breaking out of its fence. `fenceUntrusted` now
  neutralizes the fence delimiters inside the payload before wrapping it, so
  external text carrying the closing delimiter can no longer end the fence early
  and land its remainder in trusted prompt space. The replacement carries no
  `<`, so a delimiter cannot re-form from the neighbours of a neutralized one.
- cf20f4a: Move the workspace to vitest 5. Dev-dependency only; no runtime behaviour changes.

## 9.3.1

### Patch Changes

- 4e1e2f7: Bump runtime dependencies in the minor-and-patch group: @noble/hashes 2.3.0 (core), @garmin/fitsdk 21.213.0 (fit), @ai-sdk/anthropic 4.0.39 / @ai-sdk/google 4.0.44 / @ai-sdk/openai 4.0.41 / ai 7.0.66 (ai). Regenerated the Gemini model catalog, which now includes gemini-3.7-flash.
- Updated dependencies [4e1e2f7]
  - @kaiord/core@10.1.2

## 9.3.0

### Minor Changes

- c29b9cf: feat(ai): centralize provider and prompt plumbing behind subpath exports

  Adds two additive subpath exports to `@kaiord/ai`:

  - `@kaiord/ai/providers` — provider model factory (`createLanguageModel`, with
    an opt-in `{ browser }` flag for the Anthropic direct-browser-access header),
    the SDK-sourced model catalog and its generation/freshness machinery,
    `resolveModelForPurpose`, and the provider/credential/binding types.
    `@ai-sdk/anthropic|openai|google` are now optional peer dependencies.
  - `@kaiord/ai/prompts` — a versioned prompt registry (`definePrompt`/
    `resolvePrompt`), the workout-parser and chat system prompts, the generation
    user-prompt builder with its Spanish coaching dictionary, and the
    untrusted-data fence utility.

  Existing root exports (`createTextToWorkout`, `createChatAgent`, `ChatTool`, …)
  are unchanged. No breaking change.

- d777295: feat(ai): tag input-validation errors with a stable reason and details

  `AiParsingError` gains optional `reason` (`input_empty` | `input_too_long`)
  and `details` (e.g. `{ maxLength, actualLength }`) fields, set by
  `validateInput`, so consumers can localize or branch on the specific failure
  by code instead of matching the English message. Additive and
  backward-compatible: both fields are optional and the constructor's new
  `options` argument defaults to none.

- b40f4a0: Add the agent runtime (Wave 2 kickoff). New `@kaiord/ai/agents` subpath ships a
  declarative `AgentDefinition` and a generate-mode runtime with multimodal
  document input, a validate-and-retry-with-feedback loop, token-usage reporting,
  and cancellation. New `@kaiord/ai/observability` subpath ships a minimal,
  redaction-safe telemetry port (`run_finished`/`run_failed`) with console and
  ring-buffer sinks. A new shipped `lab-extractor` agent extracts structured lab
  values from a report document, and a deterministic keyless eval lane on
  `MockLanguageModelV4` exercises the real runtime in CI. `createTextToWorkout`
  becomes a behavior-preserving deprecated wrapper over the runtime. All additive;
  no breaking changes.
- 7c15906: feat(ai): forward an optional telemetry sink through the text-to-workout wrapper

  `TextToWorkoutConfig` gains an optional `telemetry?: AiTelemetrySink` field. When
  supplied, `createTextToWorkout` forwards it to the generate-mode runtime it
  already delegates to, so a workout-generation run emits `run_finished`/
  `run_failed` through the same observability port as the agent runtime. Additive
  and behavior-preserving: the field is optional, the deprecated wrapper keeps its
  signature and `AiParsingError` semantics, and omitting it is unchanged. No
  breaking change.

### Patch Changes

- 8e6b497: chore(deps): bump ai from 6.0.177 to 7.0.14
- e4dad42: chore(deps): bump @ai-sdk/anthropic from 3.0.85 to 4.0.7
- 6025135: chore(deps): bump the minor-and-patch group across 1 directory with 47 updates
- 32c4c1c: chore(deps-dev): bump @types/node from 25.7.0 to 26.1.0
- 95da9fa: Internal code-reduction sweep: remove dead files, unused re-exports and types,
  consolidate genuine duplication, and drop redundant constructs across packages.

  No public API or runtime behavior change — every removed symbol was unused
  (grep-confirmed across the monorepo) and none belonged to a package's published
  `src/index.ts` surface. The `@kaiord/zwo` `zod` dependency is dropped (its only
  users were the deleted schemas). All test suites stay green and coverage is at
  or above baseline in every package.

- Updated dependencies [6025135]
- Updated dependencies [e167efe]
- Updated dependencies [32c4c1c]
- Updated dependencies [95da9fa]
- Updated dependencies [372db2c]
- Updated dependencies [dfa21e6]
- Updated dependencies [9f08136]
- Updated dependencies [d777295]
- Updated dependencies [0841993]
- Updated dependencies [63c4cb6]
- Updated dependencies [a2a5b12]
- Updated dependencies [78c1866]
  - @kaiord/core@10.0.0

## 9.2.0

### Minor Changes

- 2af582f: Add an in-SPA AI chat assistant.

  `@kaiord/ai` gains `createChatAgent`: a provider-agnostic, multi-step
  tool-calling chat engine on the Vercel AI SDK (read tools auto-execute;
  action tools pause for explicit user confirmation and resume).

  The workout SPA editor gains a `/chat` page that answers questions over the
  user's own history (workouts, coaching, the six health metrics) and performs
  confirmation-gated actions (sync coaching, create a workout, log a health
  metric), reusing the existing AI provider credentials. Transcripts persist
  per profile (Dexie v20 `chatMessages`) and ride the existing cross-device
  cloud-sync snapshot; per-turn token usage is recorded in the monthly usage
  row. No new backend and no new runtime dependencies.

### Patch Changes

- 73a2ce4: feat(cli): semantic failure exit codes. A single typed `mapErrorToExitCode` replaces the previous divergent mappers and message-substring matching; new `ENVIRONMENT_ERROR` (missing bundled schema/dependency → reinstall hint) and `SERVICE_ERROR` (Garmin Connect API/network) codes mean environmental and external-service failures no longer collapse into `UNKNOWN_ERROR`. A single `FORMAT_REGISTRY` now sources the format vocabulary.

  fix(garmin): `WorkoutSummary.sport` now carries KRD sport vocabulary (via the sport mapper) instead of the raw Garmin `sportTypeKey`.

  Internal semantic hardening with no other behavior changes: lossy adapter conversions (zwo watts→%FTP, garmin truncation / unknown-enum / REPS, tcx-zwo intensity narrowing) now emit named `Lossy conversion:` warnings with named assumed/fallback constants; duplicated domain rules are single-sourced (fit bpm offset and zone bounds, fit FIT-timestamp helper, core health version gate, garmin-connect retry policy); core round-trip methods gained honest port-level names (`validateBinaryRoundTrip`/`validateKrdRoundTrip`) with deprecated FIT-named aliases; MCP tool errors carry a machine-readable `structuredContent.error` classification and `kaiord_get_recovery_status` reports `skipped`.

- Updated dependencies [73a2ce4]
- Updated dependencies [bad73d3]
- Updated dependencies [cfb1b06]
  - @kaiord/core@9.2.0

## 9.0.0

### Patch Changes

- Updated dependencies [a015501]
- Updated dependencies [82a7467]
- Updated dependencies [275c221]
- Updated dependencies [d597cb4]
  - @kaiord/core@9.0.0

## 8.0.0

### Patch Changes

- Updated dependencies [581239f]
  - @kaiord/core@8.0.0

## 7.3.2

### Patch Changes

- 5f3a93a: Disable the AI SDK's internal retry layer (`maxRetries: 0` on every `generateText` call). `executeWithRetry` already owns the retry loop and the non-retryable APICallError gate, so the SDK's `retry-with-exponential-backoff` was a redundant second layer — a retryable 5xx could fan out to up to (SDK-maxRetries+1) × (executeWithRetry-maxRetries+1) = 9 HTTP calls per user click. Collapsing to one layer makes the per-click HTTP cost predictable (≤ `maxRetries + 1` attempts) and unblocks the e2e flow b mock from needing the multi-call workaround.
- 51f98ba: Propagate non-retryable `APICallError` immediately from `executeWithRetry` instead of catching it as a prompt-correction retry. Auth errors (e.g. 401/403 from Anthropic) and other provider-classified non-retryable failures now surface in one call rather than three, saving tokens and latency for users with revoked or misconfigured API keys. Provider-classified retryable failures (overloaded errors, network blips) continue to retry as before, and schema validation failures still trigger the prompt-correction loop.

## 7.1.1

### Patch Changes

- 4fc4308: Internal build + CI hardening release. No public API changes, no runtime behavior changes.
  - **TypeScript 6.0.3**: toolchain migrated from TS 5.9.3 across all packages. Consumers can now opt into TS 6 without hitting `baseUrl` deprecation warnings in shipped type declarations.
  - **Dedupe vite to 8.x**: removed the dual-vite-major state in the lockfile (vite 7.3 was coming in via vitepress alpha). `pnpm.overrides` forces a single major.
  - **Dependabot sweep**: @garmin/fitsdk 21.200→21.201, vitest 4.1.4→4.1.5, tailwindcss 4.2.2→4.2.4, lucide-react 1.8→1.11, vue 3.5.32→3.5.33, ora 9.3→9.4, @codecov/vite-plugin 1.9→2.0, @fission-ai/openspec 1.3.0→1.3.1, plus 3 GitHub Actions version bumps.
  - **CI hardening**: Link-checker is now a required status check + lychee pinned to v0.24; `enforce_admins` enabled on main branch protection; CHANGELOG.md excluded from cspell; `pnpm-lock.yaml` excluded from prettier (eliminates a recurring push-time reformat loop).
  - **Build watchdog**: `scripts/check-tsup-ignoredeprecations.mjs` auto-fails lint the day tsup fixes [egoist/tsup#1388](https://github.com/egoist/tsup/issues/1388), so the repo self-heals to drop the last remaining `ignoreDeprecations` silencer without manual tracking.

  No API additions, removals, or behavioral changes. Published packages consume the same surface as 7.0.0.

- Updated dependencies [4fc4308]
  - @kaiord/core@7.1.1

## 7.0.0

### Major Changes

- 99271a8: Drop Node.js 20 support. Minimum required runtime is now Node.js 22.12.0.

  Node.js 20 reaches end-of-life on 30 April 2026. Upstream dependencies (cspell v10, jsdom 29.0.2, @eslint/js v10) have already dropped support. Bump your Node.js toolchain to 22.x (Maintenance LTS) or 24.x (Active LTS).

### Patch Changes

- Updated dependencies [99271a8]
  - @kaiord/core@7.0.0

## 4.9.0

### Minor Changes

- 23c788c: feat: natural language to Garmin Connect web integration
  - Add AI workout generation UI with multi-provider support (Anthropic, OpenAI, Google)
  - Add Garmin Connect push flow via self-hostable Lambda proxy
  - Add Settings panel with AI provider, Garmin credentials, and privacy tabs
  - Add LLM eval suite with 22 curated benchmarks
  - Add Playwright E2E tests for AI generation, Garmin push, and settings flows
  - Add @kaiord/infra package for self-hostable AWS CDK stack

### Patch Changes

- Updated dependencies [23c788c]
  - @kaiord/core@4.9.0

## 4.8.0

### Minor Changes

- 8efe9ac: Add @kaiord/ai package for LLM-powered workout parsing via Vercel AI SDK v6

# SEO/GEO Dashboard — kaiord.com

_Generated 2026-12-07 21:06 UTC by `scripts/geo/seo-dashboard.mjs`. Do not edit by hand._

## KPIs

| Metric | Current | Target | Source |
| --- | --- | --- | --- |
| Pages indexed on Google | 31/53 (-1) | all pages | gsc.jsonl |
| Google impressions (7d) | 169 (+33) | growing | gsc.jsonl |
| Google clicks (7d) | 9 (+1) | growing | gsc.jsonl |
| Google avg position | 13.5 (-3.4) | top 10 on 3+ non-brand queries | gsc.jsonl |
| Bing pages in index | — | all pages | bing.jsonl |
| Bing impressions (7d) | 20 (+9) | growing | bing.jsonl |
| Tracked queries where site appears (DDG/Bing proxy) | 0/12 (=) | 12/12 | serp.jsonl |
| AI answer-engine mention rate (core 5 prompts) | perplexity 0.4 | growing | ai-visibility.jsonl |

## KPI denominators

_Since 2026-09-28:_ the AI mention-rate KPI is the **core** rate, over the 5 prompts every week has been measured on since 2026-07-22 (`core: true` in `queries.json`), so it stays comparable. The weekly table's **Rate** covers the whole panel. Brand prompts (`brand: true`, "What is Kaiord?") are left out of every rate: the question names kaiord.

_Mentioned_ means the answer text **or one of its cited URLs** names kaiord (the same test as for competitors), so an answer that only cites a `@kaiord/*` package page counts. _Cited_ is narrower: a `kaiord.com` URL among the citations.

## Tracked query positions (DDG — Bing-index proxy)

| Query | Position | Prev | History (last 5) |
| --- | --- | --- | --- |
| kaiord | ABSENT | ABSENT | · · · · · |
| fit file converter | ABSENT | ABSENT | · · · · · |
| convert fit to tcx | ABSENT | ABSENT | · · · · · |
| fit to zwo converter | ABSENT | ABSENT | · · · · · |
| workout file converter open source | ABSENT | ABSENT | · · · · · |
| garmin workout file format | ABSENT | ABSENT | · · · · · |
| zwo workout editor | ABSENT | ABSENT | · · · · · |
| typescript fit file parser | ABSENT | ABSENT | · · · · · |
| mcp server fitness workouts | ABSENT | ABSENT | · · · · · |
| garmin connect workout sync chrome extension | ABSENT | ABSENT | · · · · · |
| whoop garmin sync | ABSENT | ABSENT | · · · · · |
| training calendar local first | ABSENT | ABSENT | · · · · · |

## Top Google queries (latest GSC window)

| Query | Clicks | Impressions | Position |
| --- | --- | --- | --- |
| zepp | 1 | 1 | 2 |
| editor workout | 0 | 1 | 31 |
| json to fit converter | 0 | 1 | 18 |
| keyord1 | 0 | 6 | 39.7 |
| modo atleta | 0 | 1 | 2 |
| workout car editor | 0 | 1 | 19 |
| workout editor | 0 | 2 | 17.5 |
| workout flight editor | 0 | 1 | 1 |
| zwo file format | 0 | 2 | 7.5 |
| ガーミン fit 変換 | 0 | 2 | 18.5 |

## AI answer-engine visibility (GEO end-goal)

| Provider | Date | Mentions | Rate | Core rate | Cited | Top competitors |
| --- | --- | --- | --- | --- | --- | --- |
| perplexity | 2026-12-07 | 8/23 | 0.35 | 0.4 | 7 | fit-file-parser (3), GoldenCheetah (2), python-fitparse (2), Garmin FIT SDK (1), sports-lib (1) |

## Monthly AI visibility

| Month | Provider | Runs | Mentions | Rate | Cited | EN | ES |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12 | perplexity | 1 | 8/23 | 0.35 | 7 | 6/14 | 2/9 |
| 2026-11 | perplexity | 4 | 36/92 | 0.39 | 26 | 26/56 | 10/36 |
| 2026-10 | perplexity | 4 | 29/92 | 0.32 | 19 | 22/56 | 7/36 |
| 2026-09 | perplexity | 4 | 4/38 | 0.11 | 0 | 4/29 | 0/9 |
| 2026-08 | perplexity | 4 | 2/20 | 0.1 | 0 | 2/20 | — |
| 2026-07 | perplexity | 3 | 0/15 | 0 | 0 | 0/15 | — |

## Directory / entity presence (GEO substrate)

_Last manual check: 2026-08-10. Update `reports/seo/directory-status.json` when a listing goes live._

- [x] MCP registry listing (registry.modelcontextprotocol.io) — https://registry.modelcontextprotocol.io/v0/servers?search=kaiord
- [ ] mcp.so listing
- [ ] Smithery.ai listing
- [ ] awesome-mcp-servers list entry
- [x] npm @kaiord/* packages discoverable — https://www.npmjs.com/org/kaiord
- [x] GitHub repo topics set (fit, tcx, zwo, garmin, mcp, workout) — https://github.com/pablo-albaladejo/kaiord
- [x] Chrome Web Store: Garmin bridge extension — https://chromewebstore.google.com/detail/kaiord-garmin-bridge/innelncjhkdokailkinkchppgekennoe
- [ ] Glama.ai claim — https://glama.ai/mcp/servers/pablo-albaladejo/kaiord
- [ ] Product Hunt launch
- [ ] Show HN
- [ ] Reddit r/selfhosted
- [ ] Reddit r/Garmin
- [ ] AlternativeTo listing


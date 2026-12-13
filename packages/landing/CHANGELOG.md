# @kaiord/landing

## 4.3.4

### Patch Changes

- eba562c: Serve the Kaiord App, the landing and the docs with a content security policy. Scripts run only from the site itself, by the hash of each inline script, and from the origins the code already uses (Umami, the Google sign-in client for Drive sync); a script injected into a page does not run. The App connects only to the athlete's Provider APIs, Drive, intervals.icu and Umami; the landing and the docs only to Umami.
- b11935e: The landing and the READMEs say only what the code makes true, and every claim on them points to its proof in the claims register (`claims/landing.json`, `claims/readme.json`). Kaiord is described as two products, the Kaiord SDK and the Kaiord App, and KRD as the SDK's internal canonical model. "No backend" and "nothing leaves your device" give way to the real statement: no accounts and no user data stored on Kaiord's servers, and data leaves the device only to destinations the athlete set up. "Lossless" and "round-trip safe" are withdrawn until each format has a Round-trip test. The landing's code example now imports `fromBinary` and `toText` from `@kaiord/core`, where they live.
- d4921bb: Link the public register of unofficial access per Platform (`/docs/legal/platform-access`) from the Connections page of the Kaiord App, in English and Spanish, and from the landing footer.
- 1ff45ff: The MCP server's instructions describe the Kaiord SDK instead of a "fitness data framework". `@kaiord/garmin-connect` says it is an unofficial Garmin Connect client, not a Garmin API. The landing's data statement names every destination of the athlete's data, intervals.icu included, and says separately what Umami analytics records. The App's page description no longer says data never leaves the browser or that it syncs with Garmin and WHOOP: it sends workouts to Garmin Connect and reads WHOOP recovery and sleep. The docs home, getting started and converters pages drop "framework", "lossless" and "round-trip safe".
- Updated dependencies [6ed56a4]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
  - @kaiord/core@10.6.0

## 4.3.3

### Patch Changes

- Updated dependencies [b482dfe]
  - @kaiord/core@10.5.2

## 4.3.2

### Patch Changes

- Updated dependencies [2fe08dc]
  - @kaiord/core@10.5.0

## 4.3.1

### Patch Changes

- Updated dependencies [69dfb8c]
- Updated dependencies [aa47f14]
  - @kaiord/core@10.4.0

## 4.3.0

### Minor Changes

- 723b346: Track Chrome Web Store install clicks as `extension-install-clicked` with only the listing slug, and publish an IndexNow key at the site root so each deploy submits the URLs it changed.

### Patch Changes

- 5a5a95d: Add a converter deep link (`/app/#/convert?from=<format>&to=<format>`) that converts one file without touching the open workout or storage; link it from every converter page with a scope note on workouts vs. activities; publish three athlete guides in English and Spanish with hreflang; and link the guides from the landing page and `llms.txt`.
- 30817bf: Docs: API symbol pages are `noindex,follow` and leave the sitemap (374 → 37 URLs), the root README and CHANGELOG are no longer built as pages, and pages show a git "Last updated" date with `dateModified`. Landing: `sitemap-landing.xml` is generated at build with git `<lastmod>`, and the EN/ES descriptions fit in 160 characters.
- 1f473a1: Privacy policy now discloses the cookie-less, anonymous Umami analytics used on the website, docs and web editor, replacing the false "no analytics" statement. kaiord.com/privacy/ now forwards to the single docs policy instead of carrying a stale copy.
- Updated dependencies [791740f]
- Updated dependencies [8119609]
  - @kaiord/core@10.3.0

## 4.2.2

### Patch Changes

- Updated dependencies [4e1e2f7]
  - @kaiord/core@10.1.2

## 4.2.1

### Patch Changes

- 8defa1c: Add a "Convert" section to the docs site with a hub and six long-tail
  "how to convert X to Y" pages (FIT↔ZWO, FIT↔TCX, ZWO↔Garmin). Each page
  covers the Editor, CLI, and SDK paths plus a grounded "what survives the
  conversion" table and per-pair gotchas. Link the hub from the sidebar, top
  nav, and the landing `llms.txt`.
- 6116b3a: Extend the JSON-LD @graph with an Organization node (Kaiord, founded by Pablo
  Albaladejo) and a SoftwareApplication node for the "Kaiord Garmin Bridge" Chrome
  extension, and cross-link every node through @id anchors (publisher/author/
  founder). This consolidates the site's entities for search engines and LLMs —
  tying the npm org, GitHub repo, and Chrome Web Store listing to a single
  Organization, and surfacing the extension as a discoverable, free application.
- d3bbc0c: Mention the official MCP registry listing on the landing (developers card
  and FAQ, EN + ES) now that `io.github.pablo-albaladejo/kaiord` is published
  to registry.modelcontextprotocol.io.
- 7cbb5f3: Complete the social-card metadata (og:image width/height/alt,
  twitter:image:alt) and make the Chrome extension discoverable: the Web Store
  listing was linked nowhere on the site, so search engines and LLMs could not
  associate it with Kaiord. Footer gains the store link and llms.txt lists it.
- 1607faf: Add privacy policy page at /privacy/ covering the website, the workout
  editor, and the browser extensions (Garmin Bridge, Train2Go Bridge).
  Required by the Chrome Web Store "Privacy practices" tab.
- Updated dependencies [23974fe]
- Updated dependencies [e33f860]
- Updated dependencies [07a4939]
- Updated dependencies [ec4b349]
  - @kaiord/core@10.1.0

## 4.2.0

### Minor Changes

- f334931: Reposition the landing around the training platform: new calendar cockpit, conversational assistant, health hub, and data hub sections; updated hero, nav, phone mock (week strip, WHOOP badge, chat input), SEO metadata and JSON-LD, zero-infrastructure copy, and open-source metrics.

### Patch Changes

- 36efe53: Optimize the site for AI agents and answer engines (GEO). Add a curated root
  `llms.txt` pointing at the product pages and the docs markdown corpus, stop
  blocking `/editor/` in `robots.txt`, and replace the root sitemap with a
  sitemap index covering the landing (with hreflang alternates), the editor,
  and the VitePress docs sitemap (which now stays at `/docs/sitemap.xml`).
  Enrich the editor shell for non-JS crawlers: descriptive title and meta
  description, `WebApplication` JSON-LD with a feature list, and `noscript`
  content linking back to the landing and docs. Add a `WebSite` node to the
  landing JSON-LD graph, plus a visible FAQ section (six questions, EN + ES)
  with a matching `FAQPage` JSON-LD node.
- 2ddc8cb: Regenerate og-image.png to match the platform repositioning: tagline updated from "One framework. Every fitness format." to "Your training cockpit. Every fitness format."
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

## 4.1.2

### Patch Changes

- Updated dependencies [73a2ce4]
- Updated dependencies [bad73d3]
- Updated dependencies [cfb1b06]
  - @kaiord/core@9.2.0

## 4.1.1

### Patch Changes

- Updated dependencies [45a788a]
- Updated dependencies [2678d66]
  - @kaiord/core@9.1.0

## 4.1.0

### Minor Changes

- d77a600: Redesign the kaiord.com landing around an explicit audience fork, resolving the consumer-vs-developer identity crisis.
  - **Hero** is now a neutral headline plus two equal path cards — _For athletes → Use the editor_ (editor mockup, "Open the Editor") and _For developers → Build with the SDK_ (`convert.ts` snippet + `npm i @kaiord/core`, "Read the Docs"). They sit side-by-side ≥860px and stack on mobile.
  - **Showcase** band ("Plan, generate, sync.") pairs a lightweight CSS editor mockup with the three athlete features.
  - **Format hub** redrawn as a radial diagram — KRD hub centered, `.FIT/.TCX/.ZWO/.GCN` around it with bidirectional connectors — replacing the mirrored two-column layout.
  - **"100% AI-coded"** demoted from a hero badge + full card to a single honest line beside open-source.
  - **Open-source metrics** changed to ones that sell: 5 adapters / 100% round-trip / MIT / 0 backend services.
  - Same framework-free stack (hand-authored `index.html` + Tailwind v4 + shared `brand-tokens.css`). The install-command island moves to `src/install-widget.ts` (extracted from `main.ts`, now unit-tested) and gains a copy→checkmark affordance. All prior accessibility is preserved: skip link, ARIA diagram, 44px touch targets, focus rings, reduced-motion.

### Patch Changes

- Updated dependencies [a015501]
- Updated dependencies [82a7467]
- Updated dependencies [275c221]
- Updated dependencies [d597cb4]
  - @kaiord/core@9.0.0

## 4.0.3

### Patch Changes

- Updated dependencies [581239f]
  - @kaiord/core@8.0.0

## 4.0.2

### Patch Changes

- Updated dependencies [79be4f3]
- Updated dependencies [d66e509]
  - @kaiord/core@7.2.0

## 4.0.1

### Patch Changes

- Updated dependencies [1eb5fd0]
  - @kaiord/core@7.1.2

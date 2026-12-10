import js from "@eslint/js";
import boundaries from "eslint-plugin-boundaries";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";
import vitest from "@vitest/eslint-plugin";

import path from "node:path";

import { boundariesAllowlistPaths } from "./scripts/boundaries-allowlist.mjs";
import {
  JSX_LITERAL_ALLOW,
  JSX_LITERAL_FILES,
  JSX_LITERAL_IGNORES,
  LITERAL_COPY_FILES,
  LITERAL_COPY_IGNORES,
  SCOPED_ALLOW,
} from "./scripts/eslint-rules/jsx-literal-scope.mjs";
import noJsxLiteralText from "./scripts/eslint-rules/no-jsx-literal-text.mjs";
import noLiteralCopy from "./scripts/eslint-rules/no-literal-copy.mjs";
import noNarrativeComments from "./scripts/eslint-rules/no-narrative-comments.mjs";

/**
 * `boundaries` resolves both its element patterns and its tsconfig path against
 * the process CWD, not against this config file. `pnpm --filter <pkg> lint` runs
 * eslint from the package directory, so CWD-relative values silently match
 * nothing there and every policy becomes a no-op. Anchoring on the config
 * directory keeps the guard identical from the repo root and from a package.
 */
const REPO_ROOT = import.meta.dirname;
const fromRepoRoot = (...segments) => path.join(REPO_ROOT, ...segments);

const adapterPackages = [
  "fit",
  "tcx",
  "zwo",
  "gpx",
  "garmin",
  "garmin-connect",
];

// garmin-connect legitimately depends on garmin (GCN format)
const adapterAllowedDeps = {
  "garmin-connect": ["garmin"],
};

function adapterBoundaryRules() {
  return adapterPackages.map((pkg) => ({
    files: [`packages/${pkg}/src/**/*.ts`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: adapterPackages
            .filter((other) => other !== pkg)
            .filter((other) => !(adapterAllowedDeps[pkg] ?? []).includes(other))
            .map((other) => ({
              name: `@kaiord/${other}`,
              message:
                "Adapter packages must not depend on other adapters. Depend on @kaiord/core only.",
            })),
        },
      ],
    },
  }));
}

/** Shared import sort + type import rules */
const importRules = {
  "simple-import-sort/imports": "error",
  "simple-import-sort/exports": "error",
  "@typescript-eslint/consistent-type-imports": [
    "error",
    {
      prefer: "type-imports",
      fixStyle: "separate-type-imports",
    },
  ],
};

const MATCH_SUGGESTION_MESSAGE =
  "MatchSuggestion is owned by application/match-suggestion.ts. Import it from there instead of redeclaring.";

/** MatchSuggestion type lives in src/application/match-suggestion.ts.
    Redeclaring elsewhere bypasses the single-source-of-truth contract
    between the auto-match heuristic (producer) and the banner UI
    (consumer). */
const matchSuggestionRestrictions = [
  {
    selector: "TSTypeAliasDeclaration[id.name='MatchSuggestion']",
    message: MATCH_SUGGESTION_MESSAGE,
  },
  {
    selector: "TSInterfaceDeclaration[id.name='MatchSuggestion']",
    message: MATCH_SUGGESTION_MESSAGE,
  },
];

const MENU_ITEM_MESSAGE =
  "Use MenuItem / MenuRadioItem from components/atoms/MenuItem: they ignore a release that did not start on the item.";
const RADIX_DROPDOWN =
  "ImportDeclaration[source.value='@radix-ui/react-dropdown-menu']";
const RADIX_ITEM = "/^(DropdownMenu)?(Item|RadioItem|CheckboxItem)$/";

/** A raw Radix dropdown item selects on a release that began elsewhere, so
    the press that opened its menu can choose it unasked. Every way of
    reaching one is closed except through components/atoms/MenuItem. */
const menuItemRestrictions = [
  {
    selector: `JSXMemberExpression[object.name='DropdownMenu'][property.name=${RADIX_ITEM}]`,
    message: MENU_ITEM_MESSAGE,
  },
  {
    selector: `MemberExpression[object.name='DropdownMenu'][property.name=${RADIX_ITEM}]`,
    message: MENU_ITEM_MESSAGE,
  },
  {
    selector: `${RADIX_DROPDOWN} > ImportSpecifier[imported.name=${RADIX_ITEM}]`,
    message: MENU_ITEM_MESSAGE,
  },
  {
    selector: `ExportNamedDeclaration[source.value='@radix-ui/react-dropdown-menu'] > ExportSpecifier[local.name=${RADIX_ITEM}]`,
    message: MENU_ITEM_MESSAGE,
  },
  {
    selector:
      "ExportAllDeclaration[source.value='@radix-ui/react-dropdown-menu']",
    message: MENU_ITEM_MESSAGE,
  },
  {
    selector: `${RADIX_DROPDOWN} > ImportNamespaceSpecifier[local.name!='DropdownMenu']`,
    message:
      "Import @radix-ui/react-dropdown-menu as `* as DropdownMenu`, the name the MenuItem guard checks.",
  },
];

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: [
      "**/dist/**",
      "**/.e2e-prod-dist/**",
      "**/coverage/**",
      "**/node_modules/**",
      "**/*.config.js",
      "**/*.config.ts",
      "**/scripts/**",
      // verify:prod drives the deployed SPA; it is linted by its own block below.
      "!packages/workout-spa-editor/scripts/",
      "!packages/workout-spa-editor/scripts/verify-prod/",
      "!packages/workout-spa-editor/scripts/verify-prod/**",
      // Test files are NOT globally ignored anymore — they fall
      // through to the test-files override block at lines ~145+
      // which applies relaxed test-specific rules + the vitest
      // plugin's `valid-title` rule (test-conventions-should-aaa
      // change PR-1 §1.2). Storybook stories remain ignored.
      "**/*.stories.ts",
      "**/*.stories.tsx",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/.playwright/**",
      "**/.storybook/**",
      // Same kind of file as `.storybook/`: the sync's own Storybook config,
      // outside every tsconfig project, so the type-aware parser cannot see it.
      "**/.storybook-ds/**",
      "**/storybook-static/**",
      "**/test-setup.ts",
      "**/test-utils/**",
      // Generated SDK-sourced model catalog — regenerated by
      // `pnpm generate:model-catalog`; not hand-edited, so not linted.
      "**/generated/**",
    ],
  },
  {
    // Core package: strict 40 lines per function
    files: ["packages/core/**/*.ts", "packages/core/**/*.tsx"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "max-lines": [
        "error",
        { max: 100, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 40, skipBlankLines: true, skipComments: true },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      ...importRules,
    },
  },
  {
    // Backend adapter packages: same rules as core
    files: [
      "packages/fit/**/*.ts",
      "packages/tcx/**/*.ts",
      "packages/zwo/**/*.ts",
      "packages/gpx/**/*.ts",
      "packages/garmin/**/*.ts",
      "packages/garmin-connect/**/*.ts",
      "packages/cli/**/*.ts",
      "packages/mcp/**/*.ts",
      "packages/mcp-worker/**/*.ts",
    ],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "max-lines": [
        "error",
        { max: 100, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 40, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 10],
      "max-depth": ["error", 4],
      "max-params": ["error", 4],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      ...importRules,
    },
  },
  {
    // Frontend package: relaxed 60 lines per function for React components
    files: [
      "packages/workout-spa-editor/**/*.ts",
      "packages/workout-spa-editor/**/*.tsx",
    ],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      "simple-import-sort": simpleImportSort,
      "react-hooks": reactHooks,
    },
    rules: {
      "max-lines": [
        "error",
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": [
        "error",
        { additionalHooks: "^useThemedChartOptions$" },
      ],
      ...importRules,
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@kaiord/fit",
              message: "Use dynamic import() for code splitting.",
              allowTypeImports: true,
            },
            {
              name: "@kaiord/tcx",
              message: "Use dynamic import() for code splitting.",
              allowTypeImports: true,
            },
            {
              name: "@kaiord/zwo",
              message: "Use dynamic import() for code splitting.",
              allowTypeImports: true,
            },
            {
              name: "@kaiord/garmin",
              message: "Use dynamic import() for code splitting.",
              allowTypeImports: true,
            },
            {
              name: "@kaiord/gpx",
              message: "Use dynamic import() for code splitting.",
              allowTypeImports: true,
            },
            {
              name: "@kaiord/core/route",
              message: "Use dynamic import() for code splitting.",
              allowTypeImports: true,
            },
            {
              name: "react",
              importNames: ["lazy"],
              message:
                "Use lazyPage from src/lazy-page: stale-chunk recovery must see when an import is cancelled by leaving the page.",
            },
          ],
        },
      ],
    },
  },
  {
    // verify:prod: plain Node ESM that drives the deployed SPA with Playwright.
    // Outside every tsconfig project, so no type-aware rules; the size limits
    // mirror the SPA's own.
    files: ["packages/workout-spa-editor/scripts/verify-prod/**/*.mjs"],
    plugins: { "simple-import-sort": simpleImportSort },
    languageOptions: {
      sourceType: "module",
      globals: {
        console: "readonly",
        process: "readonly",
        fetch: "readonly",
        URL: "readonly",
        window: "readonly",
        document: "readonly",
        CanvasRenderingContext2D: "readonly",
      },
    },
    rules: {
      "max-lines": [
        "error",
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
    },
  },
  {
    files: ["packages/workout-spa-editor/scripts/verify-prod/**/*.test.mjs"],
    rules: { "max-lines": "off", "max-lines-per-function": "off" },
  },
  {
    // Playwright e2e fixtures: the `use` parameter is the Playwright
    // fixture API, not a React hook. Disable react-hooks/* in e2e/.
    files: ["packages/workout-spa-editor/e2e/**/*.ts"],
    rules: {
      "react-hooks/rules-of-hooks": "off",
      "react-hooks/exhaustive-deps": "off",
    },
  },
  {
    // All SPA logging goes through src/utils/logger.ts so log levels and
    // transports stay controllable. Only the logger itself, the
    // console-spy test utilities, and tests may touch console directly.
    files: [
      "packages/workout-spa-editor/src/**/*.ts",
      "packages/workout-spa-editor/src/**/*.tsx",
    ],
    ignores: [
      "packages/workout-spa-editor/src/utils/logger.ts",
      "packages/workout-spa-editor/src/test-utils/**",
      "packages/workout-spa-editor/src/**/*.test.ts",
      "packages/workout-spa-editor/src/**/*.test.tsx",
      "packages/workout-spa-editor/src/**/*.stories.ts",
      "packages/workout-spa-editor/src/**/*.stories.tsx",
    ],
    rules: {
      "no-console": "error",
    },
  },
  {
    // Coaching dialog files MUST NOT consume the coaching-source registry
    // directly (Rules-of-Hooks compliance + single source materialization).
    // The dialog receives `expandActivity` as a callback prop instead.
    files: [
      "packages/workout-spa-editor/src/components/molecules/CoachingCard/CoachingActivityDialog.tsx",
      "packages/workout-spa-editor/src/components/molecules/CoachingCard/CoachingActivityDialogContent.tsx",
      "packages/workout-spa-editor/src/components/molecules/CoachingCard/use-coaching-dialog.ts",
    ],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/contexts/coaching-registry-context",
                "**/contexts/coaching-registry-context.*",
                "@/contexts/coaching-registry-context",
                "@/contexts/coaching-registry-context.*",
                "**/types/coaching-source",
                "**/types/coaching-source.*",
                "@/types/coaching-source",
                "@/types/coaching-source.*",
              ],
              message:
                "Coaching dialog must not consume the registry directly; receive `expandActivity` as a prop. Import `CoachingActivity` from `coaching-activity` instead.",
            },
          ],
        },
      ],
    },
  },
  {
    // R-CaughtErrorTextHidden: check-model-facing-sinks is a text scan, so a
    // shared helper that returns a caught value's text is a known gap. Keep
    // errorMessage out of the chat paths whose results can reach the model.
    files: [
      "packages/workout-spa-editor/src/hooks/chat/**/*.{ts,tsx}",
      "packages/workout-spa-editor/src/application/chat/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/utils/error-message", "**/utils/error-message.*"],
              message:
                "Chat code must not turn a caught error into text: its result can reach the model (R-CaughtErrorTextHidden).",
            },
          ],
        },
      ],
    },
  },
  {
    // Frontend page components: allow more lines for orchestration
    files: ["packages/workout-spa-editor/**/pages/**/*.tsx"],
    rules: {
      "max-lines": [
        "error",
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    // Public API entry points: disable max-lines
    files: ["**/src/index.ts", "**/index.ts"],
    rules: {
      "max-lines": "off",
    },
  },
  {
    // Hexagonal architecture boundaries for core package
    files: ["packages/core/src/**/*.ts"],
    plugins: { boundaries },
    settings: {
      // Without a TypeScript-aware resolver the plugin cannot map a relative
      // import such as "../adapters/logger" onto a file, so every local
      // dependency is classified as "unknown" and NO policy is ever applied.
      // Omitting this makes the whole boundaries config silently vacuous.
      "import/resolver": {
        typescript: { project: fromRepoRoot("packages/core/tsconfig.json") },
      },
      "boundaries/root-path": REPO_ROOT,
      "boundaries/elements": [
        { type: "domain", pattern: "packages/core/src/domain/**" },
        { type: "application", pattern: "packages/core/src/application/**" },
        { type: "ports", pattern: "packages/core/src/ports/**" },
        { type: "adapters", pattern: "packages/core/src/adapters/**" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          policies: [
            {
              from: [{ element: { type: "domain" } }],
              disallow: [
                { element: { type: ["application", "ports", "adapters"] } },
              ],
              message:
                "Domain layer must not depend on {{to.type}}. Domain is pure and self-contained.",
            },
            {
              from: [{ element: { type: "application" } }],
              disallow: [{ element: { type: ["adapters"] } }],
              message:
                "Application layer must not depend on adapters. Use ports instead.",
            },
            {
              from: [{ element: { type: "ports" } }],
              disallow: [{ element: { type: ["application", "adapters"] } }],
              message:
                "Ports must not depend on {{to.type}}. Ports define interfaces only.",
            },
          ],
        },
      ],
    },
  },
  {
    // SPA hexagonal layering: ports / application / adapters / hooks /
    // components. Matches the convention used by @kaiord/core. Files in
    // a higher layer must not bypass the layer below them.
    files: ["packages/workout-spa-editor/src/**/*.{ts,tsx}"],
    // Tests are not part of the production dependency graph: seeding or
    // asserting against Dexie is test wiring, not a layering breach.
    // The parked entries are the pre-existing debt uncovered when the guard
    // was repaired; the list is shrink-only and enforced by
    // scripts/check-boundaries-allowlist.mjs.
    ignores: [
      "packages/workout-spa-editor/src/**/*.test.ts",
      "packages/workout-spa-editor/src/**/*.test.tsx",
      ...boundariesAllowlistPaths(),
    ],
    plugins: { boundaries },
    settings: {
      // Required for the policies below to have any effect at all: the plugin
      // resolves each import to a file before classifying it, and the default
      // node resolver cannot resolve extensionless ".ts"/".tsx" imports nor
      // the "@/*" tsconfig alias. Unresolvable imports are treated as unknown
      // elements, which silently match no policy.
      "import/resolver": {
        typescript: {
          project: fromRepoRoot(
            "packages/workout-spa-editor/tsconfig.app.json"
          ),
        },
      },
      "boundaries/root-path": REPO_ROOT,
      "boundaries/elements": [
        {
          type: "spa-ports",
          pattern: "packages/workout-spa-editor/src/ports/**",
        },
        {
          type: "spa-application",
          pattern: "packages/workout-spa-editor/src/application/**",
        },
        {
          type: "spa-adapters",
          pattern: "packages/workout-spa-editor/src/adapters/**",
        },
        {
          type: "spa-hooks",
          pattern: "packages/workout-spa-editor/src/hooks/**",
        },
        {
          type: "spa-components",
          pattern: "packages/workout-spa-editor/src/components/**",
        },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          policies: [
            {
              from: [{ element: { type: "spa-ports" } }],
              disallow: [{ element: { type: ["spa-adapters"] } }],
              message:
                "Ports must not depend on adapters. Ports define interfaces only.",
            },
            {
              from: [{ element: { type: "spa-application" } }],
              disallow: [
                {
                  to: {
                    element: { type: ["spa-adapters", "spa-components"] },
                  },
                },
              ],
              message:
                "Application use cases must not depend on adapters or components. Inject through ports instead.",
            },
            {
              from: [{ element: { type: "spa-components" } }],
              disallow: [{ element: { type: ["spa-adapters"] } }],
              message:
                "Components must not import from adapters directly. Go through hooks (which compose use cases with injected ports).",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        ...matchSuggestionRestrictions,
        ...menuItemRestrictions,
      ],
    },
  },
  {
    // Owner of the Radix dropdown items the rule above forbids elsewhere:
    // only the menu-item entries are lifted.
    files: [
      "packages/workout-spa-editor/src/components/atoms/MenuItem/MenuItem.tsx",
    ],
    rules: {
      "no-restricted-syntax": ["error", ...matchSuggestionRestrictions],
    },
  },
  {
    // Canonical owner of MatchSuggestion: only the MatchSuggestion
    // entries are lifted.
    files: ["packages/workout-spa-editor/src/application/match-suggestion.ts"],
    rules: {
      "no-restricted-syntax": ["error", ...menuItemRestrictions],
    },
  },
  ...adapterBoundaryRules(),
  {
    // Test files: relaxed test-specific rules + the vitest plugin's
    // `valid-title` rule (test-conventions-should-aaa change PR-1).
    //
    // Placed AFTER every production-code block so that, in flat-config
    // cascade order, this block's relaxations win for any *.test.{ts,tsx}
    // / *.spec.ts file that ALSO matched a stricter production block
    // (the SPA `*.tsx` block, the pages block, the core/backend blocks).
    // Tests are still linted by the production blocks above — only the
    // rules listed here are overridden.
    files: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/*.spec.ts",
      "**/tests/**/*.{ts,tsx}",
    ],
    languageOptions: {
      parser: tseslint.parser,
      // Test files are not in the package tsconfig's `include`, so
      // `projectService: true` (inherited from earlier blocks) produces
      // "file not found by project service" parse errors. Disable
      // type-aware parsing for tests.
      parserOptions: {
        projectService: false,
        project: null,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      "simple-import-sort": simpleImportSort,
      vitest,
    },
    rules: {
      // Production-code structural limits don't apply to tests:
      // describe/it bodies are naturally branchy and longer than
      // production functions. Same precedent the original test-files
      // block established for max-lines/max-lines-per-function.
      "max-lines": "off",
      "max-lines-per-function": "off",
      complexity: "off",
      "max-depth": "off",
      "max-params": "off",
      "no-magic-numbers": [
        "warn",
        {
          ignore: [0, 1, 2, -1, 100, 200, 400, 404, 500],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          enforceConst: true,
          detectObjects: false,
        },
      ],
      // test-conventions: every it()/it.alias()/it.each([])() title
      // SHALL start with "should " (case-sensitive lowercase). Locked
      // at 'error' after the title-allowlist drained to empty.
      "vitest/valid-title": [
        "error",
        {
          mustMatch: { it: ["^should "] },
        },
      ],
    },
  },
  {
    // Local rule: ban narrative / history-telling comments across
    // production code. The rule's pattern table is corpus-calibrated
    // against `main`; see `.omc/specs/deep-dive-cleanup-narrative-comments.md`
    // and `.omc/plans/ralplan-no-narrative-comments.md`.
    files: ["packages/**/*.{ts,tsx}"],
    plugins: {
      local: {
        rules: {
          "no-narrative-comments": noNarrativeComments,
          "no-jsx-literal-text": noJsxLiteralText,
          "no-literal-copy": noLiteralCopy,
        },
      },
    },
    rules: { "local/no-narrative-comments": "error" },
  },
  {
    // i18n guard: copy the athlete reads in the Kaiord App comes from
    // `t(...)`. The scope and the allow list live in jsx-literal-scope.mjs.
    files: JSX_LITERAL_FILES,
    ignores: JSX_LITERAL_IGNORES,
    rules: {
      "local/no-jsx-literal-text": ["error", { allow: JSX_LITERAL_ALLOW }],
    },
  },
  {
    files: LITERAL_COPY_FILES,
    ignores: LITERAL_COPY_IGNORES,
    rules: {
      "local/no-literal-copy": ["error", { allow: JSX_LITERAL_ALLOW }],
    },
  },
  // A word allowed on one surface only (keyboard keys, file types).
  ...SCOPED_ALLOW.flatMap(({ files, allow }) => [
    {
      files: files
        .filter((glob) => glob.endsWith("/**"))
        .map((glob) => `${glob}/*.tsx`),
      ignores: JSX_LITERAL_IGNORES,
      rules: {
        "local/no-jsx-literal-text": [
          "error",
          { allow: [...JSX_LITERAL_ALLOW, ...allow] },
        ],
      },
    },
    {
      files,
      ignores: LITERAL_COPY_IGNORES,
      rules: {
        "local/no-literal-copy": [
          "error",
          { allow: [...JSX_LITERAL_ALLOW, ...allow] },
        ],
      },
    },
  ]),
  {
    // Held-out path: Dexie migration adapters document the immutable
    // forward-only migration contract (`// v8 —` changelog, legacy
    // row markers). The rule is disabled here per spec §AC-3.
    files: ["packages/workout-spa-editor/src/adapters/dexie/**"],
    rules: { "local/no-narrative-comments": "off" },
  },
  {
    /**
     * Bridge extensions are plain JS running in an MV3 service worker or a
     * content script, so nothing here declares the ambient names the browser
     * and the extension API provide. Without them every file is wall-to-wall
     * `no-undef` and eslint is useless on the one package family that ships
     * to users as unbundled source. The list is explicit rather than pulled
     * from a globals preset: it doubles as the documented surface a bridge
     * is allowed to reach for.
     */
    files: [
      "packages/*-bridge/**/*.js",
      "packages/_shared/bridge-core/**/*.js",
    ],
    rules: {
      // Bridges ship unbundled, so their CJS interop is deliberate: each file
      // ends with a guarded `module.exports` and falls back to `require` when
      // `importScripts` is unavailable, which is how vitest loads the very
      // same flat file Chrome loads.
      "@typescript-eslint/no-require-imports": "off",
    },
    languageOptions: {
      globals: {
        require: "readonly",
        chrome: "readonly",
        importScripts: "readonly",
        self: "readonly",
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        console: "readonly",
        fetch: "readonly",
        Request: "readonly",
        Headers: "readonly",
        FormData: "readonly",
        Blob: "readonly",
        AbortController: "readonly",
        DOMException: "readonly",
        XMLHttpRequest: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        TextEncoder: "readonly",
        crypto: "readonly",
        atob: "readonly",
        btoa: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        performance: "readonly",
        // Bridge source files end with a guarded
        // `if (typeof module !== "undefined") module.exports = …` so their
        // pure helpers can be required by the vitest suites. Chrome never
        // defines it; the guard is what makes that safe.
        module: "writable",
      },
    },
  },
  {
    // Bridge test suites additionally run under vitest on Node, and reach the
    // chrome-mock helpers the suites install on globalThis. The whole `test/`
    // directory is covered, not just `*.test.js`: the shared `chrome-mock.js`
    // is a sibling helper, not a suite.
    files: [
      "packages/*-bridge/test/**/*.js",
      "packages/_shared/bridge-core/test/**/*.js",
    ],
    rules: {
      // These suites are CommonJS by design — the bridges ship unbundled and
      // their tests load the same flat files Chrome loads.
      "@typescript-eslint/no-require-imports": "off",
    },
    languageOptions: {
      globals: {
        describe: "readonly",
        it: "readonly",
        expect: "readonly",
        vi: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        require: "readonly",
        module: "writable",
        Buffer: "readonly",
        __dirname: "readonly",
        __resetChromeMock: "readonly",
        __chromeLocalStore: "readonly",
      },
    },
  },
  {
    // Generated design-system barrel — the bundle entry for the claude.ai/design
    // sync, regenerated by `.design-sync/gen-entry.mjs`. It is NOT ignored: a
    // generator can still emit a broken import or bad syntax, and that is exactly
    // what lint should catch here. Only the two rules a generated re-export list
    // cannot satisfy are switched off — its ~200 exports are grouped by component
    // layer (atoms, molecules, …) rather than sorted, which is deliberate and
    // documented in the generator.
    files: ["packages/workout-spa-editor/design-system.ts"],
    rules: {
      "max-lines": "off",
      "simple-import-sort/exports": "off",
    },
  },
  {
    // Owned previews for the claude.ai/design card harness. They are compiled by
    // the converter's own esbuild, outside the app's type graph, and most are
    // built from its generated `compose()` wrappers, which map story args
    // through `any`. They stay linted — a broken import here ships a blank card
    // — but that one rule cannot be met without rewriting machinery we do not own.
    files: [".design-sync/previews/*.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    // The App's service worker sources: plain scripts the emitter prefixes
    // with `const SW = {...};` and ships unbundled as app/sw.js.
    files: ["packages/workout-spa-editor/sw/**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        self: "readonly",
        caches: "readonly",
        crypto: "readonly",
        fetch: "readonly",
        Response: "readonly",
        URL: "readonly",
        setTimeout: "readonly",
        SW: "readonly",
      },
    },
    rules: {
      "max-lines": [
        "error",
        { max: 100, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    // Landing: browser-only static page. Declares the DOM globals its sources use.
    files: ["packages/landing/src/**/*.ts"],
    languageOptions: {
      globals: {
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        location: "readonly",
      },
    },
  }
);

// Size-limit config for @kaiord packages.
//
// Converted from `.size-limit.json` to `.size-limit.cjs` because
// `@size-limit/esbuild` requires `modifyEsbuildConfig` to be a function
// (it is invoked as `check.modifyEsbuildConfig(esbuildConfig)`), which
// JSON cannot express. The function form mutates the provided esbuild
// config to mark peer/runtime deps as external so the measurement only
// reflects each package's own contribution.

/** @param {string[]} external */
const externalize = (external) => (config) => {
  config.external = [...(config.external ?? []), ...external];
  // All @kaiord packages are node libraries (CLI / MCP / domain libs):
  // tell esbuild to target node so built-ins like fs/path/crypto resolve
  // without being bundled.
  config.platform = "node";
  return config;
};

module.exports = [
  {
    name: "@kaiord/core",
    path: "packages/core/dist/index.js",
    limit: "35 kB",
    import: "*",
    modifyEsbuildConfig: externalize(["zod"]),
  },
  {
    name: "@kaiord/fit",
    path: "packages/fit/dist/index.js",
    limit: "70 kB",
    import: "*",
    modifyEsbuildConfig: externalize(["@garmin/fitsdk", "zod", "@kaiord/core"]),
  },
  {
    name: "@kaiord/tcx",
    path: "packages/tcx/dist/index.js",
    limit: "30 kB",
    import: "*",
    modifyEsbuildConfig: externalize([
      "fast-xml-parser",
      "zod",
      "@kaiord/core",
    ]),
  },
  {
    name: "@kaiord/zwo",
    path: "packages/zwo/dist/index.js",
    limit: "45 kB",
    import: "*",
    modifyEsbuildConfig: externalize([
      "fast-xml-parser",
      "xsd-schema-validator",
      "zod",
      "@kaiord/core",
    ]),
  },
  {
    name: "@kaiord/csv",
    path: "packages/csv/dist/index.js",
    limit: "3 kB",
    import: "*",
    modifyEsbuildConfig: externalize(["@kaiord/core"]),
  },
  {
    name: "@kaiord/gpx",
    path: "packages/gpx/dist/index.js",
    limit: "4 kB",
    import: "*",
    modifyEsbuildConfig: externalize(["fast-xml-parser", "@kaiord/core"]),
  },
  {
    name: "@kaiord/garmin",
    path: "packages/garmin/dist/index.js",
    limit: "30 kB",
    import: "*",
    modifyEsbuildConfig: externalize(["zod", "@kaiord/core"]),
  },
  {
    name: "@kaiord/garmin-connect",
    path: "packages/garmin-connect/dist/index.js",
    limit: "25 kB",
    import: "*",
    modifyEsbuildConfig: externalize([
      "fetch-cookie",
      "oauth-1.0a",
      "zod",
      "@kaiord/core",
      "@kaiord/garmin",
    ]),
  },
  {
    name: "@kaiord/ai",
    path: "packages/ai/dist/index.js",
    // Baseline at 55 kB. The `createChatAgent` chat engine (add-spa-ai-chatbot)
    // adds the multi-step tool-calling loop and pulls in `streamText`, taking
    // the bundle just past the prior 50 kB baseline; 55 kB restores headroom
    // as the regression-detection baseline. Bumped to 60 kB when `ai` moved
    // 6 -> 7 (the v7 core adds ~2.2 kB, taking the bundle to ~57.2 kB). Bumped
    // to 63 kB for the `ai` 7.0.14 -> 7.0.34 patch range (bundle now ~60.5 kB),
    // restoring headroom as the regression-detection baseline. Bumped to 70 kB
    // for the `ai` 7.0.66 -> 7.0.84 patch range, which measured 66.58 kB in CI
    // and overran the 63 kB baseline by 3.58 kB (run 33422992966, PR #1211).
    // Note the 63 kB baseline was down to 0.85 kB of headroom (62.15 kB
    // measured on main at 7.0.66), which is why a routine patch-range bump
    // tripped it; 70 kB is sized to survive the next few `ai` patch ranges
    // rather than to be raised again on the following one. Bumped to 75 kB
    // when `ai` moved 7.0.92 -> 7.0.137 (add-ai-provider-key-check): 7.0.123
    // is the first release that stops `streamText` leaking an unhandled
    // rejection on a failed turn in the browser, so the bump is the fix, not
    // a routine patch range. It measured 71.43 kB in CI against 68.25 kB on
    // main (run for PR #1348); `verifyProviderKey` is a plain fetch probe and
    // accounts for well under 1 kB of that. Bumped to 80 kB for the `ai`
    // 7.0.138 -> 7.0.143 patch range (PR #1523), which measured 75.59 kB
    // against 74.79 kB on main. The chat batch (#1513, #1508, #1501: deferred
    // parallel actions, stop/timeout watchdog, streamed generation progress)
    // had taken main from ~71.4 kB to 74.79 kB, leaving 0.2 kB of headroom.
    limit: "80 kB",
    import: "*",
    modifyEsbuildConfig: externalize(["zod", "@kaiord/core"]),
  },
  {
    name: "@kaiord/mcp",
    path: "packages/mcp/dist/index.js",
    limit: "35 kB",
    import: "*",
    modifyEsbuildConfig: externalize([
      "@modelcontextprotocol/sdk",
      "zod",
      "@kaiord/core",
      "@kaiord/fit",
      "@kaiord/tcx",
      "@kaiord/zwo",
      "@kaiord/garmin",
      "@kaiord/garmin-connect",
    ]),
  },
];

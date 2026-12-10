import { codecovVitePlugin } from "@codecov/vite-plugin";
import react from "@vitejs/plugin-react";
import path from "path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";

import { SITE_CSP, withCsp } from "../../scripts/lib/site-csp.mjs";

// The dev server serves the App under the policy the site ships with, so the
// whole end-to-end suite runs with it enforced. The production page gets it
// from scripts/assemble-site.mjs, after the deploy rewrites its inline
// scripts. `post` sees the final page, React's refresh preamble included.
const devContentSecurityPolicy = (): Plugin => ({
  name: "kaiord-dev-csp",
  apply: "serve",
  transformIndexHtml: {
    order: "post",
    handler: (html) => withCsp(html, SITE_CSP.app),
  },
});

// The Umami website id is not baked at build time. It is injected at deploy
// time into the placeholder in index.html and read at runtime via
// window.__KAIORD_CONFIG__. See packages/workout-spa-editor/docs/analytics.md
// and src/lib/runtime-config.ts.
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    devContentSecurityPolicy(),
    codecovVitePlugin({
      enableBundleAnalysis: !!process.env.CODECOV_TOKEN,
      bundleName: "workout-spa-editor",
      uploadToken: process.env.CODECOV_TOKEN ?? "",
    }),
  ],
  resolve: {
    // LOAD-BEARING aliases: these two stubs are a bundle-size optimization
    // (~146KB), not dead code. Provider instantiation now lives in
    // `@kaiord/ai/providers`, but the `@ai-sdk/*` deps and these aliases MUST
    // stay in this package for the stubs to resolve. Do not remove as "unused".
    alias: [
      { find: "@", replacement: path.resolve(__dirname, "./src") },
      // Stub zod/v3 to prune the v3 module from the SPA bundle.
      // @ai-sdk/provider-utils statically imports `ZodFirstPartyTypeKind` from
      // `zod/v3` for its v3-to-json-schema parsers. Our schemas are zod v4 only,
      // so the v3 dispatcher is never executed at runtime — but rolldown bundles
      // it as statically reachable. The stub provides just the named export(s)
      // used at module-load time, allowing the rest of the v3 module to be
      // tree-shaken out of vendor-zod.
      {
        find: "zod/v3",
        replacement: path.resolve(__dirname, "./src/lib/zod-v3-stub.ts"),
      },
      // Stub @ai-sdk/gateway — the `ai` SDK statically imports `createGateway`,
      // `gateway`, and `GatewayAuthenticationError` for its
      // `globalThis.AI_SDK_DEFAULT_PROVIDER ?? gateway` fallback. We always pass
      // a concrete model from `@kaiord/ai/providers`, so this fallback is
      // unreachable. The stub lets rolldown drop the full gateway package
      // (~60KB raw, includes a multi-thousand-string GatewayModelId catalog).
      {
        find: "@ai-sdk/gateway",
        replacement: path.resolve(
          __dirname,
          "./src/lib/ai-sdk-gateway-stub.ts"
        ),
      },
    ],
  },
  // GitHub Pages deployment configuration
  base: process.env.VITE_BASE_PATH || "/",
  build: {
    outDir: "dist",
    sourcemap: true,
    // Optimize for production (Vite 8 default: oxc, 30-90x faster than terser)
    minify: "oxc",
    target: "es2020",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-ui",
              test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
            },
            {
              name: "vendor-state",
              test: /[\\/]node_modules[\\/]zustand[\\/]/,
            },
            { name: "vendor-zod", test: /[\\/]node_modules[\\/]zod[\\/]/ },
            {
              name: "vendor-dnd",
              test: /[\\/]node_modules[\\/]@dnd-kit[\\/]/,
            },
            // Every file of the core's build except its root entry: today
            // `@kaiord/core/route` and the chunk it shares with the root.
            // Ahead of `kaiord-core` so first load does not carry the Route
            // description, which only a dynamic import reaches. It must not
            // take its dependencies along: the class-field helper every
            // error class of the core uses would move here, and first load
            // would fetch this chunk for it.
            {
              name: "kaiord-core-route",
              test: /[\\/]packages[\\/]core[\\/]dist[\\/](?!index\.js)/,
              includeDependenciesRecursively: false,
            },
            { name: "kaiord-core", test: /[\\/]packages[\\/]core[\\/]/ },
            { name: "kaiord-fit", test: /[\\/]packages[\\/]fit[\\/]/ },
            { name: "kaiord-tcx", test: /[\\/]packages[\\/]tcx[\\/]/ },
            { name: "kaiord-zwo", test: /[\\/]packages[\\/]zwo[\\/]/ },
            { name: "kaiord-gpx", test: /[\\/]packages[\\/]gpx[\\/]/ },
            { name: "kaiord-garmin", test: /[\\/]packages[\\/]garmin[\\/]/ },
            // Its own chunk keeps the entry under Vite's 500 kB chunk warning.
            {
              name: "vendor-react",
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            // Every other module the first route needs joins the entry chunk,
            // so first load is a handful of files instead of dozens; route
            // pages and every dynamic import stay chunks of their own.
            { name: "startup", tags: ["$initial"] },
          ],
        },
      },
    },
  },
});

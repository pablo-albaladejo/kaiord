#!/usr/bin/env node
// Post-deploy smoke test for the remote MCP endpoint (task 3.5, design D9).
// `wrangler dev` does not reproduce production's isolate limits, so this runs
// against the deployed Worker and gates the discovery step.
//
//   node scripts/smoke.mjs https://kaiord.com/mcp
//   node scripts/smoke.mjs https://kaiord.com/a2a
//   pnpm smoke:prod   (both, after every deploy)
//
// Exits 0 when every check passes, 1 naming each failed check, 2 on usage.
import { pathToFileURL } from "node:url";

import { A2A_CHECKS, createA2aCaller } from "./smoke-a2a-checks.mjs";
import { CHECKS } from "./smoke-checks.mjs";

const ACCEPT = "application/json, text/event-stream";

// The WAF throttles /mcp and /a2a as one bucket: 10 requests per 10 s per IP.
// Cloudflare estimates the rate over a sliding window that still weighs the
// previous period, so one endpoint's checks back to back fit, but two do not:
// the endpoints run two periods apart.
export const WAF_BUCKET = 10;
export const ENDPOINT_PAUSE_MS = 20_000;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export const endpointOf = (base) => {
  const url = new URL(base);
  if (!url.pathname.endsWith("/mcp"))
    url.pathname = `${url.pathname.replace(/\/$/, "")}/mcp`;
  return url.toString();
};

// One JSON-RPC request per call; `padTo` pads the body with whitespace,
// which JSON allows, to an exact byte length.
export const createCaller = (endpoint, fetchImpl) => {
  let id = 0;
  return async (method, params, { padTo } = {}) => {
    id += 1;
    let body = JSON.stringify({ jsonrpc: "2.0", id, method, params });
    if (padTo !== undefined) body += " ".repeat(padTo - body.length);
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", accept: ACCEPT },
      body,
    });
    const text = await response.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = undefined;
    }
    return { status: response.status, body: parsed };
  };
};

export const runSmoke = async (base, fetchImpl = globalThis.fetch) => {
  // A URL ending in /a2a runs the A2A checks; anything else is MCP.
  const a2a = new URL(base).pathname.endsWith("/a2a");
  const call = a2a
    ? createA2aCaller(base, fetchImpl)
    : createCaller(endpointOf(base), fetchImpl);
  const results = [];
  for (const [name, check] of Object.entries(a2a ? A2A_CHECKS : CHECKS)) {
    try {
      await check(call);
      results.push({ name, ok: true });
    } catch (error) {
      results.push({
        name,
        ok: false,
        detail: String(error?.message ?? error),
      });
    }
  }
  return results;
};

// Several endpoints run one after another, ENDPOINT_PAUSE_MS apart; with
// more than one, each line names its endpoint, so a failure says which
// protocol broke.
export const main = async (argv, fetchImpl, out = console, sleep = wait) => {
  if (argv.length === 0) {
    out.error(
      "usage: node scripts/smoke.mjs <endpoint-url> [<endpoint-url>...]"
    );
    return 2;
  }
  let total = 0;
  let code = 0;
  for (const [index, base] of argv.entries()) {
    if (index > 0) await sleep(ENDPOINT_PAUSE_MS);
    const label = argv.length > 1 ? `${base} ` : "";
    const results = await runSmoke(base, fetchImpl);
    total += results.length;
    for (const r of results)
      out.log(
        `${r.ok ? "PASS" : "FAIL"} ${label}${r.name}${r.ok ? "" : `: ${r.detail}`}`
      );
    const failed = results.filter((r) => !r.ok).map((r) => r.name);
    if (failed.length > 0) {
      out.error(`smoke failed: ${label}${failed.join(", ")}`);
      code = 1;
    }
  }
  if (code === 0) out.log(`smoke passed: ${total} checks`);
  return code;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await main(process.argv.slice(2));
}

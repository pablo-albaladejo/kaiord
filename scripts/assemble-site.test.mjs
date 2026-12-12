import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  UMAMI_PLACEHOLDER,
  assembleSite,
  parseAssembleArgs,
} from "./assemble-site.mjs";
import { checkServiceWorker } from "./check-spa-service-worker.mjs";
import { checkSiteCsp } from "./check-site-csp.mjs";
import { LEGACY_EDITOR_PAGE } from "./emit-legacy-editor-page.mjs";

const HTML = (body) =>
  `<!DOCTYPE html><html><head><title>x</title></head><body>${body}</body></html>`;

const filesNamed = (dir, names) =>
  readdirSync(dir, { recursive: true }).filter((path) =>
    names.includes(basename(path))
  );

const put = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

describe("assemble-site", () => {
  let root;
  let inputs;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "assemble-site-"));
    inputs = {
      out: join(root, "out"),
      landing: join(root, "landing"),
      app: join(root, "app"),
      docs: join(root, "docs"),
      sha: "abc123",
    };
    put(join(inputs.landing, "index.html"), HTML("landing"));
    put(join(inputs.landing, "404.html"), HTML(UMAMI_PLACEHOLDER));
    put(join(inputs.landing, ".nojekyll"), "");
    put(join(inputs.landing, ".well-known/x.txt"), "top-level dotdir");
    put(join(inputs.landing, ".hidden/x.txt"), "other top-level dotdir");
    put(join(inputs.app, "index.html"), HTML(UMAMI_PLACEHOLDER));
    put(join(inputs.app, ".nojekyll"), "");
    put(join(inputs.app, ".well-known/y.txt"), "app dotdir");
    put(join(inputs.app, "assets/.keep"), "nested dotfile");
    put(join(inputs.docs, "index.html"), HTML("docs"));
    put(join(inputs.docs, ".nojekyll"), "");
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("should copy with shell-glob semantics plus the landing .nojekyll and .well-known", () => {
    assembleSite(inputs);

    assert.ok(existsSync(join(inputs.out, ".nojekyll")));
    assert.equal(
      readFileSync(join(inputs.out, ".well-known/x.txt"), "utf8"),
      "top-level dotdir"
    );
    assert.ok(!existsSync(join(inputs.out, ".hidden")));
    assert.ok(!existsSync(join(inputs.out, "app/.well-known")));
    assert.ok(!existsSync(join(inputs.out, "app/.nojekyll")));
    assert.ok(!existsSync(join(inputs.out, "docs/.nojekyll")));
    assert.ok(existsSync(join(inputs.out, "app/assets/.keep")));
    assert.ok(existsSync(join(inputs.out, "docs/index.html")));
  });

  it("should leave out every internal agent note and keep the public agent surfaces", () => {
    // Arrange
    const notes = [
      [inputs.landing, "AGENTS.md"],
      [inputs.landing, "fonts/AGENTS.md"],
      [inputs.landing, ".well-known/AGENTS.md"],
      [inputs.app, "AGENTS.md"],
      [inputs.docs, "AGENTS.md"],
      [inputs.docs, "guide/CLAUDE.md"],
    ];
    for (const [dir, path] of notes) put(join(dir, path), "internal");
    const surfaces = [
      "llms.txt",
      "auth.md",
      ".well-known/security.txt",
      ".well-known/mcp/server-card.json",
      ".well-known/agent-skills/kaiord-workout-files/SKILL.md",
    ];
    for (const path of surfaces) put(join(inputs.landing, path), "public");

    // Act
    assembleSite(inputs);

    // Assert
    assert.deepEqual(filesNamed(inputs.out, ["AGENTS.md", "CLAUDE.md"]), []);
    for (const path of surfaces) {
      assert.equal(readFileSync(join(inputs.out, path), "utf8"), "public");
    }
  });

  it("should leave out an internal agent note whatever the case of its name", () => {
    // Arrange
    const notes = ["agents.md", "Claude.md", "guide/Agents.MD", "CLAUDE.MD"];
    for (const path of notes) put(join(inputs.docs, path), "internal");
    put(join(inputs.landing, "agents-guide.md"), "public");

    // Act
    assembleSite(inputs);

    // Assert
    const left = readdirSync(inputs.out, { recursive: true }).filter((path) =>
      /^(agents|claude)\.md$/i.test(basename(path))
    );
    assert.deepEqual(left, []);
    assert.ok(existsSync(join(inputs.out, "agents-guide.md")));
  });

  it("should write version.json exactly as the inline printf did", () => {
    assembleSite(inputs);

    assert.equal(
      readFileSync(join(inputs.out, "app/version.json"), "utf8"),
      '{"sha":"abc123"}\n'
    );
  });

  it("should inject the bridge and emit the legacy /editor/ page", () => {
    assembleSite(inputs);

    const fourOhFour = readFileSync(join(inputs.out, "404.html"), "utf8");
    assert.match(fourOhFour, /<head>(\n {4}<meta [^>]*>)*\n {4}<script>/);
    assert.match(
      readFileSync(join(inputs.out, "app/index.html"), "utf8"),
      /URLSearchParams/
    );
    assert.equal(
      readFileSync(join(inputs.out, "editor/index.html"), "utf8").replace(
        /\n {4}<meta http-equiv="Content-Security-Policy"[^>]*>/,
        ""
      ),
      LEGACY_EDITOR_PAGE
    );
  });

  it("should give every page, docs included, a policy the CSP guard accepts", () => {
    put(join(inputs.landing, "es/index.html"), HTML("<script>1</script>"));
    put(
      join(inputs.docs, "guide/start.html"),
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>x</title>' +
        '<script type="module" src="/docs/assets/app.js"></script>' +
        '<script id="check-dark-mode">document.documentElement.classList.add(`dark`)</script>' +
        '<script type="application/ld+json">{"@type":"WebSite"}</script>' +
        "</head><body></body></html>"
    );

    assembleSite({ ...inputs, umamiWebsiteId: "w-1" });

    assert.deepEqual(checkSiteCsp(inputs.out), []);
  });

  it("should name the App's worker by its exact URL at the origin the site is assembled for", () => {
    // Arrange
    const local = "http://127.0.0.1:4173";
    const appPolicy = (out) =>
      /content="([^"]*)"/.exec(
        readFileSync(join(out, "app/index.html"), "utf8")
      )[1];

    // Act
    const localOut = join(root, "out-local");
    assembleSite(inputs);
    const atKaiord = appPolicy(inputs.out);
    assembleSite({ ...inputs, out: localOut, origin: local });
    const atLocal = appPolicy(localOut);

    // Assert
    assert.match(
      atKaiord,
      /worker-src https:\/\/kaiord\.com\/app\/sw\.js https:\/\/kaiord\.com\/app\/assets\/platform-export\.worker\.js;/
    );
    assert.match(
      atLocal,
      /worker-src http:\/\/127\.0\.0\.1:4173\/app\/sw\.js http:\/\/127\.0\.0\.1:4173\/app\/assets\/platform-export\.worker\.js;/
    );
    assert.deepEqual(checkSiteCsp(localOut, { origin: local }), []);
    assert.deepEqual(
      parseAssembleArgs([
        ...["--out", "o", "--landing", "l", "--app", "a"],
        ...["--without", "docs", "--sha", "s", "--origin", local],
      ]).origin,
      local
    );
  });

  it("should emit the App's service worker last, over the bytes that ship", () => {
    // Arrange
    const umamiWebsiteId = "site-id";

    // Act
    assembleSite({ ...inputs, umamiWebsiteId });

    // Assert
    assert.deepEqual(
      checkServiceWorker(join(inputs.out, "app"), {
        base: "/app/",
        mode: "normal",
      }),
      []
    );
    assert.equal(existsSync(join(inputs.out, "sw.js")), false);
  });

  it("should emit the kill worker when asked to", () => {
    // Arrange
    const swKill = true;

    // Act
    assembleSite({ ...inputs, swKill });

    // Assert
    assert.deepEqual(
      checkServiceWorker(join(inputs.out, "app"), {
        base: "/app/",
        mode: "kill",
      }),
      []
    );
  });

  it("should leave placeholders untouched when no website id is set", () => {
    const { analytics } = assembleSite(inputs);

    assert.equal(analytics, false);
    assert.match(
      readFileSync(join(inputs.out, "404.html"), "utf8"),
      new RegExp(UMAMI_PLACEHOLDER)
    );
  });

  it("should substitute the website id on the merged copies only", () => {
    const { analytics } = assembleSite({ ...inputs, umamiWebsiteId: "w-1" });

    assert.equal(analytics, true);
    for (const file of ["404.html", "app/index.html"]) {
      const html = readFileSync(join(inputs.out, file), "utf8");
      assert.ok(html.includes("w-1"));
      assert.ok(!html.includes(UMAMI_PLACEHOLDER));
    }
    assert.ok(
      readFileSync(join(inputs.app, "index.html"), "utf8").includes(
        UMAMI_PLACEHOLDER
      )
    );
  });

  it("should insert a website id holding replacement patterns verbatim", () => {
    assembleSite({ ...inputs, umamiWebsiteId: "a$&b$'c" });

    assert.ok(
      readFileSync(join(inputs.out, "404.html"), "utf8").includes("a$&b$'c")
    );
  });

  it("should fail when the website id itself reintroduces the placeholder", () => {
    assert.throws(
      () => assembleSite({ ...inputs, umamiWebsiteId: UMAMI_PLACEHOLDER }),
      /still present/
    );
  });

  it("should fail when a substitution target is missing", () => {
    rmSync(join(inputs.landing, "404.html"));

    assert.throws(
      () => assembleSite({ ...inputs, umamiWebsiteId: "w-1" }),
      /Build artifact missing/
    );
  });

  it("should skip docs when docs is null", () => {
    assembleSite({ ...inputs, docs: null });

    assert.ok(!existsSync(join(inputs.out, "docs")));
  });

  it("should fail on a build output holding only dotfiles", () => {
    rmSync(join(inputs.docs, "index.html"));

    assert.throws(() => assembleSite(inputs), /Build output empty/);
  });

  it("should fail on a missing build output", () => {
    assert.throws(
      () => assembleSite({ ...inputs, docs: join(root, "nope") }),
      /Build output missing/
    );
  });
});

describe("parseAssembleArgs", () => {
  const base = ["--out", "o", "--landing", "l", "--app", "a", "--sha", "s"];

  it("should require --docs or --without docs", () => {
    assert.throws(() => parseAssembleArgs(base), /exactly one of/);
  });

  it("should reject --docs together with --without docs", () => {
    assert.throws(
      () => parseAssembleArgs([...base, "--docs", "d", "--without", "docs"]),
      /exactly one of/
    );
  });

  it("should map --without docs to a null docs dir", () => {
    const parsed = parseAssembleArgs([...base, "--without", "docs"]);

    assert.equal(parsed.docs, null);
    assert.equal(parsed.out, resolve("o"));
    assert.equal(parsed.sha, "s");
  });

  it("should read --sw-kill as the kill switch, off by default", () => {
    // Arrange
    const args = [...base, "--without", "docs"];

    // Act
    const off = parseAssembleArgs(args);
    const on = parseAssembleArgs([...args, "--sw-kill"]);

    // Assert
    assert.equal(off.swKill, false);
    assert.equal(on.swKill, true);
  });

  it("should require a sha", () => {
    assert.throws(
      () =>
        parseAssembleArgs([
          "--out",
          "o",
          "--landing",
          "l",
          "--app",
          "a",
          "--docs",
          "d",
        ]),
      /Missing --sha/
    );
  });
});

describe("the deploy's internal-notes check", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/deploy-site.yml", import.meta.url),
    "utf8"
  );
  const line = workflow
    .split("\n")
    .find((l) => l.includes("Internal agent notes in merged artifact"))
    ?.trim();

  const runIn = (files) => {
    const dir = mkdtempSync(join(tmpdir(), "deploy-notes-"));
    try {
      for (const path of files) put(join(dir, "merged-dist", path), "x");
      return spawnSync("bash", ["-c", line], { cwd: dir }).status;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("should fail the deploy on an agent note whatever the case of its name", () => {
    // Arrange
    const names = ["AGENTS.md", "agents.md", "docs/Claude.md", "x/CLAUDE.MD"];

    // Act
    const statuses = names.map((name) => runIn(["index.html", name]));

    // Assert
    assert.ok(line, "deploy-site.yml lost its internal-notes check");
    assert.deepEqual(statuses, [1, 1, 1, 1]);
  });

  it("should pass the deploy on a tree with no agent note", () => {
    // Arrange
    const files = ["index.html", "agents-guide.md", "docs/llms.txt"];

    // Act
    const status = runIn(files);

    // Assert
    assert.equal(status, 0);
  });
});

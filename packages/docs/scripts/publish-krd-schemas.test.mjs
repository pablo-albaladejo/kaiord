// The KRD standard is published at stable, versioned addresses (ADR 0005):
// every format version's frozen JSON Schema is served at
// https://kaiord.com/docs/schema/krd/<version>/krd.json, beside the
// workout.json it references, and has a specification page at
// /docs/formats/krd/<version>/.
// - source: the copy step publishes every frozen version, unchanged apart
//   from the `$id`, which names the address the file is served from;
// - build (REQUIRE_DOCS_DIST=1): the docs dist serves each of them.

import { strict as assert } from "node:assert";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  KRD_SCHEMA_BASE_URL,
  publishKrdSchemas,
} from "./publish-krd-schemas.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOCS = resolve(__dirname, "..");
const FROZEN = resolve(DOCS, "..", "core", "schema", "krd");
const DIST = join(DOCS, ".vitepress", "dist");
const skipDist =
  process.env.REQUIRE_DOCS_DIST !== "1" &&
  "reads the docs build (set REQUIRE_DOCS_DIST=1 after building it)";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const frozenVersions = () => readdirSync(FROZEN).sort();
const publishToTemp = () => {
  const targetDir = mkdtempSync(join(tmpdir(), "krd-schemas-"));
  publishKrdSchemas({ sourceDir: FROZEN, targetDir });
  return targetDir;
};

test("should publish the JSON Schema of every frozen KRD format version", () => {
  // Arrange
  const expected = frozenVersions().flatMap((v) => [
    `${v}/krd.json`,
    `${v}/workout.json`,
  ]);

  // Act
  const targetDir = publishToTemp();

  // Assert
  const published = readdirSync(targetDir)
    .sort()
    .flatMap((v) =>
      readdirSync(join(targetDir, v))
        .sort()
        .map((f) => `${v}/${f}`)
    );
  assert.deepEqual(published, expected);
  assert.ok(expected.includes("1.0/krd.json"));
  assert.ok(expected.includes("2.0/krd.json"));
});

test("should give each published KRD schema the address it is served from", () => {
  // Arrange
  const targetDir = publishToTemp();

  // Act
  const ids = readJson(join(targetDir, "1.0", "krd.json")).$id;
  const workoutId = readJson(join(targetDir, "2.0", "workout.json")).$id;

  // Assert
  assert.equal(ids, "https://kaiord.com/docs/schema/krd/1.0/krd.json");
  assert.equal(
    workoutId,
    "https://kaiord.com/docs/schema/krd/2.0/workout.json"
  );
  assert.equal(KRD_SCHEMA_BASE_URL, "https://kaiord.com/docs/schema/krd");
});

test("should publish each frozen KRD schema unchanged apart from its address", () => {
  // Arrange
  const targetDir = publishToTemp();

  // Act
  const pairs = frozenVersions().flatMap((v) =>
    ["krd.json", "workout.json"].map((f) => ({
      frozen: readJson(join(FROZEN, v, f)),
      published: readJson(join(targetDir, v, f)),
    }))
  );

  // Assert
  for (const { frozen, published } of pairs) {
    const { $id: _frozenId, ...frozenRest } = frozen;
    const { $id: _publishedId, ...publishedRest } = published;
    assert.deepEqual(publishedRest, frozenRest);
  }
});

test("should resolve the workout schema a published KRD schema references beside it", () => {
  // Arrange
  const targetDir = publishToTemp();

  // Act
  const resolved = frozenVersions().map((v) => {
    const krd = readJson(join(targetDir, v, "krd.json"));
    const workout = readJson(join(targetDir, v, "workout.json"));
    return { ref: new URL("workout.json", krd.$id).href, id: workout.$id };
  });

  // Assert
  for (const { ref, id } of resolved) assert.equal(ref, id);
});

test("should keep a specification page for every published KRD format version", () => {
  // Arrange
  const versions = frozenVersions();

  // Act
  const pages = versions.map((v) => ({
    v,
    path: join(DOCS, "formats", "krd", v, "index.md"),
  }));

  // Assert
  for (const { v, path } of pages) {
    assert.ok(existsSync(path), `missing formats/krd/${v}/index.md`);
    const page = readFileSync(path, "utf8");
    assert.ok(
      page.includes(`${KRD_SCHEMA_BASE_URL}/${v}/krd.json`),
      `formats/krd/${v}/index.md does not link its JSON Schema`
    );
  }
});

test(
  "should serve every published KRD schema from the docs build",
  { skip: skipDist },
  () => {
    // Arrange
    const versions = frozenVersions();

    // Act
    const served = versions.map((v) => ({
      v,
      schema: join(DIST, "schema", "krd", v, "krd.json"),
      page: join(DIST, "formats", "krd", v, "index.html"),
    }));

    // Assert
    for (const { v, schema, page } of served) {
      assert.ok(existsSync(schema), `dist lacks schema/krd/${v}/krd.json`);
      assert.ok(existsSync(page), `dist lacks formats/krd/${v}/index.html`);
    }
  }
);

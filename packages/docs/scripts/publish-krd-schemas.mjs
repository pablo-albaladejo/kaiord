// Publishes the KRD standard's JSON Schema at stable, versioned addresses
// (ADR 0005): each frozen format version in packages/core/schema/krd/<version>/
// is copied into public/schema/krd/<version>/, which VitePress serves at
// https://kaiord.com/docs/schema/krd/<version>/.
//
// The frozen files are never edited; only the copy's `$id` changes, to the
// address it is served from, so the relative `$ref: "workout.json"` resolves
// to the workout schema beside it. The target is gitignored: a committed
// duplicate would drift. Guarded by scripts/publish-krd-schemas.test.mjs.

import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const KRD_SCHEMA_BASE_URL = "https://kaiord.com/docs/schema/krd";

const withAddress = (schema, version, file) => ({
  ...schema,
  $id: `${KRD_SCHEMA_BASE_URL}/${version}/${file}`,
});

export function publishKrdSchemas({ sourceDir, targetDir }) {
  rmSync(targetDir, { recursive: true, force: true });
  const published = [];
  for (const version of readdirSync(sourceDir).sort()) {
    mkdirSync(join(targetDir, version), { recursive: true });
    for (const file of readdirSync(join(sourceDir, version)).sort()) {
      const frozen = JSON.parse(
        readFileSync(join(sourceDir, version, file), "utf8")
      );
      const copy = withAddress(frozen, version, file);
      writeFileSync(
        join(targetDir, version, file),
        `${JSON.stringify(copy, null, 2)}\n`
      );
      published.push(`${version}/${file}`);
    }
  }
  return published;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const published = publishKrdSchemas({
    sourceDir: resolve(docs, "..", "core", "schema", "krd"),
    targetDir: join(docs, "public", "schema", "krd"),
  });
  console.log(`Published ${published.length} KRD schema files`);
}

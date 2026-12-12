import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { Ajv2020 } from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { describe, expect, it } from "vitest";

import { fileTypeSchema } from "../schemas/file-type";
import { krdSchema } from "../schemas/krd";
import {
  CURRENT_KRD_VERSION,
  PUBLISHED_KRD_VERSIONS,
} from "../schemas/krd/format-version";
import { upcastKrd } from "./upcast-krd";

const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const SCHEMA_DIR = join(REPO_ROOT, "packages/core/schema/krd");
const FIXTURE_DIR = join(REPO_ROOT, "test-fixtures/krd/versions");

const addFormats = addFormatsModule as unknown as (ajv: Ajv2020) => void;

const loadJson = (path: string): unknown =>
  JSON.parse(readFileSync(path, "utf8"));

const frozenSchemaPath = (version: string, file = "krd.json") =>
  join(SCHEMA_DIR, version, file);

const fixturePath = (version: string, type: string) =>
  join(FIXTURE_DIR, version, `${type}.krd`);

const typesOf = (version: string): string[] => {
  const schema = loadJson(frozenSchemaPath(version)) as {
    properties: { type: { enum: string[] } };
  };
  return schema.properties.type.enum;
};

const frozenValidator = (version: string) => {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(loadJson(frozenSchemaPath(version, "workout.json")) as object);
  return ajv.compile(loadJson(frozenSchemaPath(version)) as object);
};

const fixtureCases = PUBLISHED_KRD_VERSIONS.flatMap((version) =>
  existsSync(join(FIXTURE_DIR, version))
    ? readdirSync(join(FIXTURE_DIR, version))
        .filter((file) => file.endsWith(".krd"))
        .map((file) => ({ version, file }))
    : []
);

describe("KRD format version compatibility", () => {
  it("should keep a frozen schema and a fixture per KRD type for every published version", () => {
    // Arrange
    const versions = [...PUBLISHED_KRD_VERSIONS];

    // Act
    const missing = versions.flatMap((version) =>
      existsSync(frozenSchemaPath(version))
        ? typesOf(version)
            .filter((type) => !existsSync(fixturePath(version, type)))
            .map((type) => `${version}/${type}.krd`)
        : [`schema/krd/${version}/krd.json`]
    );

    // Assert
    expect(missing).toStrictEqual([]);
  });

  it("should keep fixtures only for published versions", () => {
    // Arrange
    const published = [...PUBLISHED_KRD_VERSIONS].sort();

    // Act
    const onDisk = readdirSync(FIXTURE_DIR).sort();

    // Assert
    expect(onDisk).toStrictEqual(published);
  });

  it("should freeze every KRD type the current version accepts", () => {
    // Arrange
    const accepted = [...fileTypeSchema.options].sort();

    // Act
    const frozen = [...typesOf(CURRENT_KRD_VERSION)].sort();

    // Assert
    expect(frozen).toStrictEqual(accepted);
  });

  it("should read a fixture of every published format version as valid current KRD", () => {
    // Arrange
    const validators = new Map(
      PUBLISHED_KRD_VERSIONS.map((version) => [
        version,
        frozenValidator(version),
      ])
    );

    // Act
    const unreadable = [...validators].flatMap(([version, validate]) =>
      typesOf(version)
        .map((type) => ({
          type,
          fixture: loadJson(fixturePath(version, type)),
        }))
        .filter(({ fixture }) => {
          const upcast = krdSchema.safeParse(upcastKrd(fixture));
          return !(
            validate(fixture) &&
            upcast.success &&
            upcast.data.version === CURRENT_KRD_VERSION
          );
        })
        .map(({ type }) => `${version}/${type}.krd`)
    );

    // Assert
    expect(unreadable).toStrictEqual([]);
  });

  it.each(fixtureCases)(
    "should read $version/$file with its frozen schema and upcast it to valid current KRD",
    ({ version, file }) => {
      // Arrange
      const fixture = loadJson(join(FIXTURE_DIR, version, file)) as {
        version: string;
      };
      const validate = frozenValidator(version);

      // Act
      const validAgainstFrozen = validate(fixture);
      const upcast = upcastKrd(fixture);

      // Assert
      expect(validate.errors ?? []).toStrictEqual([]);
      expect(validAgainstFrozen).toBe(true);
      expect(fixture.version).toBe(version);
      expect(upcast.version).toBe(CURRENT_KRD_VERSION);
      expect(krdSchema.safeParse(upcast).success).toBe(true);
    }
  );
});

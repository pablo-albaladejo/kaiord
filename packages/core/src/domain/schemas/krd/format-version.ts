/**
 * The KRD format version: the `version` field of every KRD document,
 * independent of any package's semver. Every published format version keeps
 * a frozen JSON Schema (`packages/core/schema/krd/<version>/krd.json`) and one
 * synthetic fixture per KRD type (`test-fixtures/krd/versions/<version>/`).
 * How to publish a new one: `packages/core/schema/AGENTS.md`.
 */

/** The format version every KRD the SDK writes is stamped with. */
export const CURRENT_KRD_VERSION = "2.0";

/** Every format version ever published, oldest first, ending with the current one. */
export const PUBLISHED_KRD_VERSIONS = ["1.0", CURRENT_KRD_VERSION] as const;

export type KrdFormatVersion = (typeof PUBLISHED_KRD_VERSIONS)[number];

export const KRD_VERSION_PATTERN = /^\d+\.\d+$/;

export type KrdVersionParts = { major: number; minor: number };

export const parseKrdVersion = (
  version: string
): KrdVersionParts | undefined => {
  if (!KRD_VERSION_PATTERN.test(version)) return undefined;
  const [major = "", minor = ""] = version.split(".");
  return { major: Number(major), minor: Number(minor) };
};

const partsOf = (version: string): KrdVersionParts => {
  const parts = parseKrdVersion(version);
  if (!parts) throw new Error(`"${version}" is not a KRD format version`);
  return parts;
};

/** Negative when `a` is older than `b`, zero when equal, positive when newer. */
export const compareKrdVersions = (a: string, b: string): number => {
  const left = partsOf(a);
  const right = partsOf(b);
  return left.major - right.major || left.minor - right.minor;
};

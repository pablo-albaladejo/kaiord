import { describe, expect, it } from "vitest";

import { compareKrdVersions, parseKrdVersion } from "./format-version";

describe("parseKrdVersion", () => {
  it("should split a format version into its major and minor numbers", () => {
    // Arrange
    const version = "2.1";

    // Act
    const parts = parseKrdVersion(version);

    // Assert
    expect(parts).toStrictEqual({ major: 2, minor: 1 });
  });

  it("should return undefined for a string that is not a format version", () => {
    // Arrange
    const versions = ["2", "2.x", "v2.0", "2.0.1", ""];

    // Act
    const parts = versions.map(parseKrdVersion);

    // Assert
    expect(parts).toStrictEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe("compareKrdVersions", () => {
  it("should order format versions numerically, not as text", () => {
    // Arrange
    const versions = ["2.10", "1.0", "2.9", "2.0"];

    // Act
    const sorted = [...versions].sort(compareKrdVersions);

    // Assert
    expect(sorted).toStrictEqual(["1.0", "2.0", "2.9", "2.10"]);
  });

  it("should treat two spellings of the same version as equal", () => {
    // Arrange
    const a = "2.01";
    const b = "2.1";

    // Act
    const result = compareKrdVersions(a, b);

    // Assert
    expect(result).toBe(0);
  });

  it("should throw when either side is not a format version", () => {
    // Arrange
    const malformed = "two";

    // Act
    const compare = () => compareKrdVersions(malformed, "2.0");

    // Assert
    expect(compare).toThrow('"two" is not a KRD format version');
  });
});

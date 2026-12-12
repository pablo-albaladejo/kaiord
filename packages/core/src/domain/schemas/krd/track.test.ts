import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";

import { loadKrdFixtureRaw } from "../../../test-utils/fixtures";
import { healthFileTypes } from "../file-type";
import { krdSchema } from "./index";

const KRD_FIXTURES = join(__dirname, "../../../../../../test-fixtures/krd");
const MIN_POINTS = 2;

type PublishedPoint = {
  required: Array<string>;
  properties: Record<string, unknown>;
};

const course = {
  version: "2.1",
  type: "course" as const,
  metadata: { created: "2026-01-15T10:00:00Z", sport: "cycling" },
};

const points = [
  { lat: 40, lon: -3, distance: 0 },
  { lat: 40.001, lon: -3, distance: 111.2 },
  { lat: 40.002, lon: -3, distance: 222.4 },
];

const STORED_POINTS = 4;
const OUT_OF_RANGE = [
  { field: "lat", value: 90.5 },
  { field: "lat", value: -90.5 },
  { field: "lon", value: 180.5 },
  { field: "lon", value: -180.5 },
];

const storedCourse = (): Record<string, unknown> =>
  JSON.parse(loadKrdFixtureRaw("CourseTrack.krd")) as Record<string, unknown>;

describe("krdSchema — track of a 2.1 course", () => {
  it("should keep the track of the stored 2.1 course fixture", () => {
    // Arrange
    const input = storedCourse();

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(true);
    expect(result.data?.track).toEqual(input.track);
    expect(result.data?.track).toHaveLength(STORED_POINTS);
  });

  it("should reject a track with a single point", () => {
    // Arrange
    const input = { ...course, track: [points[0]] };

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["track"]);
  });

  it("should accept points without altitude and without any time", () => {
    // Arrange
    const input = { ...course, track: points };

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(true);
    expect(result.data?.track).toEqual(points);
  });

  it.each(OUT_OF_RANGE)(
    "should reject a point whose $field is $value, naming it",
    ({ field, value }) => {
      // Arrange
      const bad = { ...points[1], [field]: value };
      const input = { ...course, track: [points[0], bad, points[2]] };

      // Act
      const result = krdSchema.safeParse(input);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.issues.map((issue) => issue.path)).toEqual([
        ["track", 1, field],
      ]);
    }
  );

  it("should reject a point closer to the start than the one before it", () => {
    // Arrange
    const back = { ...points[2], distance: 99.9 };
    const input = { ...course, track: [points[0], points[1], back] };

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path)).toEqual([
      ["track", 2, "distance"],
    ]);
  });

  it("should accept two consecutive points at the same distance", () => {
    // Arrange
    const same = { ...points[2], distance: points[1].distance };
    const input = { ...course, track: [points[0], points[1], same] };

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(true);
  });

  it("should reject a negative distance", () => {
    // Arrange
    const first = { ...points[0], distance: -1 };
    const input = { ...course, track: [first, points[1]] };

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["track", 0, "distance"]);
  });

  it("should accept a 2.1 course without a track", () => {
    // Arrange
    const input = course;

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(true);
    expect(result.data?.track).toBeUndefined();
  });
});

describe("krdSchema — where a track may appear", () => {
  it.each(["structured_workout", "recorded_activity"])(
    "should reject a %s document that carries a track",
    (type) => {
      // Arrange
      const input = { ...course, type, track: points };

      // Act
      const result = krdSchema.safeParse(input);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.issues.map((issue) => issue.path)).toEqual([
        ["track"],
      ]);
    }
  );

  it.each(healthFileTypes)(
    "should reject a %s document that carries a track",
    (type) => {
      // Arrange
      const input = {
        version: "2.1",
        type,
        metadata: { created: course.metadata.created },
        track: points,
      };

      // Act
      const result = krdSchema.safeParse(input);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.issues.map((issue) => issue.path)).toEqual([
        ["track"],
      ]);
    }
  );

  it.each(["1.0", "2.0"])(
    "should reject a track in a document declaring version %s",
    (version) => {
      // Arrange
      const input = { ...course, version, track: points };

      // Act
      const result = krdSchema.safeParse(input);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.issues.map((issue) => issue.path)).toEqual([
        ["version"],
      ]);
    }
  );

  it("should accept a track in a later minor version", () => {
    // Arrange
    const input = { ...course, version: "2.10", track: points };

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.success).toBe(true);
  });
});

describe("krdSchema — stored fixtures of every format version", () => {
  const stored = readdirSync(KRD_FIXTURES).filter((f) => f.endsWith(".krd"));
  const versionOf = (file: string): string =>
    (JSON.parse(loadKrdFixtureRaw(file)) as { version: string }).version;

  it("should hold a stored fixture of each format version", () => {
    // Arrange
    const versions = new Set(stored.map(versionOf));

    // Act
    const sorted = [...versions].sort();

    // Assert
    expect(sorted).toEqual(["1.0", "2.0", "2.1"]);
  });

  it.each(stored)("should validate the stored fixture %s", (file) => {
    // Arrange
    const input: unknown = JSON.parse(loadKrdFixtureRaw(file));

    // Act
    const result = krdSchema.safeParse(input);

    // Assert
    expect(result.error?.issues).toBeUndefined();
    expect(result.success).toBe(true);
  });
});

describe("published JSON Schema", () => {
  it("should describe track and the fields of a point", () => {
    // Arrange
    const path = join(__dirname, "../../../../schema/krd.json");

    // Act
    const published = JSON.parse(readFileSync(path, "utf-8")) as {
      properties: { track?: { minItems: number; items: PublishedPoint } };
    };

    // Assert
    const track = published.properties.track;
    expect(track?.minItems).toBe(MIN_POINTS);
    expect(track?.items.required).toEqual(["lat", "lon", "distance"]);
    expect(Object.keys(track?.items.properties ?? {})).toEqual([
      "lat",
      "lon",
      "distance",
      "altitude",
    ]);
  });
});

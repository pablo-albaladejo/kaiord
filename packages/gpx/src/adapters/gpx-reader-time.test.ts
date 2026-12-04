import { fromText, krdSchema } from "@kaiord/core";
import { createMockLogger } from "@kaiord/core/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import { gpx, trk, trkptAt, trkseg } from "../test-utils/build-gpx";
import { createGpxReader } from "./gpx-reader";

const reader = createGpxReader(createMockLogger());
const PATH = trk(trkseg(trkptAt(0), trkptAt(1)));
const READ_AT = "2026-03-01T08:30:00.000Z";

const fileDated = (time: string): string =>
  gpx(`<metadata><time>${time}</time></metadata>${PATH}`);

describe("GPX reader: the time the file states", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ["2024-05-01T10:00:00+02:00", "2024-05-01T08:00:00.000Z"],
    ["2024-05-01T10:00:00.250-05:30", "2024-05-01T15:30:00.250Z"],
    ["2024-12-31T23:30:00-01:00", "2025-01-01T00:30:00.000Z"],
  ])(
    "should date the course in UTC when the GPX time %s has an offset",
    async (time, utc) => {
      // Arrange
      const file = fileDated(time);

      // Act
      const krd = await fromText(file, reader);

      // Assert
      expect(krd.metadata.created).toBe(utc);
    }
  );

  it("should keep a GPX time already in UTC as the file writes it", async () => {
    // Arrange
    const file = fileDated("2024-05-01T10:00:00Z");

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.metadata.created).toBe("2024-05-01T10:00:00Z");
  });

  it.each([
    ["words", "last Tuesday"],
    ["a date in another notation", "01/05/2024 10:00"],
    ["a time with no zone", "2024-05-01T10:00:00"],
    ["a day that does not exist", "2024-02-30T10:00:00+02:00"],
    ["an empty element", ""],
    ["an element with children", "<when>2024-05-01T10:00:00Z</when>"],
  ])(
    "should read a file whose time is %s as one with no time",
    async (_kind, time) => {
      // Arrange
      vi.useFakeTimers();
      vi.setSystemTime(new Date(READ_AT));
      const file = fileDated(time);

      // Act
      const krd = await fromText(file, reader);

      // Assert
      expect(krd.metadata.created).toBe(READ_AT);
      expect(krdSchema.safeParse(krd).success).toBe(true);
    }
  );
});

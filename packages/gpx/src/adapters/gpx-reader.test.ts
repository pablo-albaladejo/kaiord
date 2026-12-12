import { fromText, krdSchema } from "@kaiord/core";
import { createMockLogger } from "@kaiord/core/test-utils";
import { describe, expect, it, vi } from "vitest";

import {
  loadExpectedTrack,
  loadGpxFixture,
} from "../test-utils/load-gpx-fixture";
import { createGpxReader, gpxReader } from "./gpx-reader";

const reader = createGpxReader(createMockLogger());
const EXPECTED = loadExpectedTrack("TrackWithAltitude.expected.json");

const PLANNED_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="kaiord-synthetic-fixture" xmlns="http://www.topografix.com/GPX/1/1">
  <trk>
    <name>2026</name>
    <trkseg>
      <trkpt lat="40.000" lon="-3.000"><ele>600</ele></trkpt>
      <trkpt lat="40.001" lon="-3.000"><ele>604.5</ele></trkpt>
    </trkseg>
  </trk>
</gpx>`;

describe("GPX reader through fromText", () => {
  it("should read one track into a 2.1 course with one point per GPX point, in order", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await fromText(gpx, reader);

    // Assert
    expect(krd.version).toBe("2.1");
    expect(krd.type).toBe("course");
    expect(krd.track?.map(({ lat, lon }) => ({ lat, lon }))).toEqual(
      EXPECTED.map(({ lat, lon }) => ({ lat, lon }))
    );
  });

  it("should keep the altitude of every point", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await fromText(gpx, reader);

    // Assert
    expect(krd.track?.map((point) => point.altitude)).toEqual(
      EXPECTED.map((point) => point.altitude)
    );
  });

  it("should give each point the cumulative distance from the first one", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await fromText(gpx, reader);

    // Assert
    const distances = krd.track?.map((point) => point.distance) ?? [];
    expect(distances).toHaveLength(EXPECTED.length);
    expect(distances[0]).toBe(0);
    distances.forEach((distance, i) => {
      expect(distance).toBeCloseTo(EXPECTED[i]?.distance ?? NaN, 1);
    });
  });

  it("should make the course a cycling one named after the GPX", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await fromText(gpx, reader);

    // Assert
    expect(krd.metadata.sport).toBe("cycling");
    expect(krd.extensions?.course).toEqual({ name: "Synthetic climb" });
  });

  it("should date the course with the time the GPX states", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await fromText(gpx, reader);

    // Assert
    expect(krd.metadata.created).toBe("2026-01-15T10:00:00Z");
  });

  it("should produce a document the KRD schema accepts", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await reader(gpx);

    // Assert
    expect(krdSchema.safeParse(krd).success).toBe(true);
  });

  it("should report its progress to the logger the factory was given", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");
    const logger = { ...createMockLogger(), info: vi.fn() };

    // Act
    await fromText(gpx, createGpxReader(logger));

    // Assert
    expect(logger.info).toHaveBeenCalledWith("GPX file parsed", {
      points: EXPECTED.length,
    });
  });

  it("should read through the ready-made reader", async () => {
    // Arrange
    const gpx = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const krd = await fromText(gpx, gpxReader);

    // Assert
    expect(krd.track).toHaveLength(EXPECTED.length);
  });

  it("should name the course after the track when the GPX has no metadata", async () => {
    // Arrange

    // Act
    const krd = await fromText(PLANNED_GPX, reader);

    // Assert
    expect(krd.extensions?.course).toEqual({ name: "2026" });
  });

  it("should date the course with the moment it is read when the GPX states no time", async () => {
    // Arrange
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-01T08:30:00.000Z"));

    // Act
    const krd = await fromText(PLANNED_GPX, reader);
    vi.useRealTimers();

    // Assert
    expect(krd.metadata.created).toBe("2026-03-01T08:30:00.000Z");
  });

  it("should not turn a GPX without a track into a course", async () => {
    // Arrange
    const gpx = `<gpx version="1.1" creator="kaiord-synthetic-fixture"></gpx>`;

    // Act
    const reading = fromText(gpx, reader);

    // Assert
    await expect(reading).rejects.toThrow();
  });
});

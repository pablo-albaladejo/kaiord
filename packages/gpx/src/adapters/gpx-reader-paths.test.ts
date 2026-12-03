import { fromText, krdSchema } from "@kaiord/core";
import { createMockLogger } from "@kaiord/core/test-utils";
import { describe, expect, it, vi } from "vitest";

import {
  gpx,
  LINE_LAT,
  LINE_LON,
  LINE_METERS,
  rte,
  rteptAt,
  trk,
  trkpt,
  trkptAt,
  trkseg,
} from "../test-utils/build-gpx";
import { createGpxReader } from "./gpx-reader";

const reader = createGpxReader(createMockLogger());
const LOW = 600;
const HIGH = 610;

// Steps along the synthetic line; consecutive steps are 111 m apart.
const THIRD = 3;
const AFTER_FIRST_GAP = 4;
const BEFORE_SECOND_GAP = 5;
const AFTER_SECOND_GAP = 9;
const LINE_END = 10;
const FOUR_POINTS = 4;
const SIX_POINTS = 6;

const warningLogger = () => ({ ...createMockLogger(), warn: vi.fn() });

const read = async (file: string) => (await fromText(file, reader)).track ?? [];

describe("GPX reader: routes, joined parts and missing altitude", () => {
  it("should read a file with no track and one route from its route points", async () => {
    // Arrange
    const file = gpx(
      rte(
        "<name>Planned loop</name>",
        rteptAt(0, `<ele>${LOW}</ele>`),
        rteptAt(1, `<ele>${HIGH}</ele>`),
        rteptAt(2, `<ele>${LOW}</ele>`)
      )
    );

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(
      krd.track?.map(({ lat, lon, altitude }) => [lat, lon, altitude])
    ).toEqual([
      [LINE_LAT[0], LINE_LON, LOW],
      [LINE_LAT[1], LINE_LON, HIGH],
      [LINE_LAT[2], LINE_LON, LOW],
    ]);
    expect(krd.track?.[2]?.distance).toBeCloseTo(LINE_METERS[2] ?? NaN, 1);
    expect(krd.extensions?.course).toEqual({ name: "Planned loop" });
  });

  it("should join the segments of a track in file order with distance continuing across the join", async () => {
    // Arrange
    const file = gpx(
      trk(trkseg(trkptAt(0), trkptAt(1)), trkseg(trkptAt(2), trkptAt(THIRD)))
    );

    // Act
    const track = await read(file);

    // Assert
    expect(track.map((point) => point.lat)).toEqual(
      LINE_LAT.slice(0, FOUR_POINTS)
    );
    track.forEach((point, i) => {
      expect(point.distance).toBeCloseTo(LINE_METERS[i] ?? NaN, 1);
    });
  });

  it("should join several tracks in file order with distance continuing across the join", async () => {
    // Arrange
    const file = gpx(
      trk(trkseg(trkptAt(0), trkptAt(1))) + trk(trkseg(trkptAt(1), trkptAt(2)))
    );
    const order = [0, 1, 1, 2];

    // Act
    const track = await read(file);

    // Assert
    expect(track.map((point) => point.lat)).toEqual(
      order.map((step) => LINE_LAT[step])
    );
    track.forEach((point, i) => {
      expect(point.distance).toBeCloseTo(LINE_METERS[order[i] ?? 0] ?? NaN, 1);
    });
  });

  it("should read a file without altitude into points that omit altitude", async () => {
    // Arrange
    const file = gpx(trk(trkseg(trkptAt(0), trkptAt(1))));

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track).toHaveLength(2);
    krd.track?.forEach((point) => expect(point).not.toHaveProperty("altitude"));
    expect(krdSchema.safeParse(krd).success).toBe(true);
  });

  it.each([
    ["empty", "<ele></ele>"],
    ["not a number", "<ele>unknown</ele>"],
  ])(
    "should omit the altitude of a point whose elevation is %s",
    async (_kind, ele) => {
      // Arrange
      const file = gpx(
        trk(trkseg(trkptAt(0, ele), trkptAt(1, `<ele>${HIGH}</ele>`)))
      );

      // Act
      const track = await read(file);

      // Assert
      expect(track[0]).not.toHaveProperty("altitude");
      expect(track[1]?.altitude).toBe(HIGH);
    }
  );

  it("should measure a step across the antimeridian the short way round", async () => {
    // Arrange
    const twoThousandthsOfADegreeOnTheEquator = 222.39;
    const [justWest, justEast] = ["179.999", "-179.999"];
    const file = gpx(trk(trkseg(trkpt("0", justWest), trkpt("0", justEast))));

    // Act
    const track = await read(file);

    // Assert
    expect(track[1]?.distance).toBeCloseTo(
      twoThousandthsOfADegreeOnTheEquator,
      1
    );
  });

  it("should report how many joins jump over 200 m and still read the file", async () => {
    // Arrange
    const logger = warningLogger();
    const file = gpx(
      trk(
        trkseg(trkptAt(0), trkptAt(1)),
        trkseg(trkptAt(AFTER_FIRST_GAP), trkptAt(BEFORE_SECOND_GAP))
      ) + trk(trkseg(trkptAt(AFTER_SECOND_GAP), trkptAt(LINE_END)))
    );

    // Act
    const krd = await fromText(file, createGpxReader(logger));

    // Assert
    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith(
      "GPX parts joined across jumps over 200 m",
      { jumps: 2 }
    );
    expect(krd.track).toHaveLength(SIX_POINTS);
    expect(krd.track?.at(-1)?.distance).toBeCloseTo(
      LINE_METERS[LINE_END] ?? NaN,
      0
    );
  });

  it("should not report a jump when the joined parts are 200 m apart or less", async () => {
    // Arrange
    const logger = warningLogger();
    const file = gpx(
      trk(trkseg(trkptAt(0), trkptAt(1)), trkseg(trkptAt(2), trkptAt(THIRD)))
    );

    // Act
    await fromText(file, createGpxReader(logger));

    // Assert
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("should not count the steps inside one segment as jumps", async () => {
    // Arrange
    const logger = warningLogger();
    const file = gpx(trk(trkseg(trkptAt(0), trkptAt(LINE_END))));

    // Act
    await fromText(file, createGpxReader(logger));

    // Assert
    expect(logger.warn).not.toHaveBeenCalled();
  });
});

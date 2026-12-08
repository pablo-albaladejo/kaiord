import { fromText, GpxParsingError } from "@kaiord/core";
import { createMockLogger } from "@kaiord/core/test-utils";
import { describe, expect, it } from "vitest";

import {
  gpx,
  rte,
  rtept,
  rteptAt,
  trk,
  trkpt,
  trkptAt,
  trkseg,
} from "../test-utils/build-gpx";
import { MAX_GPX_CHARACTERS, MAX_GPX_POINTS } from "./gpx-limits";
import { createGpxReader } from "./gpx-reader";

const reader = createGpxReader(createMockLogger());

const rejection = async (text: string): Promise<unknown> =>
  fromText(text, reader).then(
    () => undefined,
    (error: unknown) => error
  );

describe("GPX reader: files it refuses", () => {
  it.each([
    ["plain text", "just some words"],
    ["an empty text", ""],
    ["JSON", `{"gpx": {"trk": []}}`],
    [
      "another XML format",
      `<TrainingCenterDatabase><Courses/></TrainingCenterDatabase>`,
    ],
    ["XML that never closes", `<gpx version="1.1"><!-- unfinished`],
    [
      "XML whose closing tags do not match",
      `<gpx version="1.1"><trk><trkseg>${trkptAt(0)}${trkptAt(1)}</wrong></trk></gpx>`,
    ],
    [
      "XML that closes an element it never opened",
      `<gpx version="1.1">${trk(trkseg(trkptAt(0), trkptAt(1)))}</gpx></trk>`,
    ],
    [
      "XML with a tag left open",
      `<gpx version="1.1"><trk><trkseg>${trkptAt(0)}${trkptAt(1)}</trk></gpx>`,
    ],
  ])(
    "should reject %s as not being GPX with a typed parsing error",
    async (_kind, text) => {
      // Arrange

      // Act
      const error = await rejection(text);

      // Assert
      expect(error).toBeInstanceOf(GpxParsingError);
      expect(error).toMatchObject({
        name: "GpxParsingError",
        reason: "not_gpx",
      });
    }
  );

  it("should keep the parser's failure as the cause of a not-GPX rejection", async () => {
    // Arrange
    const text = `<gpx version="1.1"><!-- unfinished`;

    // Act
    const error = await rejection(text);

    // Assert
    expect((error as GpxParsingError).cause).toBeInstanceOf(Error);
  });

  it("should say which closing tag is out of place in the cause of the rejection", async () => {
    // Arrange
    const text = `<gpx version="1.1"><trk><trkseg>${trkptAt(0)}${trkptAt(1)}</wrong></trk></gpx>`;

    // Act
    const error = await rejection(text);

    // Assert
    expect((error as GpxParsingError).cause).toMatchObject({
      message: "</wrong> closes <trkseg>",
    });
  });

  it.each([
    ["no point", gpx("")],
    ["no point in a self-closed root", `<gpx version="1.1"/>`],
    ["one track point", gpx(trk(trkseg(trkptAt(0))))],
    ["one route point", gpx(rte(rteptAt(0)))],
  ])(
    "should reject a file with %s, saying a course needs at least two",
    async (_kind, text) => {
      // Arrange

      // Act
      const error = await rejection(text);

      // Assert
      expect(error).toBeInstanceOf(GpxParsingError);
      expect(error).toMatchObject({ reason: "too_few_points" });
      expect((error as Error).message).toMatch(
        /a course needs at least two points/
      );
    }
  );

  it.each([
    [
      "latitude",
      trkpt("90.5", "-3"),
      /point 2 has latitude 90\.5, outside -90 to 90/,
    ],
    [
      "latitude",
      trkpt("-91", "-3"),
      /point 2 has latitude -91, outside -90 to 90/,
    ],
    [
      "longitude",
      trkpt("40", "180.1"),
      /point 2 has longitude 180\.1, outside -180 to 180/,
    ],
    [
      "longitude",
      trkpt("40", "-200"),
      /point 2 has longitude -200, outside -180 to 180/,
    ],
  ])(
    "should reject an out-of-range coordinate naming the %s",
    async (_name, bad, message) => {
      // Arrange
      const file = gpx(trk(trkseg(trkptAt(0), bad, trkptAt(2))));

      // Act
      const error = await rejection(file);

      // Assert
      expect(error).toBeInstanceOf(GpxParsingError);
      expect(error).toMatchObject({ reason: "coordinate_out_of_range" });
      expect((error as Error).message).toMatch(message);
    }
  );

  it.each([
    [
      "latitude that is not a number",
      trkpt("north", "-3"),
      /point 2 has latitude "north", which is not a number/,
    ],
    [
      "longitude that is empty",
      trkpt("40", ""),
      /point 2 has longitude "", which is not a number/,
    ],
    ["missing latitude", `<trkpt lon="-3"></trkpt>`, /point 2 has no latitude/],
    ["missing longitude", `<trkpt lat="40"/>`, /point 2 has no longitude/],
  ])(
    "should reject a %s as an invalid coordinate, not one out of range",
    async (_name, bad, message) => {
      // Arrange
      const file = gpx(trk(trkseg(trkptAt(0), bad, trkptAt(2))));

      // Act
      const error = await rejection(file);

      // Assert
      expect(error).toBeInstanceOf(GpxParsingError);
      expect(error).toMatchObject({ reason: "invalid_coordinate" });
      expect((error as Error).message).toMatch(message);
    }
  );

  it("should accept coordinates on the edge of the range", async () => {
    // Arrange
    const file = gpx(trk(trkseg(trkpt("-90", "-180"), trkpt("90", "180"))));

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track?.map(({ lat, lon }) => `${lat} ${lon}`)).toEqual([
      "-90 -180",
      "90 180",
    ]);
  });

  it("should reject a file whose points all coincide, as its length is zero", async () => {
    // Arrange
    const file = gpx(trk(trkseg(trkptAt(0), trkptAt(0)), trkseg(trkptAt(0))));

    // Act
    const error = await rejection(file);

    // Assert
    expect(error).toBeInstanceOf(GpxParsingError);
    expect(error).toMatchObject({ reason: "zero_length" });
  });

  it("should reject input above the size limit before reading it as XML", async () => {
    // Arrange
    const notEvenXml = "x".repeat(MAX_GPX_CHARACTERS + 1);

    // Act
    const error = await rejection(notEvenXml);

    // Assert
    expect(error).toBeInstanceOf(GpxParsingError);
    expect(error).toMatchObject({ reason: "too_large" });
  });

  it("should reject input above the point limit before its points are parsed", async () => {
    // Arrange
    const unparseablePoint = trkpt("999", "999");
    const file = gpx(trk(trkseg(unparseablePoint.repeat(MAX_GPX_POINTS + 1))));

    // Act
    const error = await rejection(file);

    // Assert
    expect(error).toBeInstanceOf(GpxParsingError);
    expect(error).toMatchObject({ reason: "too_many_points" });
  });

  it("should count route points against the point limit", async () => {
    // Arrange
    const file = gpx(rte(rtept("999", "999").repeat(MAX_GPX_POINTS + 1)));

    // Act
    const error = await rejection(file);

    // Assert
    expect(error).toMatchObject({ reason: "too_many_points" });
  });
});

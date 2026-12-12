import { fromText } from "@kaiord/core";
import { createMockLogger } from "@kaiord/core/test-utils";
import { describe, expect, it, vi } from "vitest";

import {
  gpx,
  rte,
  rteptAt,
  trk,
  trkptAt,
  trkseg,
  wptAt,
} from "../test-utils/build-gpx";
import { loadGpxFixture } from "../test-utils/load-gpx-fixture";
import { createGpxReader } from "./gpx-reader";

const A = trkptAt(0);
const B = trkptAt(1);
const PATH = trk(trkseg(A, B));
const ROUTE = [rteptAt(0), rteptAt(1)];
const TIME = "<time>2026-01-15T10:00:00Z</time>";
const EXT = "<extensions><hr>140</hr></extensions>";

const WARNING = {
  waypoints: "Lossy conversion: GPX waypoints are not carried into the course",
  point_times:
    "Lossy conversion: GPX per-point times are not carried into the course",
  metadata:
    "Lossy conversion: GPX descriptions and metadata beyond the name are not carried into the course",
  extensions:
    "Lossy conversion: GPX extensions are not carried into the course",
  route:
    "Lossy conversion: GPX routes beside a track are not carried into the course",
  unreadable_elevation:
    "Lossy conversion: GPX elevations that are not a number are not carried into the course",
  other_names:
    "Lossy conversion: GPX track and route names other than the course name are not carried into the course",
  unreadable_time:
    "Lossy conversion: GPX metadata times that cannot be read are not carried into the course",
};

const warningsFor = async (file: string): Promise<unknown[][]> => {
  const logger = { ...createMockLogger(), warn: vi.fn() };
  await fromText(file, createGpxReader(logger));
  return logger.warn.mock.calls;
};

describe("GPX reader: what it leaves behind", () => {
  it.each([
    ["waypoints", gpx(wptAt(0) + wptAt(1) + wptAt(2) + PATH)],
    [
      "point_times",
      gpx(trk(trkseg(trkptAt(0, TIME), trkptAt(1, TIME), trkptAt(2, TIME)))),
    ],
    ["point_times", gpx(rte(rteptAt(0, TIME), rteptAt(1)))],
    [
      "metadata",
      gpx(`<metadata><name>Loop</name><desc>A loop</desc></metadata>${PATH}`),
    ],
    [
      "metadata",
      gpx(
        `<metadata><author><name>Someone</name></author><keywords>a, b</keywords></metadata>${PATH}`
      ),
    ],
    [
      "metadata",
      gpx(
        trk(
          "<name>Loop</name><desc>A loop</desc><type>cycling</type>",
          trkseg(A, B)
        )
      ),
    ],
    ["metadata", gpx(rte("<cmt>Planned</cmt>", ...ROUTE))],
    [
      "metadata",
      gpx(trk(trkseg(trkptAt(0, "<name>Summit</name><sym>Flag</sym>"), B))),
    ],
    ["extensions", gpx(`<extensions><planner>x</planner></extensions>${PATH}`)],
    [
      "extensions",
      gpx(`<metadata><extensions><a>1</a></extensions></metadata>${PATH}`),
    ],
    [
      "extensions",
      gpx(trk("<extensions><color>red</color></extensions>", trkseg(A, B))),
    ],
    ["extensions", gpx(trk(trkseg(trkptAt(0, EXT), trkptAt(1, EXT))))],
    [
      "extensions",
      gpx(trk(`<trkseg>${A}${B}<extensions><a>1</a></extensions></trkseg>`)),
    ],
    ["extensions", gpx(rte(rteptAt(0, EXT), rteptAt(1)))],
    ["route", gpx(PATH + rte(...ROUTE))],
    ["route", gpx(rte(...ROUTE) + PATH + rte(...ROUTE))],
    [
      "unreadable_elevation",
      gpx(
        trk(trkseg(trkptAt(0, "<ele></ele>"), trkptAt(1, "<ele>high</ele>")))
      ),
    ],
    ["unreadable_elevation", gpx(rte(rteptAt(0, "<ele/>"), rteptAt(1)))],
    [
      "other_names",
      gpx(
        `<metadata><name>Loop</name></metadata>${trk("<name>Morning</name>", trkseg(A, B))}`
      ),
    ],
    [
      "other_names",
      gpx(
        trk("<name>One</name>", trkseg(A, B)) +
          trk("<name>Two</name>", trkseg(B, trkptAt(2)))
      ),
    ],
    [
      "unreadable_time",
      gpx(`<metadata><time>last Tuesday</time></metadata>${PATH}`),
    ],
  ] as const)(
    "should report dropped %s once as a lossy conversion and nothing else",
    async (kind, file) => {
      // Arrange

      // Act
      const warnings = await warningsFor(file);

      // Assert
      expect(warnings).toEqual([[WARNING[kind], { kind }]]);
    }
  );

  it("should report each kind once when a file has all of them many times over", async () => {
    // Arrange
    const noisy = TIME + EXT;
    const file = gpx(
      `<metadata><name>Loop</name><desc>A loop</desc><extensions><a>1</a></extensions></metadata>` +
        wptAt(0) +
        wptAt(1) +
        trk(
          "<desc>Again</desc>",
          trkseg(trkptAt(0, noisy), trkptAt(1, noisy), trkptAt(2, noisy))
        )
    );

    // Act
    const warnings = await warningsFor(file);

    // Assert
    expect(warnings).toEqual([
      [WARNING.waypoints, { kind: "waypoints" }],
      [WARNING.point_times, { kind: "point_times" }],
      [WARNING.metadata, { kind: "metadata" }],
      [WARNING.extensions, { kind: "extensions" }],
    ]);
  });

  it("should warn about nothing when the file has only what a course carries", async () => {
    // Arrange
    const file = loadGpxFixture("TrackWithAltitude.gpx");

    // Act
    const warnings = await warningsFor(file);

    // Assert
    expect(warnings).toEqual([]);
  });

  it("should warn about nothing when the track repeats the name of the file", async () => {
    // Arrange
    const file = gpx(
      `<metadata><name>Loop</name></metadata>${trk("<name>Loop</name>", trkseg(A, B))}`
    );

    // Act
    const warnings = await warningsFor(file);

    // Assert
    expect(warnings).toEqual([]);
  });

  it("should warn about nothing when the file states its time with an offset", async () => {
    // Arrange
    const file = gpx(
      `<metadata><time>2024-05-01T10:00:00+02:00</time></metadata>${PATH}`
    );

    // Act
    const warnings = await warningsFor(file);

    // Assert
    expect(warnings).toEqual([]);
  });

  it("should warn about nothing for a bare route with a name", async () => {
    // Arrange
    const file = gpx(rte("<name>Loop</name>", ...ROUTE));

    // Act
    const warnings = await warningsFor(file);

    // Assert
    expect(warnings).toEqual([]);
  });
});

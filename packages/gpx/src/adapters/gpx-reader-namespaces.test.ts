import { fromText } from "@kaiord/core";
import { createMockLogger } from "@kaiord/core/test-utils";
import { describe, expect, it } from "vitest";

import {
  gpx,
  LINE_LAT,
  LINE_LON,
  trk,
  trkptAt,
  trkseg,
} from "../test-utils/build-gpx";
import { createGpxReader } from "./gpx-reader";

const reader = createGpxReader(createMockLogger());
const GPX_NAMESPACE = "http://www.topografix.com/GPX/1/1";
const ALTITUDE = 600;

/** A GPX document whose every element carries the prefix `prefix`. */
const prefixedGpx = (prefix: string, body: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<${prefix}:gpx version="1.1" creator="kaiord-synthetic-fixture" xmlns:${prefix}="${GPX_NAMESPACE}">${body}</${prefix}:gpx>`;

describe("GPX reader: XML namespaces and declarations", () => {
  it("should read a document whose GPX elements carry a namespace prefix", async () => {
    // Arrange
    const file = prefixedGpx(
      "g",
      `<g:metadata><g:name>Prefixed loop</g:name></g:metadata>
      <g:trk><g:trkseg>
        <g:trkpt lat="${LINE_LAT[0]}" lon="${LINE_LON}"><g:ele>${ALTITUDE}</g:ele></g:trkpt>
        <g:trkpt lat="${LINE_LAT[1]}" lon="${LINE_LON}"/>
      </g:trkseg></g:trk>`
    );

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(
      krd.track?.map(({ lat, lon, altitude }) => [lat, lon, altitude])
    ).toEqual([
      [LINE_LAT[0], LINE_LON, ALTITUDE],
      [LINE_LAT[1], LINE_LON, undefined],
    ]);
    expect(krd.extensions?.course).toEqual({ name: "Prefixed loop" });
  });

  it("should read a prefixed document with no track from its route points", async () => {
    // Arrange
    const file = prefixedGpx(
      "gpx11",
      `<gpx11:rte>
        <gpx11:rtept lat="${LINE_LAT[0]}" lon="${LINE_LON}"/>
        <gpx11:rtept lat="${LINE_LAT[1]}" lon="${LINE_LON}"/>
        <gpx11:rtept lat="${LINE_LAT[2]}" lon="${LINE_LON}"/>
      </gpx11:rte>`
    );

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track?.map(({ lat }) => lat)).toEqual([
      LINE_LAT[0],
      LINE_LAT[1],
      LINE_LAT[2],
    ]);
  });

  it("should not read a track of another namespace as the path of the course", async () => {
    // Arrange
    const foreign = `<x:trk xmlns:x="urn:example:not-gpx"><x:trkseg><x:trkpt lat="1" lon="1"/><x:trkpt lat="2" lon="2"/></x:trkseg></x:trk>`;
    const file = gpx(foreign + trk(trkseg(trkptAt(0), trkptAt(1))));

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track?.map(({ lat }) => lat)).toEqual([
      LINE_LAT[0],
      LINE_LAT[1],
    ]);
  });

  it("should read a file with a document type declaration, whose quoted tags are not the path", async () => {
    // Arrange
    const declaration = `<!DOCTYPE gpx [
      <!-- it's not a path: <trk><trkseg><trkpt lat="1" lon="1"/> -->
      <!ENTITY quoted "<gpx><trk><trkseg><trkpt lat='2' lon='2'/>">
    ]>`;
    const path = trk(trkseg(trkptAt(0), trkptAt(1)));
    const file = `<?xml version="1.0"?>${declaration}<gpx version="1.1">${path}</gpx>`;

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track?.map(({ lat }) => lat)).toEqual([
      LINE_LAT[0],
      LINE_LAT[1],
    ]);
  });

  it.each([
    ["a tag", `<gpx version="1.1" creator="never closed`],
    ["a document type declaration", `<!DOCTYPE gpx [ <!ENTITY a "b"> `],
    ["a quoted value in a document type declaration", `<!DOCTYPE gpx "never`],
    ["a comment in a document type declaration", `<!DOCTYPE gpx [ <!-- never`],
  ])(
    "should reject a text that ends inside %s as not GPX",
    async (_where, text) => {
      // Arrange

      // Act
      const reason = await fromText(text, reader).then(
        () => undefined,
        (error: { reason?: unknown }) => error.reason
      );

      // Assert
      expect(reason).toBe("not_gpx");
    }
  );
});

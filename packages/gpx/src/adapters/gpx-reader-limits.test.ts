import { fromText } from "@kaiord/core";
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
import { MAX_GPX_POINTS } from "./gpx-limits";
import { createGpxReader } from "./gpx-reader";

const reader = createGpxReader(createMockLogger());
const OVER_THE_LIMIT = MAX_GPX_POINTS + 1;
const PATH = trk(trkseg(trkptAt(0), trkptAt(1)));

const reasonOf = async (text: string): Promise<unknown> =>
  fromText(text, reader).then(
    () => undefined,
    (error: { reason?: unknown }) => error.reason
  );

describe("GPX reader: which points count against the limit", () => {
  it("should not count the route points of a file read from its track", async () => {
    // Arrange
    const file = gpx(PATH + rte(rtept("40", "-3").repeat(OVER_THE_LIMIT)));

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track).toHaveLength(2);
  });

  it("should not count points that are commented out", async () => {
    // Arrange
    const commented = `<!-- ${trkpt("40", "-3").repeat(OVER_THE_LIMIT)} -->`;
    const file = gpx(commented + PATH);

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track).toHaveLength(2);
  });

  it("should not count points quoted inside character data", async () => {
    // Arrange
    const quoted = `<metadata><desc><![CDATA[${"<trkpt ".repeat(OVER_THE_LIMIT)}]]></desc></metadata>`;
    const file = gpx(quoted + PATH);

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track).toHaveLength(2);
  });

  it("should still refuse too many track points when the file also has a comment", async () => {
    // Arrange
    const unparseablePoint = trkpt("999", "999");
    const file = gpx(
      `<!-- a note -->${trk(trkseg(unparseablePoint.repeat(OVER_THE_LIMIT)))}`
    );

    // Act
    const reason = await reasonOf(file);

    // Assert
    expect(reason).toBe("too_many_points");
  });

  it("should refuse too many route points when a track point sits outside any segment", async () => {
    // Arrange
    const stray = trk(trkptAt(0));
    const file = gpx(stray + rte(rtept("40", "-3").repeat(OVER_THE_LIMIT)));

    // Act
    const reason = await reasonOf(file);

    // Assert
    expect(reason).toBe("too_many_points");
  });

  it("should not count track points that sit outside any track segment", async () => {
    // Arrange
    const unparseablePoint = trkpt("999", "999");
    const notPath = `<extensions>${unparseablePoint.repeat(OVER_THE_LIMIT)}</extensions>`;
    const file = gpx(rte(rteptAt(0), rteptAt(1)) + notPath);

    // Act
    const krd = await fromText(file, reader);

    // Assert
    expect(krd.track).toHaveLength(2);
  });

  it("should refuse too many route points before the XML is parsed, whatever stray track point the file has", async () => {
    // Arrange
    const stray = trk(trkptAt(0));
    const routes = rte(rtept("40", "-3").repeat(OVER_THE_LIMIT));
    const neverParses = `<gpx version="1.1">${stray}${routes}<!-- unfinished`;

    // Act
    const reason = await reasonOf(neverParses);

    // Assert
    expect(reason).toBe("too_many_points");
  });

  it("should count namespace-prefixed points before the XML is parsed", async () => {
    // Arrange
    const point = `<g:trkpt lat="40" lon="-3"/>`;
    const points = point.repeat(OVER_THE_LIMIT);
    const neverParses = `<g:gpx xmlns:g="http://www.topografix.com/GPX/1/1"><g:trk><g:trkseg>${points}<!-- unfinished`;

    // Act
    const reason = await reasonOf(neverParses);

    // Assert
    expect(reason).toBe("too_many_points");
  });

  it("should refuse too many points that a stray quote in the document type declaration hides from the scan of the text", async () => {
    // Arrange
    const unparseablePoint = trkpt("999", "999");
    const hidden = trk(trkseg(unparseablePoint.repeat(OVER_THE_LIMIT)));
    const file = `<!DOCTYPE gpx [ ' ]><gpx version="1.1">${hidden}</gpx>`;

    // Act
    const reason = await reasonOf(file);

    // Assert
    expect(reason).toBe("too_many_points");
  });
});

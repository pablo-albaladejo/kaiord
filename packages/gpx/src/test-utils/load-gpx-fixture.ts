import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { KRDTrack } from "@kaiord/core";

const GPX_FIXTURES = join(__dirname, "../../../../test-fixtures/gpx");

const read = (filename: string): string =>
  readFileSync(join(GPX_FIXTURES, filename), "utf-8");

export const loadGpxFixture = (filename: string): string => read(filename);

/** The track a fixture is expected to become, worked out by hand. */
export const loadExpectedTrack = (filename: string): KRDTrack =>
  (JSON.parse(read(filename)) as { track: KRDTrack }).track;

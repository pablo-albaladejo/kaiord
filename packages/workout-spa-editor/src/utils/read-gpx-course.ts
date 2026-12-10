import type { KRD } from "@kaiord/core";
import { fromText } from "@kaiord/core";

/** Reads the text of a GPX file into a KRD course, in the browser. */
export const readGpxCourse = async (text: string): Promise<KRD> => {
  const { gpxReader } = await import("@kaiord/gpx");
  return fromText(text, gpxReader);
};

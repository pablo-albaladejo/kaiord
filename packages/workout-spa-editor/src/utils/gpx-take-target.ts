import type { KRD } from "@kaiord/core";

import type { TakeTarget } from "../application/take/take";

export const GPX_MIME_TYPE = "application/gpx+xml";

/**
 * Whether an Activity has a track to Export to GPX: a recorded activity
 * with at least one positioned sample. Read without loading the writer.
 */
export const hasActivityTrack = (krd: KRD | null | undefined): boolean =>
  krd?.type === "recorded_activity" &&
  (krd.records ?? []).some((record) => record.position !== undefined);

/** The GPX Take target, loaded on demand with its writer. */
export const gpxTakeTarget = async (): Promise<TakeTarget> => {
  const { gpxWriter, gpxLossReporter } = await import("@kaiord/gpx");
  const encoder = new TextEncoder();
  return {
    write: async (krd) => encoder.encode(await gpxWriter(krd)),
    reportLosses: gpxLossReporter,
  };
};

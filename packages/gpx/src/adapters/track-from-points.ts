import type { KRDTrack, KRDTrackPoint } from "@kaiord/core";

import type { GpxPoint } from "./gpx-document";
import { haversineMeters } from "./haversine";

/** Adds to each point the meters travelled from the first one. */
export const convertGpxPointsToTrack = (points: GpxPoint[]): KRDTrack => {
  const track: KRDTrackPoint[] = [];
  let distance = 0;
  points.forEach((point, i) => {
    const before = points[i - 1];
    if (before) distance += haversineMeters(before, point);
    track.push({ ...point, distance });
  });
  return track;
};

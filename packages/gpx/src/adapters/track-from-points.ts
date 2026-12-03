import type { KRDTrack } from "@kaiord/core";
import { greatCircleDistance } from "@kaiord/core";

import type { GpxPoint } from "./gpx-point";

export const JUMP_METERS = 200;

export type JoinedTrack = { track: KRDTrack; jumps: number };

/**
 * Joins the parts into one path and adds to each point the meters travelled
 * from the first one. The straight line between two parts counts as distance;
 * `jumps` is how many of those lines are longer than {@link JUMP_METERS}.
 */
export const convertGpxPartsToTrack = (parts: GpxPoint[][]): JoinedTrack => {
  const track: KRDTrack = [];
  let distance = 0;
  let jumps = 0;
  let before: GpxPoint | undefined;
  for (const part of parts) {
    part.forEach((point, i) => {
      const step = before ? greatCircleDistance(before, point) : 0;
      if (i === 0 && step > JUMP_METERS) jumps += 1;
      distance += step;
      track.push({ ...point, distance });
      before = point;
    });
  }
  return { track, jumps };
};

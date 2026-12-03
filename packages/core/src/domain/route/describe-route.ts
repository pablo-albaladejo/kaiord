import type { KRD, KRDTrack } from "../schemas/krd";
import { createRouteDescriptionError } from "../types/errors";
import { altitudeProfileOf } from "./altitude-profile";
import { greatCircleDistance } from "./great-circle-distance";
import type { RouteDescription } from "./route-description";
import { routeReliefOf } from "./route-relief";
import { stretchesOf } from "./route-stretches";
import { LOOP_CLOSURE_M } from "./route-thresholds";

const trackOf = (krd: KRD): KRDTrack => {
  if (krd.type !== "course") throw createRouteDescriptionError("not_a_course");
  if (!krd.track) throw createRouteDescriptionError("missing_track");
  return krd.track;
};

/**
 * Describes a Route from its KRD course alone: how long it is, whether it
 * is a loop, how much it climbs, and its Stretches: the climbs, descents
 * and gentle grades along it. Pure: no I/O, no network, no clock.
 *
 * Relief is `known` only when the track carries enough altitude to speak
 * for the whole Route; otherwise it is `unknown`, carries no figure, and
 * the Route has no Stretches.
 *
 * @throws {RouteDescriptionError} when the KRD is not a course, has no
 * `track`, or its total distance is zero.
 *
 * @example
 * ```typescript
 * import { describeRoute } from '@kaiord/core';
 *
 * const { distance, shape, relief } = describeRoute(course);
 * if (relief.status === 'known') console.log(relief.gain, relief.class);
 * ```
 */
export const describeRoute = (krd: KRD): RouteDescription => {
  const track = trackOf(krd);
  const first = track[0];
  const last = track[track.length - 1];
  const distance = first && last ? last.distance - first.distance : 0;
  if (!first || !last || distance <= 0) {
    throw createRouteDescriptionError("zero_distance");
  }
  const closure = greatCircleDistance(first, last);
  const profile = altitudeProfileOf(track);
  return {
    distance,
    shape: closure <= LOOP_CLOSURE_M ? "loop" : "point_to_point",
    relief: routeReliefOf(profile, distance),
    stretches: stretchesOf(profile),
  };
};

import type { KRD, KRDTrack } from "../schemas/krd";
import { createRouteDescriptionError } from "../types/errors";
import { altitudeProfileOf } from "./altitude-profile";
import { greatCircleDistance } from "./great-circle-distance";
import type { RouteDescription } from "./route-description";
import { routeReliefOf } from "./route-relief";
import { stretchesOf } from "./route-stretches";
import { LOOP_CLOSURE_M, MAX_ROUTE_LENGTH_M } from "./route-thresholds";
import { TERRAIN_TRAIT_LIST_VERSION } from "./terrain-trait";
import { terrainTraitsOf } from "./terrain-traits";
import { countTightTurns } from "./tight-turns";

const trackOf = (krd: KRD): KRDTrack => {
  if (krd.type !== "course") throw createRouteDescriptionError("not_a_course");
  if (!krd.track) throw createRouteDescriptionError("missing_track");
  return krd.track;
};

/**
 * Describes a Route from its KRD course alone: how long it is, whether it
 * is a loop, how much it climbs, its Stretches (the climbs, descents and
 * gentle grades along it) and its Terrain traits. Pure: no I/O, no network,
 * no clock.
 *
 * Relief is `known` only when the track carries enough altitude to speak
 * for the whole Route; otherwise it is `unknown`, carries no figure, and
 * the Route has no Stretches.
 *
 * `traits` holds identifiers from the closed list `TERRAIN_TRAIT_IDS`, and
 * `traitListVersion` says which version of that list they come from. Tight
 * turns are counted from the path alone, so they are reported even when
 * relief is unknown.
 *
 * @throws {RouteDescriptionError} when the KRD is not a course, has no
 * `track`, its total distance is zero, or it is longer than
 * `MAX_ROUTE_LENGTH_M`.
 *
 * @example
 * ```typescript
 * import { describeRoute } from '@kaiord/core';
 *
 * const { distance, shape, relief, traits } = describeRoute(course);
 * if (relief.status === 'known') console.log(relief.gain, relief.class);
 * const turns = traits.find(({ id }) => id === 'tight_turns')?.measure ?? 0;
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
  if (distance > MAX_ROUTE_LENGTH_M) {
    throw createRouteDescriptionError("too_long");
  }
  const closure = greatCircleDistance(first, last);
  const profile = altitudeProfileOf(track);
  const relief = routeReliefOf(profile, distance);
  const stretches = stretchesOf(profile);
  return {
    distance,
    shape: closure <= LOOP_CLOSURE_M ? "loop" : "point_to_point",
    relief,
    stretches,
    traits: terrainTraitsOf(relief, stretches, countTightTurns(track)),
    traitListVersion: TERRAIN_TRAIT_LIST_VERSION,
  };
};

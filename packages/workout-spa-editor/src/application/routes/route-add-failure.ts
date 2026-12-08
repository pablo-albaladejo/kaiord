/**
 * Why a file could not be added as a Route, in the terms the athlete is
 * told. The GPX reader and the Route description each throw an error
 * carrying a `reason`; several of those read the same to the athlete and
 * are folded here. The reason is read off the error by its shape, so the
 * code that throws stays out of first load.
 */

export const ROUTE_ADD_FAILURES = [
  "not_gpx",
  "too_large",
  "too_many_points",
  "too_few_points",
  "bad_position",
  "no_length",
  "too_long",
  "unreadable",
] as const;

export type RouteAddFailure = (typeof ROUTE_ADD_FAILURES)[number];

const BY_REASON = new Map<unknown, RouteAddFailure>([
  ["not_gpx", "not_gpx"],
  ["too_large", "too_large"],
  ["too_many_points", "too_many_points"],
  ["too_few_points", "too_few_points"],
  ["invalid_coordinate", "bad_position"],
  ["coordinate_out_of_range", "bad_position"],
  ["zero_length", "no_length"],
  ["zero_distance", "no_length"],
  ["too_long", "too_long"],
]);

export const routeAddFailureOf = (error: unknown): RouteAddFailure => {
  const reason =
    error instanceof Error ? (error as { reason?: unknown }).reason : undefined;
  return BY_REASON.get(reason) ?? "unreadable";
};

import { MAX_ROUTE_LENGTH_M } from "../route/route-thresholds";

/** Why a KRD could not be described as a Route. */
export type RouteDescriptionRejection =
  "not_a_course" | "missing_track" | "zero_distance" | "too_long";

const MESSAGES: Record<RouteDescriptionRejection, string> = {
  not_a_course: "Only a KRD of type course can be described as a Route.",
  missing_track: "The course has no track, so there is no path to describe.",
  zero_distance: "The course has a total distance of zero.",
  too_long: `The course is longer than ${MAX_ROUTE_LENGTH_M} m, the longest Route that is described.`,
};

/**
 * Error thrown by `describeRoute` when the KRD it is given is not a Route
 * that can be described. `reason` says which rule failed.
 *
 * @example
 * ```typescript
 * import { describeRoute, RouteDescriptionError } from '@kaiord/core';
 *
 * try {
 *   describeRoute(krd);
 * } catch (error) {
 *   if (error instanceof RouteDescriptionError) {
 *     console.log(error.reason); // "missing_track"
 *   }
 * }
 * ```
 */
export class RouteDescriptionError extends Error {
  public override readonly name = "RouteDescriptionError";

  constructor(public readonly reason: RouteDescriptionRejection) {
    super(MESSAGES[reason]);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, RouteDescriptionError);
    }
  }
}

/**
 * Factory function to create a RouteDescriptionError.
 *
 * @param reason - The rule the KRD failed.
 */
export const createRouteDescriptionError = (
  reason: RouteDescriptionRejection
): RouteDescriptionError => new RouteDescriptionError(reason);

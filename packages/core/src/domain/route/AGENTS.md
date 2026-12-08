<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-12-03 | Updated: 2026-12-03 -->

# route

## Purpose

`describeRoute(krd)`: a KRD course in, the Route's distance, shape, relief, Stretches and Terrain traits out. Pure: no I/O, no network, no clock. Vocabulary is the project glossary's: Route, Stretch, Terrain trait. Do not say segment or tag for these.

## Key Files

| File                                                                                                                                              | Description                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `describe-route.ts`                                                                                                                               | `describeRoute`: the only entry point. Throws `RouteDescriptionError` (`not_a_course`, `missing_track`, `zero_distance`, `too_long`).       |
| `route-description.ts`                                                                                                                            | `routeDescriptionSchema`, `routeReliefSchema`, `routeShapeSchema` and their types.                                                          |
| `route-thresholds.ts`                                                                                                                             | Every number that decides how a Route is described, `MAX_ROUTE_LENGTH_M` included.                                                          |
| `stretch-thresholds.ts`                                                                                                                           | Every number that decides what a Stretch is.                                                                                                |
| `position.ts`                                                                                                                                     | `Position`, `toRadians`, `wrapDegrees`: the one declaration of each.                                                                        |
| `great-circle-distance.ts`                                                                                                                        | `greatCircleDistance`: the one distance function of the SDK, exported from `@kaiord/core` and used by `@kaiord/gpx` for `track[].distance`. |
| `heading.ts`                                                                                                                                      | `headingBetween`, `headingChange`: flat-map headings between neighbouring points.                                                           |
| `path-bends.ts`                                                                                                                                   | `bendsOf`: where the path changes heading and by how much, with every point kept.                                                           |
| `tight-turns.ts`                                                                                                                                  | `countTightTurns`: from the path alone, so it needs no altitude.                                                                            |
| `altitude-profile.ts`                                                                                                                             | The altitude profile resampled every 25 m, or `undefined` when relief is unknown.                                                           |
| `elevation-change.ts`, `route-relief.ts`, `relief-class.ts`                                                                                       | Gain, loss, gain per kilometre and the relief class.                                                                                        |
| `route-stretch.ts`, `route-stretches.ts`, `stretch-rules.ts`, `stretch-runs.ts`, `stretch-run-ends.ts`, `gradient-band.ts`, `profile-gradient.ts` | Stretches: found on the altitude profile, in Route order, never overlapping.                                                                |
| `terrain-trait.ts`, `terrain-traits.ts`                                                                                                           | The closed Terrain trait list, its version, and the traits of a Route.                                                                      |
| `describe-route.test.ts`                                                                                                                          | The suite. Everything here is tested through `describeRoute`.                                                                               |

## For AI Agents

### Working In This Directory

- **A new number goes in `route-thresholds.ts`**, or in `stretch-thresholds.ts` when it decides what a Stretch is, with a comment saying what it decides. The one exception is arithmetic slack (`ROUNDING_SLACK_DEG` in `tight-turns.ts`, `PRECISION` in `profile-gradient.ts`): it is not a threshold to tune.
- **A bound in the spec is a bound in the code.** "At least 90°" is `>=` on the real value: do not round a measure before comparing it. Arithmetic slack is sized to floating-point noise and nothing more: a gradient is kept to a billionth of a percent, so 2.9999996 % is under 3 % and a road at exactly 3 % is on it.
- **The work is bounded by `MAX_ROUTE_LENGTH_M`.** The altitude profile has one sample per 25 m of Route, however few points the track has, so `describeRoute` refuses a longer Route (`too_long`) before sampling. The `track` schema does not bound `distance`: the limit belongs to this function, not to what a KRD course may hold.
- **A point of the track is never dropped to read a turn.** A leg shorter than `TURN_MIN_POINT_SPACING_M` gives no heading, so the heading at a point is read from the last point that far behind it (`path-bends.ts`). Thinning the points instead moves the end of a turn to the next point kept and lengthens the turn. A turn runs from the `at` of its first bend to the `settled` of its last, so a track with a point every metre measures the same turn as one with a point every 20 m.
- **`measure` depends on the identifier.** `terrainTraitSchema` is a union on `id`: a kind of Stretch has a positive length, `tight_turns` a positive whole count, a relief class none.
- **Longitude wraps.** Any difference of longitudes goes through `wrapDegrees`, or a track crossing the antimeridian turns round. The haversine in `greatCircleDistance` is already safe: it only uses the sine squared of half the difference.
- **One declaration of `Position`, `toRadians` and the distance function.** Import them; do not redeclare them here or in an adapter package.
- **Never spread a per-point or per-step array into a call** (`Math.max(...values)`): a long Route overflows the stack. Use a loop or `reduce`.
- **Changing a Terrain trait identifier, or what one means, bumps `TERRAIN_TRAIT_LIST_VERSION`.** A trait the Route does not have is absent: there is no trait with a zero measure.
- **Relief is `known` or `unknown`, never guessed.** No altitude is filled in, and a Route with unknown relief has no Stretches.
- **Two entries export this directory.** `@kaiord/core` and `@kaiord/core/route` (`src/route.ts`) are built together, so they share one copy of these modules and `RouteDescriptionError` is the same class from either. A new public export goes in both. Nothing here may import a module outside this directory other than `../schemas/krd` types and `../types/route-errors`: the `./route` entry must not drag the rest of the core in.
- Open questions recorded for the human reviewer, not to be changed in passing: the Stretch thresholds and detection method, how altitude gaps are measured, and the absence of a `tight_turns` trait when there are no tight turns.

### Testing Requirements

- Coverage: 80%.
- Test only through `describeRoute`, in `describe-route.test.ts`. No test imports another module of this directory except schemas and exported constants.
- Courses are synthetic, built with `packages/core/src/tests/helpers/synthetic-course.ts` (`course`, `loop`, `flat`, `at`, `turn`, `repeat`, `withJitter`, `withoutAltitude`). No real road.
- `it()` titles start with `should `; bodies carry `// Arrange`, `// Act`, `// Assert`.

## Dependencies

### Internal

- `../schemas/krd`: `KRD`, `KRDTrack`.
- `../types/errors`: `createRouteDescriptionError`.

### External

- `zod`.

<!-- MANUAL: -->

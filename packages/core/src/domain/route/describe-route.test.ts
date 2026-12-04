import { describe, expect, it } from "vitest";

import {
  at,
  course,
  flat,
  loop,
  repeat,
  turn,
  withJitter,
  withoutAltitude,
  withoutAltitudeOnOnePoint,
} from "../../tests/helpers/synthetic-course";
import type { KRD, KRDTrackPoint } from "../schemas/krd";
import { RouteDescriptionError } from "../types/errors";
import { describeRoute } from "./describe-route";
import type { RouteRelief } from "./route-description";
import { routeDescriptionSchema } from "./route-description";
import {
  TERRAIN_TRAIT_IDS,
  TERRAIN_TRAIT_LIST_VERSION,
  terrainTraitSchema,
} from "./terrain-trait";

type KnownRelief = Extract<RouteRelief, { status: "known" }>;

const knownReliefOf = (krd: KRD): KnownRelief => {
  const { relief } = describeRoute(krd);
  if (relief.status !== "known") throw new Error("relief is unknown");
  return relief;
};

const rejectionOf = (krd: KRD): unknown => {
  try {
    describeRoute(krd);
  } catch (error) {
    return error;
  }
  return undefined;
};

describe("describeRoute", () => {
  describe("distance", () => {
    it("should return the total distance of the course in metres", () => {
      // Arrange
      const route = course(flat({ km: 3 }), at({ percent: 5, km: 2 }));

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description).toMatchObject({ distance: 5000 });
    });
  });

  describe("shape", () => {
    it("should call a course that ends where it starts a loop", () => {
      // Arrange
      const route = loop(flat({ km: 10 }));

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description.shape).toBe("loop");
    });

    it("should call a course that ends far from its start point to point", () => {
      // Arrange
      const route = course(flat({ km: 10 }));

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description.shape).toBe("point_to_point");
    });

    it.each([
      { metresFromStart: 190, shape: "loop" },
      { metresFromStart: 210, shape: "point_to_point" },
    ])(
      "should call a course ending $metresFromStart m from its start a $shape",
      ({ metresFromStart, shape }) => {
        // Arrange
        const route = course(flat({ m: metresFromStart }));

        // Act
        const description = describeRoute(route);

        // Assert
        expect(description.shape).toBe(shape);
      }
    );
  });

  describe("elevation gain and loss", () => {
    const tolerance = 3;

    it("should report no gain and no loss on a flat road whose altitude jitters by 1 m", () => {
      // Arrange
      const route = withJitter(course(flat({ km: 5 })), { m: 1 });

      // Act
      const { relief } = describeRoute(route);

      // Assert
      expect(relief).toMatchObject({ status: "known", gain: 0, loss: 0 });
    });

    it("should report a steady rise of 100 m as a gain of 100 m and no loss", () => {
      // Arrange
      const route = course(at({ percent: 4, km: 2.5 }));

      // Act
      const relief = knownReliefOf(route);

      // Assert
      expect(Math.abs(relief.gain - 100)).toBeLessThanOrEqual(tolerance);
      expect(relief.loss).toBe(0);
    });

    it("should report a steady fall of 100 m as a loss of 100 m and no gain", () => {
      // Arrange
      const route = course(at({ percent: -4, km: 2.5 }));

      // Act
      const relief = knownReliefOf(route);

      // Assert
      expect(Math.abs(relief.loss - 100)).toBeLessThanOrEqual(tolerance);
      expect(relief.gain).toBe(0);
    });

    it("should keep a 100 m rise within 3 m when its altitude jitters by 1 m", () => {
      // Arrange
      const rise = course(at({ percent: 4, km: 2.5 }));
      const route = withJitter(rise, { m: 1 });

      // Act
      const relief = knownReliefOf(route);

      // Assert
      expect(Math.abs(relief.gain - 100)).toBeLessThanOrEqual(tolerance);
      expect(relief.loss).toBe(0);
    });

    it("should report a climb followed by a descent as gain and loss apart", () => {
      // Arrange
      const route = course(
        at({ percent: 5, km: 2 }),
        at({ percent: -5, km: 1 })
      );
      const expected = { gain: 100, loss: 50 };

      // Act
      const relief = knownReliefOf(route);

      // Assert
      expect(relief.gain).toBeCloseTo(expected.gain);
      expect(relief.loss).toBeCloseTo(expected.loss);
    });
  });

  describe("relief class", () => {
    it("should class a course at exactly 10 m/km as hilly and nothing else", () => {
      // Arrange
      const route = course(at({ percent: 4, km: 2.5 }), flat({ km: 7.5 }));

      // Act
      const relief = knownReliefOf(route);

      // Assert
      expect(relief).toMatchObject({ gainPerKm: 10, class: "hilly" });
    });

    it.each([
      { gainPerKm: 0, reliefClass: "flat" },
      { gainPerKm: 4.9, reliefClass: "flat" },
      { gainPerKm: 5, reliefClass: "rolling" },
      { gainPerKm: 9.9, reliefClass: "rolling" },
      { gainPerKm: 14.9, reliefClass: "hilly" },
      { gainPerKm: 15, reliefClass: "mountainous" },
      { gainPerKm: 40, reliefClass: "mountainous" },
    ])(
      "should class a course gaining $gainPerKm m/km as $reliefClass",
      ({ gainPerKm, reliefClass }) => {
        // Arrange
        const riseOverTwoOfTenKm = at({ percent: gainPerKm / 2, km: 2 });
        const route = course(riseOverTwoOfTenKm, flat({ km: 8 }));

        // Act
        const relief = knownReliefOf(route);

        // Assert
        expect(relief.gainPerKm).toBeCloseTo(gainPerKm);
        expect(relief.class).toBe(reliefClass);
      }
    );
  });

  describe("relief status", () => {
    const steadyTenKm = course(at({ percent: 2, km: 10 }));

    it("should report relief as unknown, with distance and shape, when only the first half has altitude", () => {
      // Arrange
      const route = withoutAltitude(steadyTenKm, { from: 5000 });

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description).toEqual({
        distance: 10000,
        shape: "point_to_point",
        relief: { status: "unknown" },
        stretches: [],
        traits: [],
        traitListVersion: 1,
      });
    });

    it("should report relief as unknown when no point has altitude", () => {
      // Arrange
      const route = withoutAltitude(loop(flat({ km: 10 })));

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description).toEqual({
        distance: 10000,
        shape: "loop",
        relief: { status: "unknown" },
        stretches: [],
        traits: [],
        traitListVersion: 1,
      });
    });

    it("should report relief as unknown when 10 % of the points lack altitude, however scattered", () => {
      // Arrange
      const route = withoutAltitudeOnOnePoint(steadyTenKm, { every: 10 });

      // Act
      const { relief } = describeRoute(route);

      // Assert
      expect(relief).toEqual({ status: "unknown" });
    });

    it("should know the relief when exactly 95 % of the points have altitude", () => {
      // Arrange
      const twentyPoints = course(at({ percent: 2, m: 380 }));
      const route = withoutAltitudeOnOnePoint(twentyPoints, { every: 20 });

      // Act
      const { relief } = describeRoute(route);

      // Assert
      expect(route.track).toHaveLength(twentyPoints.track?.length ?? 0);
      expect(relief.status).toBe("known");
    });

    it("should report relief as unknown when 280 m of the course have no altitude", () => {
      // Arrange
      const route = withoutAltitude(steadyTenKm, { from: 5000, to: 5260 });

      // Act
      const { relief } = describeRoute(route);

      // Assert
      expect(relief).toEqual({ status: "unknown" });
    });

    it("should fill a 200 m gap in altitude with a straight line along distance", () => {
      // Arrange
      const hump = course(
        at({ percent: 5, km: 1 }),
        at({ percent: -5, km: 1 }),
        flat({ km: 8 })
      );
      const route = withoutAltitude(hump, { from: 920, to: 1100 });
      const levelAcrossTheGap = { gain: 45, loss: 45 };

      // Act
      const relief = knownReliefOf(route);

      // Assert
      expect(relief.gain).toBeCloseTo(levelAcrossTheGap.gain);
      expect(relief.loss).toBeCloseTo(levelAcrossTheGap.loss);
    });
  });

  describe("stretches", () => {
    const placesOf = (krd: KRD) =>
      describeRoute(krd).stretches.map(({ kind, start, length }) => ({
        kind,
        start,
        length,
      }));

    const kindsOf = (krd: KRD) =>
      describeRoute(krd).stretches.map(({ kind }) => kind);

    it("should find 2 km at 5 % as one sustained climb with its start, length and gradients", () => {
      // Arrange
      const route = course(
        flat({ km: 3 }),
        at({ percent: 5, km: 2 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([
        {
          kind: "sustained_climb",
          start: 3000,
          length: 2000,
          averageGradient: 5,
          maxGradient: 5,
        },
      ]);
    });

    it("should find 1.5 km at -5 % as one sustained descent starting where the descent begins", () => {
      // Arrange
      const route = course(
        flat({ km: 2 }),
        at({ percent: -5, km: 1.5 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([
        {
          kind: "sustained_descent",
          start: 2000,
          length: 1500,
          averageGradient: -5,
          maxGradient: -5,
        },
      ]);
    });

    it("should find 300 m at 6 % between flat parts as one short climb and no sustained climb", () => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 6, m: 300 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([
        {
          kind: "short_climb",
          start: 1000,
          length: 300,
          averageGradient: 6,
          maxGradient: 6,
        },
      ]);
    });

    it.each([{ percent: 1 }, { percent: 2 }, { percent: 2.9 }])(
      "should find 200 m at $percent % as one gentle grade",
      ({ percent }) => {
        // Arrange
        const route = course(
          flat({ km: 1 }),
          at({ percent, m: 200 }),
          flat({ km: 1 })
        );

        // Act
        const { stretches } = describeRoute(route);

        // Assert
        expect(stretches).toEqual([
          {
            kind: "gentle_grade",
            start: 1000,
            length: 200,
            averageGradient: percent,
            maxGradient: percent,
          },
        ]);
      }
    );

    it("should find 2 km at 3.2 % as one sustained climb and no gentle grade", () => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 3.2, km: 2 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([
        {
          kind: "sustained_climb",
          start: 1000,
          length: 2000,
          averageGradient: 3.2,
          maxGradient: 3.2,
        },
      ]);
    });

    it.each([
      { road: "150 m at 2 %", percent: 2, m: 150 },
      { road: "75 m at 8 %", percent: 8, m: 75 },
      { road: "300 m at 3.5 %", percent: 3.5, m: 300 },
      { road: "1 km at 0.5 %", percent: 0.5, m: 1000 },
      { road: "1 km at -2 %", percent: -2, m: 1000 },
      { road: "400 m at -6 %", percent: -6, m: 400 },
    ])("should find no Stretch in $road", ({ percent, m }) => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent, m }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([]);
    });

    it.each([
      { m: 475, kind: "short_climb" },
      { m: 500, kind: "sustained_climb" },
    ])("should call $m m at 5 % a $kind", ({ m, kind }) => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 5, m }),
        flat({ km: 1 })
      );

      // Act
      const kinds = kindsOf(route);

      // Assert
      expect(kinds).toEqual([kind]);
    });

    it("should call 600 m at exactly 3 % a sustained climb wherever it starts", () => {
      // Arrange
      const route = course(
        flat({ m: 990 }),
        at({ percent: 3, m: 600 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toMatchObject([
        { kind: "sustained_climb", averageGradient: 3 },
      ]);
    });

    it("should call 600 m at 2.9999996 % a gentle grade, as it is under 3 %", () => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 2.9999996, m: 600 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toMatchObject([
        { kind: "gentle_grade", averageGradient: 2.9999996 },
      ]);
    });

    it("should list Stretches in Route order, each starting where the one before it has ended", () => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 2, m: 400 }),
        at({ percent: 6, km: 1 }),
        flat({ m: 500 }),
        at({ percent: -5, km: 1 }),
        flat({ m: 500 }),
        at({ percent: 7, m: 200 }),
        flat({ m: 500 })
      );

      // Act
      const places = placesOf(route);

      // Assert
      expect(places).toEqual([
        { kind: "gentle_grade", start: 1000, length: 400 },
        { kind: "sustained_climb", start: 1400, length: 1000 },
        { kind: "sustained_descent", start: 2900, length: 1000 },
        { kind: "short_climb", start: 4400, length: 200 },
      ]);
    });

    it("should keep a short climb between two descents apart from both", () => {
      // Arrange
      const route = course(
        at({ percent: -8, m: 600 }),
        at({ percent: 5, m: 100 }),
        at({ percent: -8, m: 600 })
      );

      // Act
      const places = placesOf(route);

      // Assert
      expect(places).toEqual([
        { kind: "sustained_descent", start: 0, length: 600 },
        { kind: "short_climb", start: 600, length: 100 },
        { kind: "sustained_descent", start: 700, length: 600 },
      ]);
    });

    it("should never let two Stretches overlap on a road that keeps changing", () => {
      // Arrange
      const route = withJitter(
        course(
          at({ percent: 4, m: 300 }),
          at({ percent: 7, m: 300 }),
          at({ percent: 2, m: 150 }),
          at({ percent: 8, m: 400 }),
          at({ percent: -1, m: 200 }),
          at({ percent: -6, m: 800 }),
          at({ percent: -2, m: 150 }),
          at({ percent: -7, m: 600 }),
          at({ percent: 1.5, m: 600 }),
          at({ percent: 3.5, m: 200 }),
          at({ percent: 1.5, m: 300 }),
          at({ percent: 12, m: 150 }),
          flat({ m: 500 })
        ),
        { m: 0.5 }
      );

      // Act
      const places = placesOf(route);

      // Assert
      const overlaps = places.filter((place, i) => {
        const before = places[i - 1];
        return before && place.start < before.start + before.length;
      });
      expect(places.length).toBeGreaterThan(1);
      expect(overlaps).toEqual([]);
    });

    it("should find no Stretch on a flat road whose altitude jitters by 1 m", () => {
      // Arrange
      const route = withJitter(course(flat({ km: 5 })), { m: 1 });

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([]);
    });

    it("should find one sustained climb in 2 km at 5 % whose altitude jitters by 1 m", () => {
      // Arrange
      const road = { start: 1000, length: 2000, gradient: 5 };
      const tolerance = { metres: 100, gradient: 0.5 };
      const route = withJitter(
        course(flat({ km: 1 }), at({ percent: 5, km: 2 }), flat({ km: 1 })),
        { m: 1 }
      );

      // Act
      const { stretches } = describeRoute(route);
      const [climb] = stretches;

      // Assert
      expect(stretches).toMatchObject([{ kind: "sustained_climb" }]);
      expect(Math.abs((climb?.start ?? 0) - road.start)).toBeLessThanOrEqual(
        tolerance.metres
      );
      expect(Math.abs((climb?.length ?? 0) - road.length)).toBeLessThanOrEqual(
        tolerance.metres
      );
      expect(
        Math.abs((climb?.averageGradient ?? 0) - road.gradient)
      ).toBeLessThanOrEqual(tolerance.gradient);
    });

    it.each([
      { percent: 3.5, kind: "sustained_climb" },
      { percent: -3.5, kind: "sustained_descent" },
    ])(
      "should find one $kind in 2 km at $percent % whose altitude jitters by 1 m",
      ({ percent, kind }) => {
        // Arrange
        const road = { length: 2000 };
        const tolerance = { metres: 100 };
        const route = withJitter(
          course(flat({ m: 1337 }), at({ percent, km: 2 }), flat({ km: 1 })),
          { m: 1 }
        );

        // Act
        const { stretches } = describeRoute(route);

        // Assert
        expect(stretches).toMatchObject([{ kind }]);
        expect(
          Math.abs((stretches[0]?.length ?? 0) - road.length)
        ).toBeLessThanOrEqual(tolerance.metres);
      }
    );

    it("should read a climb with 50 m of flat road in it as one sustained climb", () => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 6, m: 600 }),
        flat({ m: 50 }),
        at({ percent: 6, m: 600 }),
        flat({ km: 1 })
      );

      // Act
      const places = placesOf(route);

      // Assert
      expect(places).toEqual([
        { kind: "sustained_climb", start: 1000, length: 1250 },
      ]);
    });

    it("should read two climbs 300 m of flat road apart as two sustained climbs", () => {
      // Arrange
      const route = course(
        at({ percent: 6, m: 600 }),
        flat({ m: 300 }),
        at({ percent: 6, m: 600 })
      );

      // Act
      const places = placesOf(route);

      // Assert
      expect(places).toEqual([
        { kind: "sustained_climb", start: 0, length: 600 },
        { kind: "sustained_climb", start: 900, length: 600 },
      ]);
    });

    it("should keep a sustained climb whole when joining the next rise would bring its average under 3 %", () => {
      // Arrange
      const route = course(
        at({ percent: 3.2, m: 500 }),
        flat({ m: 50 }),
        at({ percent: 3.2, m: 100 }),
        flat({ km: 1 })
      );

      // Act
      const places = placesOf(route);

      // Assert
      expect(places).toEqual([
        { kind: "sustained_climb", start: 0, length: 500 },
      ]);
    });

    it("should report the steepest part of a climb as its maximum gradient", () => {
      // Arrange
      const route = course(
        flat({ km: 1 }),
        at({ percent: 4, km: 1 }),
        at({ percent: 9, m: 200 }),
        at({ percent: 4, m: 800 }),
        flat({ km: 1 })
      );

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches).toEqual([
        {
          kind: "sustained_climb",
          start: 1000,
          length: 2000,
          averageGradient: 4.5,
          maxGradient: 9,
        },
      ]);
    });

    it("should find no Stretch on a climb whose relief is unknown", () => {
      // Arrange
      const route = withoutAltitude(
        course(flat({ km: 1 }), at({ percent: 5, km: 2 })),
        { from: 1500 }
      );

      // Act
      const { relief, stretches } = describeRoute(route);

      // Assert
      expect(relief).toEqual({ status: "unknown" });
      expect(stretches).toEqual([]);
    });
  });

  describe("terrain traits", () => {
    it("should state version 1 of the Terrain trait list", () => {
      // Arrange
      const route = course(flat({ km: 3 }));

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description.traitListVersion).toBe(1);
    });

    it.each([
      { percent: 0.4, relief: "flat" },
      { percent: 0.7, relief: "rolling" },
      { percent: 1.2, relief: "hilly" },
      { percent: 2, relief: "mountainous" },
    ])(
      "should give a course at $percent % the $relief trait and no other relief class",
      ({ percent, relief }) => {
        // Arrange
        const route = course(at({ percent, km: 10 }));
        const reliefClasses = ["flat", "rolling", "hilly", "mountainous"];

        // Act
        const { traits } = describeRoute(route);

        // Assert
        const present = traits.filter(({ id }) => reliefClasses.includes(id));
        expect(present).toEqual([{ id: relief }]);
      }
    );

    it("should give one trait per kind of Stretch present, measured by the longest Stretch of that kind", () => {
      // Arrange
      const route = course(
        at({ percent: 5, km: 1 }),
        flat({ km: 1 }),
        at({ percent: 5, km: 2 }),
        flat({ km: 1 }),
        at({ percent: -5, m: 800 }),
        flat({ km: 1 }),
        at({ percent: 6, m: 300 }),
        flat({ km: 1 }),
        at({ percent: 6, m: 200 }),
        flat({ km: 1 }),
        at({ percent: 2, m: 600 }),
        flat({ km: 1 })
      );
      const kinds = [
        "sustained_climb",
        "short_climb",
        "sustained_descent",
        "gentle_grade",
      ];

      // Act
      const { traits } = describeRoute(route);

      // Assert
      const ofStretches = traits.filter(({ id }) => kinds.includes(id));
      expect(ofStretches).toEqual([
        { id: "sustained_climb", measure: 2000 },
        { id: "short_climb", measure: 300 },
        { id: "sustained_descent", measure: 800 },
        { id: "gentle_grade", measure: 600 },
      ]);
    });

    it("should give a flat course no trait for any kind of Stretch", () => {
      // Arrange
      const route = course(flat({ km: 5 }));

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toEqual([{ id: "flat" }]);
    });

    it("should count four turns of 90° within 25 m as four tight turns", () => {
      // Arrange
      const rightTurn = turn({ degrees: 90, within: { m: 25 } });
      const route = course(
        flat({ m: 300 }),
        repeat({ times: 4 }, rightTurn, flat({ m: 300 }))
      );

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 4 });
    });

    it.each([
      { flatM: 300, withinM: 24, tightTurns: 1 },
      { flatM: 304, withinM: 24, tightTurns: 1 },
      { flatM: 300, withinM: 26, tightTurns: 0 },
    ])(
      "should count $tightTurns tight turn for 90° within $withinM m after $flatM m of road",
      ({ flatM, withinM, tightTurns }) => {
        // Arrange
        const route = course(
          flat({ m: flatM }),
          turn({ degrees: 90, within: { m: withinM } }),
          flat({ m: 300 })
        );

        // Act
        const { traits } = describeRoute(route);

        // Assert
        const counted = traits.find(({ id }) => id === "tight_turns");
        expect(counted?.measure ?? 0).toBe(tightTurns);
      }
    );

    it("should count tight turns, and give no relief or Stretch trait, when relief is unknown", () => {
      // Arrange
      const rightTurn = turn({ degrees: 90, within: { m: 25 } });
      const climbing = at({ percent: 5, m: 600 });
      const route = withoutAltitude(
        course(climbing, repeat({ times: 4 }, rightTurn, climbing))
      );

      // Act
      const { relief, traits } = describeRoute(route);

      // Assert
      expect(relief).toEqual({ status: "unknown" });
      expect(traits).toEqual([{ id: "tight_turns", measure: 4 }]);
    });

    it("should count a sharp corner at a single point as a tight turn", () => {
      // Arrange
      const corner = turn({ degrees: 90 });
      const route = course(flat({ m: 300 }), corner, flat({ m: 300 }));

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 1 });
    });

    it.each([
      {
        case: "89° within 25 m",
        bend: turn({ degrees: 89, within: { m: 25 } }),
      },
      {
        case: "89.5° within 25 m",
        bend: turn({ degrees: 89.5, within: { m: 25 } }),
      },
      { case: "89.5° at a single point", bend: turn({ degrees: 89.5 }) },
      {
        case: "89.7° within 25 m",
        bend: turn({ degrees: 89.7, within: { m: 25 } }),
      },
      { case: "89.7° at a single point", bend: turn({ degrees: 89.7 }) },
      {
        case: "90° within 30 m",
        bend: turn({ degrees: 90, within: { m: 30 } }),
      },
      {
        case: "180° within 100 m",
        bend: turn({ degrees: 180, within: { m: 100 } }),
      },
    ])("should not call a turn of $case tight", ({ bend }) => {
      // Arrange
      const route = course(flat({ m: 300 }), bend, flat({ m: 300 }));

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toEqual([{ id: "flat" }]);
    });

    it("should give a course that curves gently all the way round no tight turns", () => {
      // Arrange
      const route = loop(flat({ km: 10 }));

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toEqual([{ id: "flat" }]);
    });

    it("should count a hairpin of 180° within 25 m as one tight turn", () => {
      // Arrange
      const hairpin = turn({ degrees: 180, within: { m: 25 } });
      const route = course(flat({ m: 300 }), hairpin, flat({ m: 300 }));

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 1 });
    });

    it("should count a U-turn made of two corners 20 m apart as one tight turn", () => {
      // Arrange
      const corner = turn({ degrees: 90 });
      const route = course(
        flat({ m: 300 }),
        corner,
        flat({ m: 20 }),
        corner,
        flat({ m: 300 })
      );

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 1 });
    });

    it("should count a turn to the right straight into one to the left as two tight turns", () => {
      // Arrange
      const route = course(
        flat({ m: 300 }),
        turn({ degrees: 90 }),
        flat({ m: 20 }),
        turn({ degrees: -90 }),
        flat({ m: 300 })
      );

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 2 });
    });

    it("should count two corners the same way 40 m apart as two tight turns", () => {
      // Arrange
      const corner = turn({ degrees: 90 });
      const route = course(
        flat({ m: 300 }),
        corner,
        flat({ m: 40 }),
        corner,
        flat({ m: 300 })
      );

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 2 });
    });

    it.each([
      { side: "right", degrees: 120 },
      { side: "left", degrees: -120 },
    ])(
      "should count both turns of a course that turns $side past due south",
      ({ degrees }) => {
        // Arrange
        const corner = turn({ degrees });
        const route = course(
          flat({ m: 300 }),
          corner,
          flat({ m: 300 }),
          corner,
          flat({ m: 300 })
        );

        // Act
        const { traits } = describeRoute(route);

        // Assert
        expect(traits).toContainEqual({ id: "tight_turns", measure: 2 });
      }
    );

    it("should not count a wobble of 60° left then right as a tight turn", () => {
      // Arrange
      const route = course(
        flat({ m: 300 }),
        turn({ degrees: -60 }),
        flat({ m: 20 }),
        turn({ degrees: 60 }),
        flat({ m: 300 })
      );

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toEqual([{ id: "flat" }]);
    });

    it("should count the same tight turns when every point of the track is recorded twice", () => {
      // Arrange
      const rightTurn = turn({ degrees: 90, within: { m: 25 } });
      const route = course(
        flat({ m: 300 }),
        repeat({ times: 4 }, rightTurn, flat({ m: 300 }))
      );
      const recordedTwice: KRD = {
        ...route,
        track: (route.track ?? []).flatMap((point) => [point, point]),
      };

      // Act
      const { traits } = describeRoute(recordedTwice);

      // Assert
      expect(traits).toContainEqual({ id: "tight_turns", measure: 4 });
    });

    const everyMetre = (track: KRDTrackPoint[]): KRDTrackPoint[] =>
      track.flatMap((to, index) => {
        const from = track[index - 1];
        if (!from) return [to];
        const steps = Math.max(1, Math.round(to.distance - from.distance));
        return Array.from({ length: steps }, (_, step) => {
          const share = (step + 1) / steps;
          return {
            lat: from.lat + (to.lat - from.lat) * share,
            lon: from.lon + (to.lon - from.lon) * share,
            distance: from.distance + (to.distance - from.distance) * share,
          };
        });
      });

    it.each([
      { withinM: 25, tightTurns: 4 },
      { withinM: 26, tightTurns: 0 },
    ])(
      "should count $tightTurns tight turns of 90° within $withinM m on a track with a point every metre",
      ({ withinM, tightTurns }) => {
        // Arrange
        const rightTurn = turn({ degrees: 90, within: { m: withinM } });
        const route = course(
          flat({ m: 300 }),
          repeat({ times: 4 }, rightTurn, flat({ m: 300 }))
        );
        const dense: KRD = { ...route, track: everyMetre(route.track ?? []) };

        // Act
        const { traits } = describeRoute(dense);

        // Assert
        const counted = traits.find(({ id }) => id === "tight_turns");
        expect(counted?.measure ?? 0).toBe(tightTurns);
      }
    );

    it("should find no tight turn on a straight track across the antimeridian", () => {
      // Arrange
      const stepMetres = 22.24;
      const dueEastAlongTheEquator = [
        { lon: 179.9994 },
        { lon: 179.9996 },
        { lon: 179.9998 },
        { lon: 180 },
        { lon: -179.9998 },
        { lon: -179.9996 },
        { lon: -179.9994 },
      ];
      const track = dueEastAlongTheEquator.map(({ lon }, i) => ({
        lat: 0,
        lon,
        distance: i * stepMetres,
      }));
      const route: KRD = { ...course(flat({ km: 1 })), track };

      // Act
      const { traits } = describeRoute(route);

      // Assert
      expect(traits).toEqual([]);
    });

    it("should describe a Route whose one climb runs for thousands of kilometres", () => {
      // Arrange
      const steady = { percent: 3, km: 5000 };
      const route = course(at(steady));

      // Act
      const { stretches } = describeRoute(route);

      // Assert
      expect(stretches.map(({ kind }) => kind)).toEqual(["sustained_climb"]);
      expect(stretches[0]?.maxGradient).toBeCloseTo(steady.percent);
    });

    it("should export the closed list of Terrain trait identifiers and its version", () => {
      // Arrange
      const expected = [
        "flat",
        "rolling",
        "hilly",
        "mountainous",
        "sustained_climb",
        "short_climb",
        "sustained_descent",
        "gentle_grade",
        "tight_turns",
      ];

      // Act
      const exported = {
        ids: [...TERRAIN_TRAIT_IDS],
        version: TERRAIN_TRAIT_LIST_VERSION,
      };

      // Assert
      expect(exported).toEqual({ ids: expected, version: 1 });
    });

    it.each([...TERRAIN_TRAIT_IDS])(
      "should name the %s trait in snake_case, not as display text",
      (id) => {
        // Arrange
        const snakeCase = /^[a-z]+(_[a-z]+)*$/;

        // Act
        const isSnakeCase = snakeCase.test(id);

        // Assert
        expect(isSnakeCase).toBe(true);
      }
    );

    it.each([
      { id: "flat" },
      { id: "gentle_grade", measure: 250 },
      { id: "tight_turns", measure: 4 },
    ])("should accept the trait $id with the measure it needs", (trait) => {
      // Arrange

      // Act
      const parsed = terrainTraitSchema.safeParse(trait);

      // Assert
      expect(parsed.success).toBe(true);
    });

    it.each([
      ["a relief class with a measure", { id: "flat", measure: 10 }],
      ["a kind of Stretch without its length", { id: "sustained_climb" }],
      ["tight turns without their count", { id: "tight_turns" }],
      [
        "a count of tight turns that is not whole",
        { id: "tight_turns", measure: 1.5 },
      ],
      ["a Stretch length of zero", { id: "short_climb", measure: 0 }],
    ])("should refuse %s as a Terrain trait", (_case, trait) => {
      // Arrange

      // Act
      const parsed = terrainTraitSchema.safeParse(trait);

      // Assert
      expect(parsed.success).toBe(false);
    });

    it("should return a description that only names traits from the exported list", () => {
      // Arrange
      const route = course(
        at({ percent: 5, km: 2 }),
        turn({ degrees: 90 }),
        at({ percent: -5, km: 2 })
      );

      // Act
      const description = describeRoute(route);

      // Assert
      const parsed = routeDescriptionSchema.safeParse(description);
      expect(parsed.success).toBe(true);
      expect(description.traits.map(({ id }) => id)).toEqual([
        "mountainous",
        "sustained_climb",
        "sustained_descent",
        "tight_turns",
      ]);
    });
  });

  describe("rejection", () => {
    it("should reject a KRD that is not a course", () => {
      // Arrange
      const workout: KRD = {
        ...course(flat({ km: 1 })),
        type: "structured_workout",
      };

      // Act
      const error = rejectionOf(workout);

      // Assert
      expect(error).toBeInstanceOf(RouteDescriptionError);
      expect(error).toMatchObject({ reason: "not_a_course" });
    });

    it("should reject a course without a track", () => {
      // Arrange
      const withoutTrack: KRD = {
        ...course(flat({ km: 1 })),
        track: undefined,
      };

      // Act
      const error = rejectionOf(withoutTrack);

      // Assert
      expect(error).toBeInstanceOf(RouteDescriptionError);
      expect(error).toMatchObject({ reason: "missing_track" });
    });

    it("should reject a course whose total distance is zero", () => {
      // Arrange
      const route = course(flat({ km: 1 }));
      const [start] = route.track ?? [];
      const standingStill: KRD = {
        ...route,
        track: start ? [start, start] : [],
      };

      // Act
      const error = rejectionOf(standingStill);

      // Assert
      expect(error).toBeInstanceOf(RouteDescriptionError);
      expect(error).toMatchObject({ reason: "zero_distance" });
    });

    const twoPointsApart = (metres: number): KRD => {
      const route = course(flat({ km: 1 }));
      const [start] = route.track ?? [];
      const end = start && { ...start, distance: start.distance + metres };
      return { ...route, track: start && end ? [start, end] : [] };
    };

    it.each([{ m: 40_000_001 }, { m: 1e9 }, { m: 1e12 }, { m: Infinity }])(
      "should reject a course $m m long as too long, with a typed error",
      ({ m }) => {
        // Arrange
        const route = twoPointsApart(m);

        // Act
        const error = rejectionOf(route);

        // Assert
        expect(error).toBeInstanceOf(RouteDescriptionError);
        expect(error).toMatchObject({ reason: "too_long" });
      }
    );

    it("should describe a course of exactly 40 000 km, the longest it takes", () => {
      // Arrange
      const longest = { m: 40_000_000 };
      const route = twoPointsApart(longest.m);

      // Act
      const description = describeRoute(route);

      // Assert
      expect(description).toMatchObject({
        distance: longest.m,
        relief: { status: "known", gain: 0 },
      });
    });
  });
});

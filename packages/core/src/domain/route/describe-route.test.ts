import { describe, expect, it } from "vitest";

import {
  at,
  course,
  flat,
  loop,
  withJitter,
  withoutAltitude,
  withoutAltitudeOnOnePoint,
} from "../../tests/helpers/synthetic-course";
import type { KRD } from "../schemas/krd";
import { RouteDescriptionError } from "../types/errors";
import { describeRoute } from "./describe-route";
import type { RouteRelief } from "./route-description";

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
  });
});

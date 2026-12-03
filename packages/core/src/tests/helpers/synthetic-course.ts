/**
 * Synthetic KRD courses for Route tests, written the way a scenario reads:
 *
 *   course(flat({ km: 3 }), at({ percent: 5, km: 2 }))   3 km flat, then 2 km at 5 %
 *   loop(flat({ km: 10 }))                               a flat 10 km loop
 *   withJitter(course(flat({ km: 5 })), { m: 1 })        a flat road with ±1 m of noise
 *   withoutAltitude(route, { from: 5000 })               no altitude after 5 km
 *
 * A course has a point every 20 m and starts at 500 m of altitude.
 * Nothing here is a real road: every point is computed.
 */
import type { KRD, KRDTrackPoint } from "../../domain/schemas/krd";

const START = { lat: 40, lon: -3, altitude: 500 };
const METERS_PER_DEGREE = 111_195;
const METERS_PER_KM = 1000;
const HALF_TURN_DEGREES = 180;
const POINT_SPACING_M = 20;

/** A length given in kilometres, metres, or both added together. */
export type Length = { km?: number; m?: number };

export type CourseSection = { length: number; percent: number };

type Layout = (distance: number, total: number) => { lat: number; lon: number };

const metres = ({ km = 0, m = 0 }: Length): number => km * METERS_PER_KM + m;

/** A level section: `flat({ km: 3 })`. */
export const flat = (length: Length): CourseSection => ({
  length: metres(length),
  percent: 0,
});

/** A section at a steady gradient: `at({ percent: 5, km: 2 })` is 2 km at 5 %. */
export const at = ({
  percent,
  ...length
}: Length & { percent: number }): CourseSection => ({
  length: metres(length),
  percent,
});

const straightNorth: Layout = (distance) => ({
  lat: START.lat + distance / METERS_PER_DEGREE,
  lon: START.lon,
});

const circle: Layout = (distance, total) => {
  const radius = total / (2 * Math.PI);
  const angle = (2 * Math.PI * distance) / total;
  const north = radius * Math.sin(angle);
  const east = radius * (1 - Math.cos(angle));
  const startLatRadians = (START.lat * Math.PI) / HALF_TURN_DEGREES;
  return {
    lat: START.lat + north / METERS_PER_DEGREE,
    lon: START.lon + east / (METERS_PER_DEGREE * Math.cos(startLatRadians)),
  };
};

type Sample = { distance: number; altitude: number };

const sampleSections = (sections: CourseSection[]): Sample[] => {
  const samples: Sample[] = [{ distance: 0, altitude: START.altitude }];
  let startDistance = 0;
  let startAltitude = START.altitude;
  for (const { length, percent } of sections) {
    const steps = Math.ceil(length / POINT_SPACING_M);
    for (let step = 1; step <= steps; step++) {
      const along = Math.min(step * POINT_SPACING_M, length);
      samples.push({
        distance: startDistance + along,
        altitude: startAltitude + (percent * along) / 100,
      });
    }
    startDistance += length;
    startAltitude += (percent * length) / 100;
  }
  return samples;
};

const build = (sections: CourseSection[], layout: Layout): KRD => {
  const samples = sampleSections(sections);
  const total = samples[samples.length - 1]?.distance ?? 0;
  return {
    version: "2.1",
    type: "course",
    metadata: { created: "2026-01-15T10:00:00Z", sport: "cycling" },
    track: samples.map(({ distance, altitude }) => ({
      ...layout(distance, total || 1),
      distance,
      altitude,
    })),
  };
};

/** A point-to-point course heading due north: it ends its own length away. */
export const course = (...sections: CourseSection[]): KRD =>
  build(sections, straightNorth);

/** A course drawn as a circle, so it ends where it starts. */
export const loop = (...sections: CourseSection[]): KRD =>
  build(sections, circle);

const mapTrack = (
  krd: KRD,
  change: (point: KRDTrackPoint, index: number) => KRDTrackPoint
): KRD => ({ ...krd, track: (krd.track ?? []).map(change) });

/** Altitude noise of ±`m` metres, alternating from point to point. */
export const withJitter = (krd: KRD, { m }: { m: number }): KRD =>
  mapTrack(krd, (point, index) => ({
    ...point,
    altitude: (point.altitude ?? 0) + (index % 2 === 0 ? m : -m),
  }));

const dropAltitude = (point: KRDTrackPoint): KRDTrackPoint => ({
  lat: point.lat,
  lon: point.lon,
  distance: point.distance,
});

/**
 * Removes altitude from every point whose distance is in `[from, to)`.
 * Both bounds are metres; `from` defaults to the start and `to` to the end.
 */
export const withoutAltitude = (
  krd: KRD,
  { from = 0, to = Infinity }: { from?: number; to?: number } = {}
): KRD =>
  mapTrack(krd, (point) =>
    point.distance >= from && point.distance < to ? dropAltitude(point) : point
  );

/** Removes altitude from one point in every `every`, spread along the course. */
export const withoutAltitudeOnOnePoint = (
  krd: KRD,
  { every }: { every: number }
): KRD =>
  mapTrack(krd, (point, index) =>
    index % every === every - 1 ? dropAltitude(point) : point
  );

/**
 * Synthetic KRD courses for Route tests, written the way a scenario reads:
 *
 *   course(flat({ km: 3 }), at({ percent: 5, km: 2 }))   3 km flat, then 2 km at 5 %
 *   loop(flat({ km: 10 }))                               a flat 10 km loop
 *   withJitter(course(flat({ km: 5 })), { m: 1 })        a flat road with ±1 m of noise
 *   withoutAltitude(route, { from: 5000 })               no altitude after 5 km
 *   course(flat({ m: 300 }), turn({ degrees: 90, within: { m: 25 } }), flat({ m: 300 }))
 *                                                        a right turn of 90° made in 25 m
 *   course(flat({ m: 300 }), repeat({ times: 4 }, turn({ degrees: 90 }), flat({ m: 300 })))
 *                                                        four sharp right corners, road after each
 *
 * A course has a point every 20 m and starts at 500 m of altitude. It
 * heads due north until a `turn` changes that. A `loop` is always a circle:
 * it ignores turns.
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

/** `turn` is the heading change over the section, in degrees, right positive. */
export type CourseSection = { length: number; percent: number; turn?: number };

type Position = { lat: number; lon: number };

type Layout = (samples: Sample[]) => Position[];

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

/**
 * A turn of `degrees`, to the right when positive and to the left when
 * negative, made along an arc `within` long. Without `within` it is a
 * sharp corner at one point.
 */
export const turn = ({
  degrees,
  within = {},
}: {
  degrees: number;
  within?: Length;
}): CourseSection => ({ length: metres(within), percent: 0, turn: degrees });

/** The same sections `times` over: `repeat({ times: 4 }, flat({ m: 300 }))`. */
export const repeat = (
  { times }: { times: number },
  ...sections: CourseSection[]
): CourseSection[] => Array.from({ length: times }, () => sections).flat();

/**
 * A point of the course. `bearing` and `chord` are the direction, in
 * degrees clockwise from north, and the straight length of the leg that
 * arrives at it.
 */
type Sample = {
  distance: number;
  altitude: number;
  bearing: number;
  chord: number;
};

const radians = (degrees: number): number =>
  (degrees * Math.PI) / HALF_TURN_DEGREES;

const eastOf = (from: Position, east: number): number =>
  from.lon + east / (METERS_PER_DEGREE * Math.cos(radians(from.lat)));

/** Each leg is walked along its bearing, starting due north. */
const alongItsTurns: Layout = (samples) => {
  let here: Position = { lat: START.lat, lon: START.lon };
  return samples.map(({ bearing, chord }) => {
    const north = chord * Math.cos(radians(bearing));
    const east = chord * Math.sin(radians(bearing));
    here = {
      lat: here.lat + north / METERS_PER_DEGREE,
      lon: eastOf(here, east),
    };
    return here;
  });
};

const circle: Layout = (samples) => {
  const total = samples[samples.length - 1]?.distance || 1;
  const radius = total / (2 * Math.PI);
  return samples.map(({ distance }) => {
    const angle = (2 * Math.PI * distance) / total;
    const north = radius * Math.sin(angle);
    const east = radius * (1 - Math.cos(angle));
    return {
      lat: START.lat + north / METERS_PER_DEGREE,
      lon: eastOf(START, east),
    };
  });
};

/** The straight line under an arc of `length` that sweeps `swept` degrees. */
const chordOf = (length: number, swept: number): number => {
  const half = radians(swept) / 2;
  return half === 0 ? length : (length * Math.sin(half)) / half;
};

const sampleSections = (sections: CourseSection[]): Sample[] => {
  const start = { distance: 0, altitude: START.altitude };
  const samples: Sample[] = [{ ...start, bearing: 0, chord: 0 }];
  let startDistance = 0;
  let startAltitude = START.altitude;
  let heading = 0;
  for (const { length, percent, turn: swept = 0 } of sections) {
    const steps = Math.ceil(length / POINT_SPACING_M);
    for (let step = 1; step <= steps; step++) {
      const from = (step - 1) * POINT_SPACING_M;
      const along = Math.min(step * POINT_SPACING_M, length);
      const legSweep = (swept * (along - from)) / length;
      samples.push({
        distance: startDistance + along,
        altitude: startAltitude + (percent * along) / 100,
        bearing: heading + (swept * from) / length + legSweep / 2,
        chord: chordOf(along - from, legSweep),
      });
    }
    startDistance += length;
    startAltitude += (percent * length) / 100;
    heading += swept;
  }
  return samples;
};

const build = (sections: CourseSection[], layout: Layout): KRD => {
  const samples = sampleSections(sections);
  const positions = layout(samples);
  return {
    version: "2.1",
    type: "course",
    metadata: { created: "2026-01-15T10:00:00Z", sport: "cycling" },
    track: samples.map(({ distance, altitude }, index) => ({
      lat: positions[index]?.lat ?? START.lat,
      lon: positions[index]?.lon ?? START.lon,
      distance,
      altitude,
    })),
  };
};

type Sections = (CourseSection | CourseSection[])[];

/**
 * A point-to-point course. It heads due north, so without a `turn` it ends
 * its own length away.
 */
export const course = (...sections: Sections): KRD =>
  build(sections.flat(), alongItsTurns);

/** A course drawn as a circle, so it ends where it starts. */
export const loop = (...sections: Sections): KRD =>
  build(sections.flat(), circle);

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

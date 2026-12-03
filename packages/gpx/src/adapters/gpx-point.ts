import type { GpxParsingReason } from "@kaiord/core";
import { createGpxParsingError } from "@kaiord/core";

import type { XmlPoint } from "./gpx-xml";

/** A point as the file states it, before any distance is computed. */
export type GpxPoint = { lat: number; lon: number; altitude?: number };

const LIMIT = { latitude: 90, longitude: 180 } as const;

const refuse = (problem: string, reason: GpxParsingReason) =>
  createGpxParsingError(problem, reason);

const readCoordinate = (
  text: unknown,
  name: keyof typeof LIMIT,
  position: number
): number => {
  const point = `GPX point ${position}`;
  if (typeof text !== "string") {
    throw refuse(`${point} has no ${name}`, "invalid_coordinate");
  }
  const value = text.trim() === "" ? Number.NaN : Number(text);
  if (!Number.isFinite(value)) {
    throw refuse(
      `${point} has ${name} "${text}", which is not a number`,
      "invalid_coordinate"
    );
  }
  const limit = LIMIT[name];
  if (Math.abs(value) > limit) {
    throw refuse(
      `${point} has ${name} ${value}, outside -${limit} to ${limit}`,
      "coordinate_out_of_range"
    );
  }
  return value;
};

// An empty or unreadable `ele` is no altitude, not sea level.
const readAltitude = (ele: unknown): number | undefined => {
  if (typeof ele !== "string" || ele.trim() === "") return undefined;
  const value = Number(ele);
  return Number.isFinite(value) ? value : undefined;
};

/** The point states an elevation, and it is not a number. */
export const hasUnreadableElevation = (point: XmlPoint): boolean =>
  "ele" in point && readAltitude(point.ele) === undefined;

/** `position` is the point's place in the file, counted from one. */
export const readGpxPoint = (point: XmlPoint, position: number): GpxPoint => {
  const altitude = readAltitude(point.ele);
  return {
    lat: readCoordinate(point["@_lat"], "latitude", position),
    lon: readCoordinate(point["@_lon"], "longitude", position),
    ...(altitude !== undefined && { altitude }),
  };
};

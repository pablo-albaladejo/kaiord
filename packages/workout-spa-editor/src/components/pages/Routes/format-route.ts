import type { Locale } from "@kaiord/i18n";

import type { KRD } from "../../../types/krd";

const METERS_PER_KM = 1000;

/** A distance in meters as kilometers with one decimal: "10.0 km". */
export const formatRouteDistance = (meters: number, locale: Locale): string => {
  const km = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(meters / METERS_PER_KM);
  return `${km} km`;
};

/** An elevation gain in whole meters: "300 m". */
export const formatRouteGain = (meters: number, locale: Locale): string =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(meters)} m`;

/**
 * A length along a Route: whole meters under a kilometer ("300 m"),
 * kilometers with one decimal from there ("1.5 km").
 */
export const formatRouteLength = (meters: number, locale: Locale): string =>
  meters < METERS_PER_KM
    ? formatRouteGain(meters, locale)
    : formatRouteDistance(meters, locale);

/** A gradient in percent with one decimal, signed downhill: "-6.0%". */
export const formatRouteGradient = (percent: number, locale: Locale): string =>
  new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(percent / 100);

/** The name the file gave the Route, or `undefined` when it gave none. */
export const routeNameOf = (krd: KRD): string | undefined => {
  const course = krd.extensions?.course;
  if (typeof course !== "object" || course === null) return undefined;
  const name: unknown = (course as { name?: unknown }).name;
  return typeof name === "string" && name.trim() !== "" ? name : undefined;
};

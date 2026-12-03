import type { AltitudeProfile } from "./altitude-profile";

/** Gradients from `from` (included) to `under` (excluded), in percent. */
export type GradientBand = { from: number; under: number };

/** Where to look: steps already `taken` by a Stretch are left alone. */
export type RunSearch = {
  profile: AltitudeProfile;
  band: GradientBand;
  taken: boolean[];
};

export const holds = (
  { from, under }: GradientBand,
  gradient: number
): boolean => gradient >= from && gradient < under;

export const stepsOf = ({ distances }: AltitudeProfile): number =>
  distances.length - 1;

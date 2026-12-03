import type { z } from "zod";

import { healthFileTypes } from "../file-type";

/** `track` arrived with format version 2.1. */
const TRACK_SINCE = { major: 2, minor: 1 };

const healthTypes = healthFileTypes as readonly string[];

const declaresTrackVersion = (version: string): boolean => {
  const [major = 0, minor = 0] = version.split(".").map(Number);
  if (major !== TRACK_SINCE.major) return major > TRACK_SINCE.major;
  return minor >= TRACK_SINCE.minor;
};

type TrackCarrier = { version: string; type: string; track?: unknown };

/**
 * Document-level rules for `track`: no health type carries one, and a
 * document that carries one declares the format version that introduced it.
 */
export const checkTrackPlacement = (
  value: TrackCarrier,
  ctx: z.RefinementCtx
): void => {
  if (value.track === undefined) return;
  if (healthTypes.includes(value.type)) {
    ctx.addIssue({
      code: "custom",
      message: `KRD type "${value.type}" must omit track (a track is the path of a Route).`,
      path: ["track"],
    });
  }
  if (!declaresTrackVersion(value.version)) {
    ctx.addIssue({
      code: "custom",
      message: `A KRD that carries track must declare version 2.1 or later, not "${value.version}".`,
      path: ["version"],
    });
  }
};

import type { z } from "zod";

/** `track` arrived with format version 2.1. */
const TRACK_SINCE = { major: 2, minor: 1 };

const declaresTrackVersion = (version: string): boolean => {
  const [major = 0, minor = 0] = version.split(".").map(Number);
  if (major !== TRACK_SINCE.major) return major > TRACK_SINCE.major;
  return minor >= TRACK_SINCE.minor;
};

type TrackCarrier = { version: string; type: string; track?: unknown };

/**
 * Document-level rules for `track`: only a `course` carries one (ADR 0007),
 * and a document that carries one declares the format version that
 * introduced it. Starting strict is the reversible choice: another type can
 * be allowed a track later, but one allowed now could never be refused,
 * because every published file stays readable.
 */
export const checkTrackPlacement = (
  value: TrackCarrier,
  ctx: z.RefinementCtx
): void => {
  if (value.track === undefined) return;
  if (value.type !== "course") {
    ctx.addIssue({
      code: "custom",
      message: `KRD type "${value.type}" must omit track (only a course carries the path of a Route).`,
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

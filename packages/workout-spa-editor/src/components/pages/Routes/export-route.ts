import type { KRD } from "../../../types/krd";
import { downloadWorkout } from "../../../utils/export-workout";
import { sanitizeFilename } from "../../../utils/save-workout.helpers";
import { routeNameOf } from "./format-route";

const KRD_FORMAT = "krd";
const UNNAMED_FILE = "route";
/** What `sanitizeFilename` returns when a name leaves nothing to keep. */
const SANITIZER_FALLBACK = "workout";

/** The file name of an exported Route: its name made safe, or "route". */
export const routeFilename = (krd: KRD): string => {
  const safe = sanitizeFilename(routeNameOf(krd) ?? "");
  return `${safe === SANITIZER_FALLBACK ? UNNAMED_FILE : safe}.${KRD_FORMAT}`;
};

/**
 * Hands the athlete a Route as a KRD file: the stored KRD as it is, so
 * nothing is lost and there is nothing to warn about.
 */
export const exportRoute = (krd: KRD): void => {
  const json = JSON.stringify(krd, null, 2);
  downloadWorkout(
    new TextEncoder().encode(json),
    routeFilename(krd),
    KRD_FORMAT
  );
};

import type { KRD } from "../../../types/krd";
import { downloadWorkout } from "../../../utils/export-workout";
import { sanitizeFilename } from "../../../utils/save-workout.helpers";
import { routeNameOf } from "./format-route";

const KRD_FORMAT = "krd";
const UNNAMED_FILE = "route";

/**
 * The file name of an exported Route: its name made safe, or "route" when
 * it has no name or its name leaves nothing a file name can keep.
 */
export const routeFilename = (krd: KRD): string =>
  `${sanitizeFilename(routeNameOf(krd) ?? "", UNNAMED_FILE)}.${KRD_FORMAT}`;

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

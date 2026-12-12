import type { KRD } from "@kaiord/core";
import { createKrdValidationError } from "@kaiord/core";

import { hasGpxTrack } from "./gpx-track";

/** GPX is written for a recorded activity with at least one position. */
export const assertHasGpxTrack = (krd: KRD): void => {
  if (hasGpxTrack(krd)) return;
  const field = krd.type === "recorded_activity" ? "records" : "type";
  throw createKrdValidationError("This KRD has no track to write as GPX", [
    {
      field,
      message:
        field === "type"
          ? `GPX is written for a recorded activity, not a ${krd.type}`
          : "No record has a position",
    },
  ]);
};

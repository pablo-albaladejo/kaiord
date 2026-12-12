import type { KRDTrack } from "../schemas/krd";
import type { Bend } from "./path-bends";
import { bendsOf } from "./path-bends";
import {
  TIGHT_TURN_MAX_LENGTH_M,
  TIGHT_TURN_MIN_HEADING_CHANGE_DEG,
} from "./route-thresholds";

// A corner of exactly the minimum, read back from coordinates, can come out
// a rounding error short. This is arithmetic slack, not a threshold to tune.
const ROUNDING_SLACK_DEG = 1e-6;
const MIN_HEADING_CHANGE_DEG =
  TIGHT_TURN_MIN_HEADING_CHANGE_DEG - ROUNDING_SLACK_DEG;

/** A counted turn: which way it went and where the path is clear of it. */
type Turn = { direction: -1 | 1; until: number };

/**
 * The tight turn that completes at bend `last`, looking back no further
 * than bend `first` and no longer than a tight turn may be. The heading
 * change is the net of the bends, so a wobble left then right is no turn.
 * The turn runs from where its first bend still had the old heading to
 * where its last bend settled on the new one.
 */
const turnEndingAt = (
  bends: Bend[],
  first: number,
  last: number
): Turn | undefined => {
  const end = bends[last]?.settled ?? 0;
  let change = 0;
  for (let i = last; i >= first; i--) {
    const bend = bends[i];
    if (!bend || end - bend.at > TIGHT_TURN_MAX_LENGTH_M) return undefined;
    change += bend.change;
    if (Math.abs(change) >= MIN_HEADING_CHANGE_DEG) {
      return {
        direction: change < 0 ? -1 : 1,
        until: bend.at + TIGHT_TURN_MAX_LENGTH_M,
      };
    }
  }
  return undefined;
};

/**
 * How many tight turns a track has, from the shape of its path alone, so
 * it needs no altitude. A tight turn is a heading change of at least
 * `TIGHT_TURN_MIN_HEADING_CHANGE_DEG` made within `TIGHT_TURN_MAX_LENGTH_M`
 * of path.
 *
 * One bend of the road is one turn: once a turn is counted, the path that
 * keeps turning the same way inside the same `TIGHT_TURN_MAX_LENGTH_M` is
 * still that turn, so a hairpin counts once. Turning back the other way
 * starts a new one, so an S-bend counts twice.
 */
export const countTightTurns = (track: KRDTrack): number => {
  const bends = bendsOf(track);
  let count = 0;
  let first = 0;
  let counted: Turn | undefined;
  bends.forEach((bend, index) => {
    const sameTurn =
      counted !== undefined &&
      bend.at <= counted.until &&
      Math.sign(bend.change) === counted.direction;
    const turn = sameTurn ? undefined : turnEndingAt(bends, first, index);
    if (turn) {
      count++;
      counted = turn;
    }
    if (sameTurn || turn) first = index + 1;
  });
  return count;
};

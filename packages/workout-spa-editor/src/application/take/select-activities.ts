import type { ActivityRepository } from "../../ports/activity-repository";
import { activityKrd } from "./activity-krd";
import type { TakeItem } from "./take";

/** An inclusive range of Days, as `YYYY-MM-DD`. */
export type DayRange = { start: string; end: string };

const EVERY_DAY: DayRange = { start: "0000-01-01", end: "9999-12-31" };

/**
 * The Activities of a profile within a range of Days (every Day when none
 * is given), in date order, as a selection a Take can write.
 */
export const selectActivities = async (
  activities: ActivityRepository,
  profileId: string,
  range: DayRange = EVERY_DAY
): Promise<Array<TakeItem>> => {
  const rows = await activities.getByProfileAndDateRange(
    profileId,
    range.start,
    range.end
  );
  return [...rows]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((record) => ({
      krd: activityKrd(record),
      fileName: `${record.date}-${record.id}.krd`,
    }));
};

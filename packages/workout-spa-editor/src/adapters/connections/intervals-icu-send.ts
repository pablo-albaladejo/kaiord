/**
 * Sends a workout to the athlete's intervals.icu calendar through the
 * official API: `POST /api/v1/athlete/0/events` (athlete `0` is the one the
 * key belongs to), HTTP Basic with user `API_KEY`, a `WORKOUT` event whose
 * `file_contents` is the ZWO file (intervals.icu builds workouts from zwo,
 * mrc and erg files). A 2xx is sent, a 401/403 is the key refused, and
 * anything else, a dropped connection included, is intervals.icu not
 * answering. `fetch` is injectable for tests.
 */
import type {
  IntervalsAnswer,
  IntervalsWorkoutEvent,
} from "../../application/intervals/intervals-send.port";

const EVENTS_URL =
  "https://intervals.icu/api/v1/athlete/0/events?upsertOnUid=false";
const REQUEST_TIMEOUT_MS = 10000;
const KEY_REFUSED = new Set([401, 403]);

/** intervals.icu's activity type for the sports a ZWO carries. */
const TYPE_FOR_SPORT: Record<string, string> = {
  cycling: "Ride",
  running: "Run",
};

const bodyOf = (event: IntervalsWorkoutEvent) =>
  JSON.stringify({
    category: "WORKOUT",
    start_date_local: `${event.date}T00:00:00`,
    type: TYPE_FOR_SPORT[event.sport] ?? "Workout",
    name: event.name,
    filename: event.fileName,
    file_contents: event.zwo,
  });

export const postIntervalsIcuWorkout = async (
  credential: string,
  event: IntervalsWorkoutEvent,
  fetchFn: typeof fetch = fetch
): Promise<IntervalsAnswer> => {
  try {
    const response = await fetchFn(EVENTS_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`API_KEY:${credential}`)}`,
        "Content-Type": "application/json",
      },
      body: bodyOf(event),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.ok) return "sent";
    return KEY_REFUSED.has(response.status) ? "refused" : "not-answering";
  } catch {
    return "not-answering";
  }
};

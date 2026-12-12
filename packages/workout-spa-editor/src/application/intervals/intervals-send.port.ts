/**
 * What the App hands intervals.icu for one workout, and how intervals.icu
 * answered: sent, the athlete's key refused, or not answering.
 */
export type IntervalsWorkoutEvent = {
  date: string;
  name: string;
  sport: string;
  fileName: string;
  zwo: string;
};

export type IntervalsAnswer = "sent" | "refused" | "not-answering";

export type PostIntervalsWorkout = (
  credential: string,
  event: IntervalsWorkoutEvent
) => Promise<IntervalsAnswer>;

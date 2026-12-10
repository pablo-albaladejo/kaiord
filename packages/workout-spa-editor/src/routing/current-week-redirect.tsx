import { Redirect } from "wouter";

import { getCurrentWeekId } from "../utils/week-utils";

/**
 * The default view: the current week's calendar. `replace` keeps the alias
 * that redirected out of the history, so Back never bounces through it.
 */
export function CurrentWeekRedirect() {
  return <Redirect to={`/calendar/${getCurrentWeekId()}`} replace />;
}

import type { Analytics } from "@kaiord/core";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Route, Switch } from "wouter";

import { RouteSpinner } from "./components/atoms/RouteSpinner";
import { RouteErrorBoundary } from "./components/molecules/RouteErrorBoundary";
import {
  AthletePage,
  AthletesPage,
  CalendarPage,
  ChatPage,
  ConnectionsPage,
  ConvertPage,
  DailyPage,
  EditorPage,
  HealthSubRouter,
  LibraryPage,
  NewWorkoutRoute,
  NutritionPage,
  RoutesPage,
  SettingsPage,
  WorkoutDetail,
  ZonesPage,
} from "./lazy-pages";
import { capabilityHome } from "./lib/capabilities/capability-catalogue";
import { CurrentWeekRedirect } from "./routing/current-week-redirect";
import { LegacyTodayRedirect } from "./routing/legacy-today-redirect";

export type AppRoutesProps = { analytics: Analytics };

export function AppRoutes({ analytics }: AppRoutesProps) {
  const guard = (node: ReactNode) => (
    <RouteErrorBoundary analytics={analytics}>{node}</RouteErrorBoundary>
  );

  // The default view, where unknown routes settle too (the last route).
  const toCurrentWeek = <CurrentWeekRedirect />;

  return (
    <Suspense fallback={<RouteSpinner />}>
      <Switch>
        {/* Default view: the current week's calendar (1-hop). */}
        <Route path="/">{toCurrentWeek}</Route>
        <Route path="/daily">{guard(<DailyPage />)}</Route>
        {/* Legacy alias: the page was renamed /today → /daily; preserve ?date=. */}
        <Route path="/today" component={LegacyTodayRedirect} />
        {/* Bare /calendar is intentionally a non-durable alias for the
            CURRENT week: one URL family, one view (consensus plan, ADR).
            `replace` avoids a back-button re-bounce trap. */}
        <Route path="/calendar">{toCurrentWeek}</Route>
        <Route path="/calendar/:weekId">{guard(<CalendarPage />)}</Route>
        <Route path="/athlete">{guard(<AthletePage />)}</Route>
        <Route path="/athlete/zones/:sport">{guard(<ZonesPage />)}</Route>
        <Route path="/athletes">{guard(<AthletesPage />)}</Route>
        <Route path="/nutrition">{guard(<NutritionPage />)}</Route>
        <Route path="/chat/:conversationId?">
          {(params) =>
            guard(<ChatPage conversationId={params.conversationId} />)
          }
        </Route>
        <Route path={capabilityHome("templates")}>
          {guard(<LibraryPage />)}
        </Route>
        <Route path={capabilityHome("routes")}>{guard(<RoutesPage />)}</Route>
        <Route path="/workout/new">{guard(<NewWorkoutRoute />)}</Route>
        <Route path="/workout/view/:id">
          {(params) => guard(<WorkoutDetail id={params.id} />)}
        </Route>
        <Route path="/workout/:id">
          {(params) => guard(<EditorPage id={params.id} />)}
        </Route>
        <Route path="/connections">{guard(<ConnectionsPage />)}</Route>
        {/* One URL family for the whole Settings shell: the bare path is the
            index, a section segment opens that section's panel (beside the
            index on desktop). Retired sections (`/settings/data-hub`,
            `/settings/extensions`) redirect to Connections from inside the
            page — see `retiredSectionTarget`. */}
        <Route path="/settings/:section?">{guard(<SettingsPage />)}</Route>
        {/* Converter deep link from the docs (`?from=&to=` in the fragment
            query). Isolated from the editor: nothing is stored. */}
        <Route path="/convert">{guard(<ConvertPage />)}</Route>
        <Route path="/health/*?">
          {guard(<HealthSubRouter analytics={analytics} />)}
        </Route>
        <Route>{toCurrentWeek}</Route>
      </Switch>
    </Suspense>
  );
}

import { useRoutesLive } from "../../hooks/use-routes-live";
import { useTranslate } from "../../i18n/use-translate";
import { ROUTE_HEADING_ATTR } from "../../routing/constants";
import { AddRouteButton } from "./Routes/AddRouteButton";
import { RouteAddNotice } from "./Routes/RouteAddNotice";
import { RouteCard } from "./Routes/RouteCard";
import { RoutesEmptyState } from "./Routes/RoutesEmptyState";
import { useAddRoute } from "./Routes/use-add-route";

const MUTED_CLASS = "m-0 py-8 text-center text-[13.5px] text-ink-muted";

/**
 * "Your routes": the active athlete's Routes, each as a card, and Add, the
 * screen's one primary action. The heading is rendered before the Routes
 * are read so the focus set on a route change has a stable target.
 */
export default function RoutesPage() {
  const t = useTranslate("routes");
  const live = useRoutesLive();
  const { add, failures, dismissFailures } = useAddRoute(
    live?.profileId ?? null
  );

  return (
    <div className="space-y-4 p-4" data-testid="routes-page">
      <div className="flex flex-wrap items-center gap-3">
        <h1
          tabIndex={-1}
          {...{ [ROUTE_HEADING_ATTR]: "" }}
          className="m-0 flex-1 text-[24px] font-semibold tracking-[-0.026em] text-ink-strong"
        >
          {t("page.title")}
        </h1>
        <AddRouteButton
          onAdd={(files) => void add(files)}
          disabled={!live?.profileId}
        />
      </div>
      {live === undefined && <p className={MUTED_CLASS}>{t("page.loading")}</p>}
      <RouteAddNotice failures={failures} onDismiss={dismissFailures} />
      {live?.routes.length === 0 && <RoutesEmptyState />}
      {live !== undefined && live.routes.length > 0 && (
        <ul className="m-0 list-none space-y-3 p-0">
          {live.routes.map((route) => (
            <li key={route.id}>
              <RouteCard route={route} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { useTranslate } from "../../../i18n/use-translate";
import type { RouteRecord } from "../../../types/route";
import { Button } from "../../atoms/Button";
import { exportRoute } from "./export-route";
import { useDeleteRouteWithUndo } from "./use-delete-route-with-undo";

export type RouteActionsProps = {
  route: RouteRecord;
  /** The name the card shows, so each action says which Route it acts on. */
  name: string;
};

/**
 * What the athlete can do with one Route: take it out as a file, or remove
 * it. Removing never asks first; it offers undo instead.
 */
export function RouteActions({ route, name }: RouteActionsProps) {
  const t = useTranslate("routes");
  const deleteRoute = useDeleteRouteWithUndo();

  return (
    <div className="flex shrink-0 gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t("card.exportLabel", { name })}
        onClick={() => exportRoute(route.krd)}
      >
        {t("card.export")}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t("card.deleteLabel", { name })}
        onClick={() => void deleteRoute(route)}
      >
        {t("card.delete")}
      </Button>
    </div>
  );
}

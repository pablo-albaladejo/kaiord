import { useCallback } from "react";

import { usePersistence } from "../../../contexts/persistence-context";
import { useToastContext } from "../../../contexts/ToastContext";
import { useTranslate } from "../../../i18n/use-translate";
import { logFailure } from "../../../lib/log-failure";
import type { RouteRecord } from "../../../types/route";

/** How long the Undo of a Route delete stays on screen. */
export const UNDO_ROUTE_DELETE_MS = 10_000;

const UNDO_CLASS =
  "inline-flex h-8 shrink-0 items-center justify-center rounded-md px-3 text-sm font-medium hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/20";

/**
 * Removes a Route at once, without asking, then offers Undo, which writes
 * the same record back: its KRD, its description and when it was added.
 * Routes stay on this device, so there is no tombstone to outlive. A
 * delete that fails says so and leaves the Route where it was.
 */
export function useDeleteRouteWithUndo() {
  const { routes } = usePersistence();
  const { toast } = useToastContext();
  const t = useTranslate("routes");

  return useCallback(
    async (route: RouteRecord): Promise<void> => {
      try {
        await routes.delete(route.id);
      } catch (error) {
        logFailure("routes-delete", error);
        toast({ title: t("delete.failed"), variant: "error" });
        return;
      }
      const restore = () =>
        routes
          .put(route)
          .catch((error: unknown) => logFailure("routes-restore", error));
      toast({
        title: t("delete.done"),
        variant: "info",
        duration: UNDO_ROUTE_DELETE_MS,
        action: (
          <button type="button" onClick={restore} className={UNDO_CLASS}>
            {t("delete.undo")}
          </button>
        ),
      });
    },
    [routes, toast, t]
  );
}

import type { RouteDescription } from "@kaiord/core/route";
import { useEffect, useState } from "react";

import { usePersistence } from "../../../contexts/persistence-context";
import { logFailure } from "../../../lib/log-failure";
import type { RouteRecord } from "../../../types/route";

/**
 * The Terrain trait list this App can name. Typed from the description
 * itself, so it stops compiling the day the core's list moves on.
 */
const TRAIT_LIST_VERSION: RouteDescription["traitListVersion"] = 1;

const isCurrent = (description: RouteDescription): boolean =>
  (description.traitListVersion as unknown) === TRAIT_LIST_VERSION;

/**
 * The description to show for a Route. The stored one is a cache: when an
 * older Terrain trait list produced it, it is worked out again from the
 * stored KRD, shown, and kept. `undefined` until then, and for good when
 * the KRD can no longer be described, so an old identifier is never shown.
 */
export const useCurrentDescription = (
  route: RouteRecord
): RouteDescription | undefined => {
  const { routes } = usePersistence();
  const [recomputed, setRecomputed] = useState<RouteDescription>();
  const stale = !isCurrent(route.description);

  useEffect(() => {
    if (!stale) return undefined;
    let shown = true;
    const refresh = async () => {
      const { describeRoute } = await import("@kaiord/core/route");
      const description = describeRoute(route.krd);
      if (shown) setRecomputed(description);
      await routes.put({ ...route, description });
    };
    refresh().catch((error: unknown) => logFailure("routes-describe", error));
    return () => {
      shown = false;
    };
  }, [route, routes, stale]);

  return stale ? recomputed : route.description;
};

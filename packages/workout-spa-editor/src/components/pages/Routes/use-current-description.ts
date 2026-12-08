import type { RouteDescription } from "@kaiord/core/route";
import { useEffect, useState } from "react";

import { refreshRouteDescription } from "../../../application/routes/refresh-route-description";
import { usePersistence } from "../../../contexts/persistence-context";
import { logFailure } from "../../../lib/log-failure";
import type {
  RouteRecord,
  StoredRouteDescription,
} from "../../../types/route";

/**
 * The Terrain trait list this App can name. Typed from the description
 * itself, so it stops compiling the day the core's list moves on.
 */
const TRAIT_LIST_VERSION: RouteDescription["traitListVersion"] = 1;

const isCurrent = (
  description: StoredRouteDescription
): description is RouteDescription =>
  description.traitListVersion === TRAIT_LIST_VERSION;

/**
 * The description to show for a Route. The stored one is a cache: when an
 * older Terrain trait list produced it, it is worked out again from the
 * stored KRD, shown, and kept. `undefined` until then, and for good when
 * the KRD can no longer be described, so an old identifier is never shown.
 *
 * The work is keyed on the Route's id and the stored list version, not on
 * the record, so another Route changing never starts it again, and a Route
 * that cannot be described is tried once for the row as it is stored.
 */
export const useCurrentDescription = (
  route: RouteRecord
): RouteDescription | undefined => {
  const persistence = usePersistence();
  const [recomputed, setRecomputed] = useState<RouteDescription>();
  const { id, description } = route;
  const storedVersion = description.traitListVersion;

  useEffect(() => {
    if (storedVersion === TRAIT_LIST_VERSION) return undefined;
    let shown = true;
    const refresh = async () => {
      const { describeRoute } = await import("@kaiord/core/route");
      const fresh = await refreshRouteDescription(
        persistence,
        id,
        describeRoute
      );
      if (shown) setRecomputed(fresh);
    };
    refresh().catch((error: unknown) => logFailure("routes-describe", error));
    return () => {
      shown = false;
    };
  }, [id, storedVersion, persistence]);

  return isCurrent(description) ? description : recomputed;
};

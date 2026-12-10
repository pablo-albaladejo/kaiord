/**
 * refreshRouteDescription — application use case.
 *
 * Works a Route's description out again from its stored KRD and keeps it.
 * The Route is read and written in one transaction, so a Route deleted
 * while the description code was loading is not written back, and the row
 * kept is the one in the store, not a copy held by the screen. Returns
 * the new description, or `undefined` when the Route is gone. Throws, and
 * writes nothing, when the KRD can no longer be described.
 */

import type { RouteDescription } from "@kaiord/core/route";

import type { PersistencePort } from "../../ports/persistence-port";
import type { KRD } from "../../types/krd";

type Refresher = Pick<PersistencePort, "routes" | "transaction">;

export const refreshRouteDescription = (
  persistence: Refresher,
  routeId: string,
  describe: (krd: KRD) => RouteDescription
): Promise<RouteDescription | undefined> =>
  persistence.transaction(async () => {
    const route = await persistence.routes.getById(routeId);
    if (!route) return undefined;
    const description = describe(route.krd);
    await persistence.routes.put({ ...route, description });
    return description;
  });

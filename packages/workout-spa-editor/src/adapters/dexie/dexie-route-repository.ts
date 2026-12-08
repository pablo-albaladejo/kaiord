import type { RouteRepository } from "../../ports/route-repository";
import type { RouteRecord } from "../../types/route";
import type { KaiordDatabase } from "./dexie-database";

/** The Routes of one profile, most recently added first. */
export const readRoutesOf = async (
  db: KaiordDatabase,
  profileId: string
): Promise<RouteRecord[]> => {
  const rows = await db
    .table<RouteRecord>("routes")
    .where("profileId")
    .equals(profileId)
    .sortBy("addedAt");
  return rows.reverse();
};

/** The v42 `routes` store, one row per Route. */
export const createDexieRouteRepository = (
  db: KaiordDatabase
): RouteRepository => {
  const table = () => db.table<RouteRecord>("routes");
  return {
    listByProfile: (profileId) => readRoutesOf(db, profileId),
    getById: (id) => table().get(id),
    put: async (route) => {
      await table().put(route);
    },
    delete: (id) => table().delete(id),
    deleteByProfile: async (profileId) => {
      await table().where("profileId").equals(profileId).delete();
    },
  };
};

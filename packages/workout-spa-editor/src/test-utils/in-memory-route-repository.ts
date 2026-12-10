import type { RouteRepository } from "../ports/route-repository";
import type { RouteRecord } from "../types/route";

export const createInMemoryRouteRepository = (): RouteRepository => {
  const rows = new Map<string, RouteRecord>();
  return {
    listByProfile: async (profileId) =>
      [...rows.values()]
        .filter((route) => route.profileId === profileId)
        .sort((a, b) => b.addedAt.localeCompare(a.addedAt)),
    getById: async (id) => rows.get(id),
    put: async (route) => {
      rows.set(route.id, route);
    },
    delete: async (id) => {
      rows.delete(id);
    },
    deleteByProfile: async (profileId) => {
      for (const [id, route] of rows)
        if (route.profileId === profileId) rows.delete(id);
    },
  };
};

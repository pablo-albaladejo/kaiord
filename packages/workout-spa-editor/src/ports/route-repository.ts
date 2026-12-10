import type { RouteRecord } from "../types/route";

/** The athlete's Routes, one row per Route, each owned by one profile. */
export type RouteRepository = {
  /** The Routes of one profile, most recently added first. */
  listByProfile: (profileId: string) => Promise<RouteRecord[]>;
  /** One Route, or `undefined` when it is not kept (any more). */
  getById: (id: string) => Promise<RouteRecord | undefined>;
  put: (route: RouteRecord) => Promise<void>;
  /** Removes one Route; a no-op when it is already gone. */
  delete: (id: string) => Promise<void>;
  /** Bulk-delete every Route of a profile (profile-delete cascade). */
  deleteByProfile: (profileId: string) => Promise<void>;
};

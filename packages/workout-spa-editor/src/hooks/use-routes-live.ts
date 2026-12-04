/**
 * useRoutesLive — the active athlete's Routes, read live from Dexie.
 *
 * The active athlete and their Routes are read in ONE `useLiveQuery`
 * callback, so a switch of athlete never shows one athlete's Routes under
 * another. `undefined` while loading; `profileId` is `null` with no athlete.
 */

import { useLiveQuery } from "dexie-react-hooks";

import { db } from "../adapters/dexie/dexie-database";
import { readRoutesOf } from "../adapters/dexie/dexie-route-repository";
import type { RouteRecord } from "../types/route";

export type RoutesLive = {
  profileId: string | null;
  /** Most recently added first. */
  routes: RouteRecord[];
};

export const useRoutesLive = (): RoutesLive | undefined =>
  useLiveQuery<RoutesLive>(async () => {
    const idRow = await db.table("meta").get("activeProfileId");
    const profileId = (idRow?.value ?? null) as string | null;
    const routes = profileId ? await readRoutesOf(db, profileId) : [];
    return { profileId, routes };
  }, []);

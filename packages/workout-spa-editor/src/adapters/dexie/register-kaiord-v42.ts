import type Dexie from "dexie";

/** Only the new store; Dexie keeps every other store as v41 declared it. */
export const V42_STORES = { routes: "id, profileId" };

// v42 — the athlete's Routes, one row per Route (`types/route`). Additive
// and schema-only. Device-local: a Route says where the athlete rides, so
// the store is in `DEVICE_LOCAL_TABLES` and never reaches the snapshot.
export const registerV42 = (db: Pick<Dexie, "version">): void => {
  db.version(42).stores(V42_STORES);
};

/**
 * A Route as the App keeps it (GLOSSARY.md): one row per Route in its own
 * store, owned by one athlete. The KRD course is the source of truth; the
 * description is what `describeRoute` said about it when it was stored, a
 * cache that can always be worked out again from the KRD. Routes stay on
 * this device: they are in neither the sync snapshot nor a backup file.
 */
import type { RouteDescription } from "@kaiord/core/route";

import type { KRD } from "./krd";

/**
 * A description as it is found in the store: an older App may have written
 * it from an older Terrain trait list, so its version is any number until
 * it is checked against the list this App can name.
 */
export type StoredRouteDescription = Omit<
  RouteDescription,
  "traitListVersion"
> & { traitListVersion: number };

export type RouteRecord = {
  id: string;
  profileId: string;
  /** A KRD of type `course` carrying the Route's `track`. */
  krd: KRD;
  description: StoredRouteDescription;
  /** ISO 8601, the moment the athlete added it. */
  addedAt: string;
};

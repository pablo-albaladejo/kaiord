/**
 * addRoute — application use case.
 *
 * Reads one GPX file into a KRD course, describes its terrain and keeps
 * both for one athlete. Nothing leaves the device: the reader and the
 * description are pure, and the only write is the `RouteRepository` put.
 * Throws when the file cannot be read or described; nothing is kept then.
 * The description code is loaded on the first Route added, so first load
 * does not carry it.
 */

import type { RouteRepository } from "../../ports/route-repository";
import type { KRD } from "../../types/krd";
import type { RouteRecord } from "../../types/route";

export type AddRouteDeps = {
  routes: RouteRepository;
  /** Reads the text of a GPX file into a KRD course. */
  readGpx: (text: string) => Promise<KRD>;
  clock: () => string;
  newId: () => string;
};

export type AddRouteInput = {
  profileId: string;
  /** The text of the GPX file. */
  gpx: string;
};

export const addRoute = async (
  deps: AddRouteDeps,
  { profileId, gpx }: AddRouteInput
): Promise<RouteRecord> => {
  const krd = await deps.readGpx(gpx);
  const { describeRoute } = await import("@kaiord/core/route");
  const route: RouteRecord = {
    id: deps.newId(),
    profileId,
    krd,
    description: describeRoute(krd),
    addedAt: deps.clock(),
  };
  await deps.routes.put(route);
  return route;
};

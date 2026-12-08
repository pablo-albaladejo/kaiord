/**
 * addRoutes — application use case.
 *
 * Adds several GPX files in one go, one after another, in the order given.
 * A file that cannot be read or described is counted under the reason it
 * failed for and the rest are still added. Only the reason is kept: never
 * the file's name, its contents or the exception's text.
 */

import type { AddRouteDeps } from "./add-route";
import { addRoute } from "./add-route";
import type { RouteAddFailure } from "./route-add-failure";
import { routeAddFailureOf } from "./route-add-failure";

/** What a chosen file must offer: its text. A browser `File` does. */
export type RouteFile = { text: () => Promise<string> };

export type AddRoutesInput = {
  profileId: string;
  files: ReadonlyArray<RouteFile>;
};

export type AddRoutesResult = {
  added: number;
  /** One entry per file that was not added, in the order they were given. */
  failures: RouteAddFailure[];
};

export const addRoutes = async (
  deps: AddRouteDeps,
  { profileId, files }: AddRoutesInput
): Promise<AddRoutesResult> => {
  const result: AddRoutesResult = { added: 0, failures: [] };
  for (const file of files) {
    try {
      await addRoute(deps, { profileId, gpx: await file.text() });
      result.added += 1;
    } catch (error) {
      result.failures.push(routeAddFailureOf(error));
    }
  }
  return result;
};

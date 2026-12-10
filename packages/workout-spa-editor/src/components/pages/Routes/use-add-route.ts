import { useCallback, useState } from "react";

import { addRoutes } from "../../../application/routes/add-routes";
import type { RouteAddFailure } from "../../../application/routes/route-add-failure";
import { usePersistence } from "../../../contexts/persistence-context";
import { logger } from "../../../utils/logger";
import { readGpxCourse } from "../../../utils/read-gpx-course";

const FAILURE_LOG = "[failure]";
const NO_ATHLETE_LOG = { where: "routes-add", reason: "no_athlete" };

export type AddRoutes = {
  add: (files: File[]) => Promise<void>;
  /** Why each file of the last Add that was not added failed. */
  failures: RouteAddFailure[];
  dismissFailures: () => void;
};

/**
 * Adds GPX files to the active athlete's Routes. The files are read in the
 * browser and kept through the persistence port; the list shows them from
 * its own live read. With no athlete to add them to, every file counts as
 * one that could not be read. Only the reasons of the files that failed come back,
 * and only those reach the console: never a name or an exception's text.
 */
export const useAddRoute = (profileId: string | null): AddRoutes => {
  const persistence = usePersistence();
  const [failures, setFailures] = useState<RouteAddFailure[]>([]);

  const add = useCallback(
    async (files: File[]): Promise<void> => {
      if (profileId === null) {
        files.forEach(() => logger.error(FAILURE_LOG, NO_ATHLETE_LOG));
        setFailures(files.map(() => "unreadable"));
        return;
      }
      setFailures([]);
      const result = await addRoutes(
        {
          routes: persistence.routes,
          readGpx: readGpxCourse,
          clock: () => new Date().toISOString(),
          newId: () => crypto.randomUUID(),
        },
        { profileId, files }
      );
      for (const reason of result.failures) {
        logger.error(FAILURE_LOG, { where: "routes-add", reason });
      }
      setFailures(result.failures);
    },
    [persistence, profileId]
  );
  const dismissFailures = useCallback(() => setFailures([]), []);

  return { add, failures, dismissFailures };
};

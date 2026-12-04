import { useCallback } from "react";

import { addRoute } from "../../../application/routes/add-route";
import { usePersistence } from "../../../contexts/persistence-context";
import { logFailure } from "../../../lib/log-failure";
import { readGpxCourse } from "../../../utils/read-gpx-course";

/**
 * Adds one GPX file to the active athlete's Routes. The file is read in the
 * browser and kept through the persistence port; the list shows it from its
 * own live read, so nothing is returned.
 */
export const useAddRoute = (profileId: string | null) => {
  const persistence = usePersistence();
  return useCallback(
    async (file: File): Promise<void> => {
      if (profileId === null) return;
      try {
        await addRoute(
          {
            routes: persistence.routes,
            readGpx: readGpxCourse,
            clock: () => new Date().toISOString(),
            newId: () => crypto.randomUUID(),
          },
          { profileId, gpx: await file.text() }
        );
      } catch (error) {
        logFailure("routes-add", error);
      }
    },
    [persistence, profileId]
  );
};

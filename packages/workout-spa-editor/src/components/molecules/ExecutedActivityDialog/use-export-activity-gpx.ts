import type { KRD, LossReport } from "@kaiord/core";
import { useState } from "react";

import { take, type TakeFile } from "../../../application/take/take";
import { logFailure } from "../../../lib/log-failure";
import { downloadBytes } from "../../../utils/download-bytes";
import { GPX_MIME_TYPE, gpxTakeTarget } from "../../../utils/gpx-take-target";
import { sanitizeFilename } from "../../../utils/save-workout.helpers";

type Held = { notice: LossReport; files: ReadonlyArray<TakeFile> };

const deliver = (files: ReadonlyArray<TakeFile>) => {
  for (const file of files) downloadBytes(file.bytes, file.name, GPX_MIME_TYPE);
};

/**
 * Export an Activity's track to GPX through the Take use case: the file
 * goes at once when GPX drops nothing; otherwise it is held for the Loss
 * notice and goes only when the athlete confirms.
 */
export const useExportActivityGpx = (krd: KRD, name: string) => {
  const [held, setHeld] = useState<Held | null>(null);
  const [failed, setFailed] = useState(false);

  const exportGpx = async () => {
    setFailed(false);
    try {
      const fileName = `${sanitizeFilename(name)}.gpx`;
      const result = await take([{ krd, fileName }], await gpxTakeTarget());
      if (result.lossNotice.items.length === 0) deliver(result.files);
      else setHeld({ notice: result.lossNotice, files: result.files });
    } catch (error) {
      logFailure("export-gpx", error);
      setFailed(true);
    }
  };

  const confirm = () => {
    if (held) deliver(held.files);
    setHeld(null);
  };

  return { exportGpx, held, failed, confirm, cancel: () => setHeld(null) };
};

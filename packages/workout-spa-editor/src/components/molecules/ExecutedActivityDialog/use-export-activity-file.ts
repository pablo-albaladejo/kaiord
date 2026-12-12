import type { KRD, LossReport } from "@kaiord/core";
import { useState } from "react";

import {
  take,
  type TakeFile,
  type TakeTarget,
} from "../../../application/take/take";
import { logFailure } from "../../../lib/log-failure";
import { downloadBytes } from "../../../utils/download-bytes";

type Held = { notice: LossReport; files: ReadonlyArray<TakeFile> };

/** One file an Activity can be exported to: its target, name and type. */
export type ActivityFileExport = {
  target: () => Promise<TakeTarget>;
  fileName: string;
  mime: string;
  failure: string;
};

/**
 * Export an Activity to one file through the Take use case: the file goes
 * at once when the format drops nothing; otherwise it is held for the
 * Loss notice and goes only when the athlete confirms.
 */
export const useExportActivityFile = (krd: KRD, file: ActivityFileExport) => {
  const [held, setHeld] = useState<Held | null>(null);
  const [failed, setFailed] = useState(false);
  const deliver = (files: ReadonlyArray<TakeFile>) => {
    for (const f of files) downloadBytes(f.bytes, f.name, file.mime);
  };

  const exportFile = async () => {
    setFailed(false);
    try {
      const item = { krd, fileName: file.fileName };
      const result = await take([item], await file.target());
      if (result.lossNotice.items.length === 0) deliver(result.files);
      else setHeld({ notice: result.lossNotice, files: result.files });
    } catch (error) {
      logFailure(file.failure, error);
      setFailed(true);
    }
  };

  const confirm = () => {
    if (held) deliver(held.files);
    setHeld(null);
  };

  return { exportFile, held, failed, confirm, cancel: () => setHeld(null) };
};

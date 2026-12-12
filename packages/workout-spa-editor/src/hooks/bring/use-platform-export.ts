import { useMemo, useState } from "react";

import { createPlatformExportReader } from "../../adapters/bring/create-platform-export-reader";
import {
  convertOnly,
  type ConvertOnlyResult,
} from "../../application/bring/convert-only";
import type {
  PlatformExportReading,
  ReadProgress,
} from "../../application/bring/platform-export-types";
import { downloadZip } from "../../utils/download-zip";
import { exportWorkout } from "../../utils/export-workout";
import type { WorkoutFileFormat } from "../../utils/file-format-detector";

export type PlatformExportState =
  | { phase: "idle" }
  | { phase: "reading"; progress?: ReadProgress }
  | { phase: "failed" }
  | { phase: "read"; reading: PlatformExportReading }
  | { phase: "converting"; reading: PlatformExportReading }
  | {
      phase: "converted";
      reading: PlatformExportReading;
      result: ConvertOnlyResult;
      format: WorkoutFileFormat;
    };

const write = (
  krd: Parameters<typeof exportWorkout>[0],
  f: WorkoutFileFormat
) => exportWorkout(krd, f);

/**
 * Bring, Convert only: reads a Platform export off the main thread,
 * reporting how many files it has read of the total, then
 * converts what it holds and downloads the result as one ZIP. The reading
 * lives in this hook's state only: no store, no persistence, no storage.
 */
export function usePlatformExport() {
  const reader = useMemo(createPlatformExportReader, []);
  const [state, setState] = useState<PlatformExportState>({ phase: "idle" });

  const read = async (files: ReadonlyArray<File>) => {
    if (files.length === 0) return;
    setState({ phase: "reading" });
    try {
      const reading = await reader.read(files, (progress) =>
        setState({ phase: "reading", progress })
      );
      setState({ phase: "read", reading });
    } catch {
      setState({ phase: "failed" });
    }
  };

  const convert = async (format: WorkoutFileFormat) => {
    if (!("reading" in state)) return;
    const { reading } = state;
    setState({ phase: "converting", reading });
    try {
      const result = await convertOnly(reading, format, { write });
      if (result.files.length > 0) {
        await downloadZip(result.files, `kaiord-convert-${format}.zip`);
      }
      setState({ phase: "converted", reading, result, format });
    } catch {
      setState({ phase: "read", reading });
    }
  };

  return { state, read, convert };
}

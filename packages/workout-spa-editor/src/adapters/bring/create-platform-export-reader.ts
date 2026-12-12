import type { PlatformExportReader } from "../../application/bring/platform-export-types";
import { createInThreadPlatformExportReader } from "./in-thread-platform-export-reader";
import {
  createWorkerPlatformExportReader,
  type ReaderWorker,
} from "./worker-platform-export-reader";

const startWorker = (): ReaderWorker =>
  new Worker(new URL("./platform-export.worker.ts", import.meta.url), {
    type: "module",
    name: "platform-export",
  }) as unknown as ReaderWorker;

/** The App's reader: a Web Worker, or this thread where none can run. */
export const createPlatformExportReader = (): PlatformExportReader => {
  const inThread = createInThreadPlatformExportReader();
  if (typeof Worker === "undefined") return inThread;
  return createWorkerPlatformExportReader(startWorker, inThread);
};

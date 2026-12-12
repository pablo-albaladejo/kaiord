import type {
  PlatformExportReader,
  PlatformExportReading,
} from "../../application/bring/platform-export-types";

/** The part of a `Worker` the reader uses, so tests can stand in for it. */
export type ReaderWorker = {
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  postMessage: (message: { files: ReadonlyArray<File> }) => void;
  terminate: () => void;
};

export type ReaderWorkerAnswer = { reading: PlatformExportReading };

const readInWorker = (
  worker: ReaderWorker,
  files: ReadonlyArray<File>
): Promise<PlatformExportReading | null> =>
  new Promise((resolve) => {
    worker.onmessage = (event) =>
      resolve((event.data as Partial<ReaderWorkerAnswer>).reading ?? null);
    worker.onerror = () => resolve(null);
    worker.postMessage({ files });
  });

/**
 * Reads a Platform export in a Web Worker, off the main thread. When the
 * worker cannot start or fails (a policy that forbids it, an old browser),
 * the same reading runs on this thread instead, so the athlete still gets
 * an answer.
 */
export const createWorkerPlatformExportReader = (
  createWorker: () => ReaderWorker,
  fallback: PlatformExportReader
): PlatformExportReader => ({
  read: async (files) => {
    let worker: ReaderWorker;
    try {
      worker = createWorker();
    } catch {
      return fallback.read(files);
    }
    const reading = await readInWorker(worker, files);
    worker.terminate();
    return reading ?? fallback.read(files);
  },
});

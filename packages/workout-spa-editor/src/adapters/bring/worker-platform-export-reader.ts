import type {
  OnReadProgress,
  PlatformExportReader,
  PlatformExportReading,
  ReadProgress,
} from "../../application/bring/platform-export-types";

/** The part of a `Worker` the reader uses, so tests can stand in for it. */
export type ReaderWorker = {
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  postMessage: (message: { files: ReadonlyArray<File> }) => void;
  terminate: () => void;
};

/** What the worker posts: progress while it reads, then the reading. */
export type ReaderWorkerAnswer =
  { progress: ReadProgress } | { reading: PlatformExportReading };

type WorkerMessage = Partial<{
  progress: ReadProgress;
  reading: PlatformExportReading;
}>;

const readInWorker = (
  worker: ReaderWorker,
  files: ReadonlyArray<File>,
  onProgress: OnReadProgress
): Promise<PlatformExportReading | null> =>
  new Promise((resolve) => {
    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const { progress, reading } = event.data;
      if (progress) onProgress(progress);
      else resolve(reading ?? null);
    };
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
  read: async (files, onProgress = () => undefined) => {
    let worker: ReaderWorker;
    try {
      worker = createWorker();
    } catch {
      return fallback.read(files, onProgress);
    }
    const reading = await readInWorker(worker, files, onProgress);
    worker.terminate();
    return reading ?? fallback.read(files, onProgress);
  },
});

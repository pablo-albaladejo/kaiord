import { describe, expect, it, vi } from "vitest";

import type {
  PlatformExportReader,
  PlatformExportReading,
} from "../../application/bring/platform-export-types";
import {
  createWorkerPlatformExportReader,
  type ReaderWorker,
} from "./worker-platform-export-reader";

const READING: PlatformExportReading = {
  items: [],
  countsByKind: { workout: 0, activity: 0, health: 0 },
  countsByHealthKind: {
    sleep_record: 0,
    weight_measurement: 0,
    hrv_summary: 0,
    daily_wellness: 0,
    body_composition: 0,
    stress_episode: 0,
  },
  unreadable: [{ name: "x.txt", reason: "unsupportedFile" }],
};

const OTHER: PlatformExportReading = { ...READING, unreadable: [] };

const fakeWorker = (answer: (worker: ReaderWorker) => void): ReaderWorker => {
  const worker: ReaderWorker = {
    onmessage: null,
    onerror: null,
    postMessage: vi.fn(() => queueMicrotask(() => answer(worker))),
    terminate: vi.fn(),
  };
  return worker;
};

const fallbackReader = (): PlatformExportReader => ({
  read: vi.fn(async () => OTHER),
});

describe("createWorkerPlatformExportReader", () => {
  it("should hand the files to the worker and return what it read", async () => {
    // Arrange
    const worker = fakeWorker((w) =>
      w.onmessage?.({ data: { reading: READING } } as MessageEvent)
    );
    const fallback = fallbackReader();
    const reader = createWorkerPlatformExportReader(() => worker, fallback);
    const files = [new File(["x"], "export.zip")];

    // Act
    const reading = await reader.read(files);

    // Assert
    expect(worker.postMessage).toHaveBeenCalledWith({ files });
    expect(reading).toEqual(READING);
    expect(worker.terminate).toHaveBeenCalled();
    expect(fallback.read).not.toHaveBeenCalled();
  });

  it("should pass on the worker's reading progress before its reading", async () => {
    // Arrange
    const worker = fakeWorker((w) => {
      w.onmessage?.({
        data: { progress: { read: 1, total: 2 } },
      } as MessageEvent);
      w.onmessage?.({
        data: { progress: { read: 2, total: 2 } },
      } as MessageEvent);
      w.onmessage?.({ data: { reading: READING } } as MessageEvent);
    });
    const reader = createWorkerPlatformExportReader(
      () => worker,
      fallbackReader()
    );
    const progress: Array<{ read: number; total: number }> = [];

    // Act
    const reading = await reader.read([new File(["x"], "export.zip")], (p) =>
      progress.push(p)
    );

    // Assert
    expect(progress).toEqual([
      { read: 1, total: 2 },
      { read: 2, total: 2 },
    ]);
    expect(reading).toEqual(READING);
  });

  it("should read on this thread when the worker cannot run", async () => {
    // Arrange
    const worker = fakeWorker((w) => w.onerror?.(new Event("error")));
    const fallback = fallbackReader();
    const reader = createWorkerPlatformExportReader(() => worker, fallback);

    // Act
    const reading = await reader.read([new File(["x"], "export.zip")]);

    // Assert
    expect(reading).toEqual(OTHER);
    expect(worker.terminate).toHaveBeenCalled();
  });

  it("should read on this thread when no worker can be started", async () => {
    // Arrange
    const fallback = fallbackReader();
    const reader = createWorkerPlatformExportReader(() => {
      throw new Error("no Worker here");
    }, fallback);

    // Act
    const reading = await reader.read([]);

    // Assert
    expect(reading).toEqual(OTHER);
  });
});

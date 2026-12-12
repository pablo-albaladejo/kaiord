import { KEEP_BY_KIND, type KeepItemDeps } from "./keep-bring-item";
import type { BringKind, PlatformExportReading } from "./platform-export-types";

export type ImportProgress = { done: number; total: number };

export type ImportPlatformExportDeps = KeepItemDeps & {
  onProgress?: (progress: ImportProgress) => void;
  /** Hands the thread back to the App between batches of items. */
  yieldToMain?: () => Promise<void>;
};

export type ImportPlatformExportResult = {
  /** Items written now, per kind. */
  kept: Record<BringKind, number>;
  /** Items already on the device from an earlier Import, per kind. */
  alreadyKept: Record<BringKind, number>;
  /** Items that could not be kept, by their path in the export. */
  notKept: Array<string>;
};

const BATCH = 25;

const nextTask = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });

const emptyCounts = (): Record<BringKind, number> => ({
  workout: 0,
  activity: 0,
  health: 0,
});

/**
 * Import: every item read from a Platform export is kept on the device on
 * its Day. Each item is keyed by its content, so importing the same export
 * again writes nothing new. Progress is reported per item, and the thread
 * is handed back between batches so the App stays responsive.
 */
export const importPlatformExport = async (
  reading: PlatformExportReading,
  deps: ImportPlatformExportDeps
): Promise<ImportPlatformExportResult> => {
  const result: ImportPlatformExportResult = {
    kept: emptyCounts(),
    alreadyKept: emptyCounts(),
    notKept: [],
  };
  const yieldToMain = deps.yieldToMain ?? nextTask;
  const total = reading.items.length;
  for (const [index, item] of reading.items.entries()) {
    if (index > 0 && index % BATCH === 0) await yieldToMain();
    try {
      const { created } = await KEEP_BY_KIND[item.kind](deps, item.krd);
      result[created ? "kept" : "alreadyKept"][item.kind] += 1;
    } catch {
      result.notKept.push(item.name);
    }
    deps.onProgress?.({ done: index + 1, total });
  }
  return result;
};

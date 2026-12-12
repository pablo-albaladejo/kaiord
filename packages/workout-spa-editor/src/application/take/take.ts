import type { KRD, LossItem, LossReport, LossReporter } from "@kaiord/core";

/** A format a selection can be taken to: its writer and loss reporter. */
export type TakeTarget = {
  write: (krd: KRD) => Promise<Uint8Array>;
  reportLosses: LossReporter;
};

/**
 * A format that writes a whole selection at once, into files of its own
 * making (one CSV per store table), and states what it drops of each item.
 */
export type MultiFileTakeTarget<Item> = {
  writeAll: (
    selection: ReadonlyArray<Item>
  ) => Promise<ReadonlyArray<TakeFile>>;
  reportLosses: (item: Item) => LossReport;
};

/** One item of a selection and the name of the file it becomes. */
export type TakeItem = { krd: KRD; fileName: string };

export type TakeFile = { name: string; bytes: Uint8Array };

/** The files of a Take and the Loss notice for that exact selection. */
export type TakeResult = {
  files: ReadonlyArray<TakeFile>;
  lossNotice: LossReport;
};

/** Adds loss reports up, one item per concept. */
export const addUp = (reports: ReadonlyArray<LossReport>): LossReport => {
  const byKind = new Map<LossItem["what"], LossItem>();
  for (const item of reports.flatMap((r) => r.items)) {
    const seen = byKind.get(item.what);
    byKind.set(
      item.what,
      seen
        ? {
            what: item.what,
            count: seen.count + item.count,
            reasons: [...new Set([...seen.reasons, ...item.reasons])],
            fields: [...seen.fields, ...item.fields],
          }
        : item
    );
  }
  return { items: [...byKind.values()] };
};

/**
 * Takes a selection to a format: its files, and the Loss notice that says,
 * per concept, what the format drops of them all. The caller shows the
 * notice when it has items and hands the files over only once the athlete
 * confirms; KRD always yields an empty notice.
 */
export const takeMany = async <Item>(
  selection: ReadonlyArray<Item>,
  target: MultiFileTakeTarget<Item>
): Promise<TakeResult> => ({
  files: await target.writeAll(selection),
  lossNotice: addUp(selection.map(target.reportLosses)),
});

const writeFiles = async (
  selection: ReadonlyArray<TakeItem>,
  target: TakeTarget
): Promise<ReadonlyArray<TakeFile>> => {
  const files: Array<TakeFile> = [];
  for (const { krd, fileName } of selection) {
    files.push({ name: fileName, bytes: await target.write(krd) });
  }
  return files;
};

/** Takes a selection to a format that writes one file per item. */
export const take = (
  selection: ReadonlyArray<TakeItem>,
  target: TakeTarget
): Promise<TakeResult> =>
  takeMany(selection, {
    writeAll: (items) => writeFiles(items, target),
    reportLosses: ({ krd }) => target.reportLosses(krd),
  });

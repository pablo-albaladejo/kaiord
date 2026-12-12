import type { KRD, LossItem, LossReport, LossReporter } from "@kaiord/core";

/**
 * A format a selection can be taken to: its loss reporter and either a
 * writer of one file per item, or a table writer of the whole selection
 * into one file (CSV).
 */
export type TakeTarget =
  | { write: (krd: KRD) => Promise<Uint8Array>; reportLosses: LossReporter }
  | {
      writeTable: (krds: ReadonlyArray<KRD>) => Promise<Uint8Array>;
      fileName: string;
      reportLosses: LossReporter;
    };

/** One item of a selection and the name of the file it becomes. */
export type TakeItem = { krd: KRD; fileName: string };

export type TakeFile = { name: string; bytes: Uint8Array };

/** The files of a Take and the Loss notice for that exact selection. */
export type TakeResult = {
  files: ReadonlyArray<TakeFile>;
  lossNotice: LossReport;
};

const addUp = (reports: ReadonlyArray<LossReport>): LossReport => {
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

const writeFiles = async (
  selection: ReadonlyArray<TakeItem>,
  target: TakeTarget
): Promise<Array<TakeFile>> => {
  if ("writeTable" in target) {
    const bytes = await target.writeTable(selection.map(({ krd }) => krd));
    return [{ name: target.fileName, bytes }];
  }
  const files: Array<TakeFile> = [];
  for (const { krd, fileName } of selection) {
    files.push({ name: fileName, bytes: await target.write(krd) });
  }
  return files;
};

/**
 * Takes a selection to a format: every item written to its file, and the
 * Loss notice that says, per concept, what the format drops of them all.
 * The caller shows the notice when it has items and hands the files over
 * only once the athlete confirms; KRD always yields an empty notice.
 */
export const take = async (
  selection: ReadonlyArray<TakeItem>,
  target: TakeTarget
): Promise<TakeResult> => {
  const files = await writeFiles(selection, target);
  const lossNotice = addUp(
    selection.map(({ krd }) => target.reportLosses(krd))
  );
  return { files, lossNotice };
};

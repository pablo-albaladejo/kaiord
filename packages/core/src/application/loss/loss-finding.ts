import type { LossItem, LossKind } from "../../ports/loss-report";

/** One value or step a format drops, before findings of a kind are grouped. */
export type LossFinding = {
  what: LossKind;
  reason: string;
  fields: ReadonlyArray<string>;
};

/** Groups findings by kind, in the order kinds first appear. */
export const groupFindings = (
  findings: ReadonlyArray<LossFinding>
): Array<LossItem> => {
  const items = new Map<LossKind, LossItem>();
  for (const { what, reason, fields } of findings) {
    const item = items.get(what) ?? { what, count: 0, reasons: [], fields: [] };
    items.set(what, {
      what,
      count: item.count + 1,
      reasons: item.reasons.includes(reason)
        ? item.reasons
        : [...item.reasons, reason],
      fields: [...item.fields, ...fields],
    });
  }
  return [...items.values()];
};

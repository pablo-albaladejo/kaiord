import { CURRENT_KRD_VERSION, type KRD, upcastKrd } from "@kaiord/core";

import type { KrdCarrier } from "./full-export-kinds";

const asDocument = (
  krd: unknown,
  carrier: KrdCarrier,
  created: string
): unknown =>
  carrier.shape === "document"
    ? krd
    : {
        version: CURRENT_KRD_VERSION,
        type: carrier.type,
        metadata: { created, manufacturer: "kaiord" },
        extensions: { health: { [carrier.healthKey]: krd } },
      };

/**
 * The KRD document a stored `krd` field becomes, read as the current format
 * version, or `undefined` when the field is empty or is not valid KRD (a
 * manual row holding only part of a measurement, say). Such a row is not
 * dropped: it goes out whole in its records file.
 */
export const toKrdDocument = (
  krd: unknown,
  carrier: KrdCarrier,
  created: string
): KRD | undefined => {
  if (krd === null || krd === undefined) return undefined;
  try {
    return upcastKrd(asDocument(krd, carrier, created));
  } catch {
    return undefined;
  }
};

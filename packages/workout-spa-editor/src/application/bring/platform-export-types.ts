import type { HealthFileType } from "@kaiord/core";

import type { KRD } from "../../types/krd";

/** One file of a Platform export: its path inside the ZIP or folder. */
export type PlatformExportEntry = { name: string; bytes: Uint8Array };

/** What an item is, by ADR 0006's kinds the readers can see today. */
export type BringKind = "workout" | "activity" | "health";

export type UnreadableReason =
  | "unsupportedFile"
  | "jsonNotKrd"
  | "brokenArchive"
  | "parseFailed"
  | "validationFailed"
  | "conversionFailed"
  | "importFailed";

export type PlatformExportItem = { name: string; kind: BringKind; krd: KRD };

export type UnreadableFile = { name: string; reason: UnreadableReason };

export type PlatformExportReading = {
  items: Array<PlatformExportItem>;
  countsByKind: Record<BringKind, number>;
  /** Health records split by the health kinds KRD knows. */
  countsByHealthKind: Record<HealthFileType, number>;
  unreadable: Array<UnreadableFile>;
};

/** Reads a whole Platform export (one ZIP, or the files of a folder). */
export type PlatformExportReader = {
  read: (files: ReadonlyArray<File>) => Promise<PlatformExportReading>;
};

/** Thrown by a file reader to say why a file could not be read. */
export class UnreadableFileError extends Error {
  public readonly reason: UnreadableReason;

  constructor(reason: UnreadableReason) {
    super(`Unreadable file: ${reason}`);
    this.name = "UnreadableFileError";
    this.reason = reason;
  }
}

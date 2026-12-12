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

/** How far a reading has got: files read so far, of every file found. */
export type ReadProgress = { read: number; total: number };

export type OnReadProgress = (progress: ReadProgress) => void;

/** Reads a whole Platform export (one ZIP, or the files of a folder). */
export type PlatformExportReader = {
  read: (
    files: ReadonlyArray<File>,
    onProgress?: OnReadProgress
  ) => Promise<PlatformExportReading>;
};

const UNREADABLE_FILE = "UnreadableFileError";

/** Thrown by a file reader to say why a file could not be read. */
export const unreadableFileError = (reason: UnreadableReason) =>
  Object.assign(new Error(`Unreadable file: ${reason}`), {
    name: UNREADABLE_FILE,
    reason,
  });

type UnreadableFileError = ReturnType<typeof unreadableFileError>;

const isUnreadableFileError = (error: unknown): error is UnreadableFileError =>
  error instanceof Error && error.name === UNREADABLE_FILE && "reason" in error;

/** The reason an `unreadableFileError` carries, or undefined. */
export const unreadableReasonOf = (
  error: unknown
): UnreadableReason | undefined =>
  isUnreadableFileError(error) ? error.reason : undefined;

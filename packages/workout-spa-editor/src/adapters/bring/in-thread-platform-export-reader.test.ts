import { readFileSync } from "node:fs";
import { join } from "node:path";

import { zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { createInThreadPlatformExportReader } from "./in-thread-platform-export-reader";

const FIXTURES = join(__dirname, "../../../../../test-fixtures");
const fixture = (path: string) =>
  new Uint8Array(readFileSync(join(FIXTURES, path)));

const asFile = (name: string, bytes: Uint8Array) =>
  new File([bytes as BlobPart], name);

const syntheticExport = () =>
  zipSync({
    "DI_CONNECT/workouts/WorkoutIndividualSteps.fit": fixture(
      "fit/WorkoutIndividualSteps.fit"
    ),
    "DI_CONNECT/uploads.zip": zipSync({
      "ride.fit": fixture("fit/Activity.fit"),
    }),
    "DI_CONNECT/wellness/sleep.fit": fixture("fit/HealthSleepOvernight.fit"),
    "DI_CONNECT/zwift/WorkoutRepeatSteps.zwo": fixture(
      "zwo/WorkoutRepeatSteps.zwo"
    ),
    "DI_CONNECT/notes.txt": new TextEncoder().encode("not a workout"),
    "DI_CONNECT/broken.fit": new TextEncoder().encode("not a FIT file"),
    "__MACOSX/DI_CONNECT/._broken.fit": new Uint8Array([0]),
    "DI_CONNECT/empty-folder/": new Uint8Array(),
  });

describe("createInThreadPlatformExportReader", () => {
  it("should count what a ZIP Platform export holds per kind, nested ZIPs included", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();
    const archive = asFile("export.zip", syntheticExport());

    // Act
    const reading = await reader.read([archive]);

    // Assert
    expect(reading.countsByKind).toEqual({
      workout: 2,
      activity: 1,
      health: 1,
    });
    expect(reading.items.map((item) => item.name).sort()).toEqual([
      "DI_CONNECT/uploads.zip/ride.fit",
      "DI_CONNECT/wellness/sleep.fit",
      "DI_CONNECT/workouts/WorkoutIndividualSteps.fit",
      "DI_CONNECT/zwift/WorkoutRepeatSteps.zwo",
    ]);
  });

  it("should report how many files it has read of the total as it reads", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();
    const archive = asFile("export.zip", syntheticExport());
    const progress: Array<{ read: number; total: number }> = [];

    // Act
    await reader.read([archive], (p) => progress.push(p));

    // Assert
    expect(progress).toEqual([
      { read: 0, total: 6 },
      { read: 1, total: 6 },
      { read: 2, total: 6 },
      { read: 3, total: 6 },
      { read: 4, total: 6 },
      { read: 5, total: 6 },
      { read: 6, total: 6 },
    ]);
  });

  it("should list every file it could not read with the reason", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();
    const archive = asFile("export.zip", syntheticExport());

    // Act
    const reading = await reader.read([archive]);

    // Assert
    expect(reading.unreadable).toEqual([
      { name: "DI_CONNECT/broken.fit", reason: "parseFailed" },
      { name: "DI_CONNECT/notes.txt", reason: "unsupportedFile" },
    ]);
  });

  it("should read a folder of files the same way as a ZIP", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();
    const folder = [
      asFile("Export/a.fit", fixture("fit/WorkoutRepeatSteps.fit")),
      asFile("Export/b.tcx", fixture("tcx/WorkoutRepeatBlocks.tcx")),
    ];

    // Act
    const reading = await reader.read(folder);

    // Assert
    expect(reading.countsByKind).toEqual({
      workout: 2,
      activity: 0,
      health: 0,
    });
    expect(reading.unreadable).toEqual([]);
  });

  it("should report a damaged ZIP as one unreadable file", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();
    const damaged = asFile(
      "export.zip",
      new TextEncoder().encode("PK\u0003\u0004 cut short")
    );

    // Act
    const reading = await reader.read([damaged]);

    // Assert
    expect(reading.items).toEqual([]);
    expect(reading.unreadable).toEqual([
      { name: "export.zip", reason: "brokenArchive" },
    ]);
  });
});

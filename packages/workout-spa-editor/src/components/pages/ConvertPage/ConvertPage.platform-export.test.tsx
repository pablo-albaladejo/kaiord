import { readFileSync } from "node:fs";
import { join } from "node:path";

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { unzipSync, zipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import { db } from "../../../adapters/dexie/dexie-database";
import { useWorkoutStore } from "../../../store/workout-store";
import { renderWithProviders } from "../../../test-utils";
import ConvertPage from "./ConvertPage";

const FIXTURES = join(__dirname, "../../../../../../test-fixtures");
const fixture = (path: string) =>
  new Uint8Array(readFileSync(join(FIXTURES, path)));

const syntheticExport = () =>
  new File(
    [
      zipSync({
        "export/WorkoutRepeatSteps.fit": fixture("fit/WorkoutRepeatSteps.fit"),
        "export/WorkoutRepeatBlocks.tcx": fixture(
          "tcx/WorkoutRepeatBlocks.tcx"
        ),
        "export/WorkoutIndividualSteps.zwo": fixture(
          "zwo/WorkoutIndividualSteps.zwo"
        ),
        "export/Activity.fit": fixture("fit/Activity.fit"),
        "export/readme.pdf": new TextEncoder().encode("%PDF-1.4"),
      }) as BlobPart,
    ],
    "export.zip",
    { type: "application/zip" }
  );

// `meta` holds the App's own housekeeping marker, written in the background
// when the database opens; every athlete table must stay empty.
const HOUSEKEEPING = new Set(["meta"]);

const athleteRows = (counts: Record<string, number>) =>
  Object.entries(counts).filter(
    ([table, count]) => !HOUSEKEEPING.has(table) && count > 0
  );

const tableCounts = async (): Promise<Record<string, number>> =>
  Object.fromEntries(
    await Promise.all(db.tables.map(async (t) => [t.name, await t.count()]))
  );

const browserStorage = () => ({
  local: { ...window.localStorage },
  session: { ...window.sessionStorage },
});

function renderAt(path: string) {
  const { hook, searchHook } = memoryLocation({ path });
  return renderWithProviders(
    <Router hook={hook} searchHook={searchHook}>
      <ConvertPage />
    </Router>
  );
}

describe("ConvertPage with a Platform export", () => {
  let downloads: Array<Blob>;

  beforeEach(() => {
    downloads = [];
    useWorkoutStore.getState().clearWorkout();
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      downloads.push(blob as Blob);
      return "blob:converted";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it("should show the counts per kind and the unreadable files before converting", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=krd");

    // Act
    await user.upload(
      screen.getByTestId("platform-export-zip-input"),
      syntheticExport()
    );

    // Assert
    const summary = await screen.findByTestId("platform-export-summary");
    expect(within(summary).getByText("Workouts: 3")).toBeInTheDocument();
    expect(within(summary).getByText("Activities: 1")).toBeInTheDocument();
    expect(within(summary).getByText("Health records: 0")).toBeInTheDocument();
    const unreadable = screen.getByTestId("platform-export-unreadable");
    expect(unreadable).toHaveTextContent("Files it could not read: 1");
    expect(unreadable).toHaveTextContent("export/readme.pdf");
    expect(unreadable).toHaveTextContent("not a FIT, TCX, ZWO");
    expect(downloads).toEqual([]);
  });

  it("should yield the output files and keep nothing in the device store or browser storage", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=krd");
    const storageBefore = browserStorage();
    await user.upload(
      screen.getByTestId("platform-export-folder-input"),
      syntheticExport()
    );
    await screen.findByTestId("platform-export-summary");

    // Act
    await user.click(screen.getByTestId("platform-export-convert-only"));

    // Assert
    await screen.findByTestId("platform-export-result");
    expect(downloads).toHaveLength(1);
    const archive = unzipSync(
      new Uint8Array(await downloads[0]!.arrayBuffer())
    );
    expect(Object.keys(archive).sort()).toEqual([
      "Activity.krd",
      "WorkoutIndividualSteps.krd",
      "WorkoutRepeatBlocks.krd",
      "WorkoutRepeatSteps.krd",
    ]);
    expect(athleteRows(await tableCounts())).toEqual([]);
    expect(browserStorage()).toEqual(storageBefore);
    expect(useWorkoutStore.getState().currentWorkout).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:converted");
  });
});

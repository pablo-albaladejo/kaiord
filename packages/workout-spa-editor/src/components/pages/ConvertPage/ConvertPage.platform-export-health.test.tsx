import { readFileSync } from "node:fs";
import { join } from "node:path";

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { unzipSync, zipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import type { PersistencePort } from "../../../ports/persistence-port";
import { useWorkoutStore } from "../../../store/workout-store";
import { renderWithProviders } from "../../../test-utils";
import { createInMemoryPersistence } from "../../../test-utils/in-memory-persistence";
import ConvertPage from "./ConvertPage";

const FIXTURES = join(__dirname, "../../../../../../test-fixtures");
const fixture = (path: string) =>
  new Uint8Array(readFileSync(join(FIXTURES, path)));

const PROFILE_ID = "athlete-1";
const ALL_DAYS = [PROFILE_ID, "1900-01-01", "2999-12-31"] as const;

// Synthetic only: Garmin SDK sample FIT files and a made-up health JSON.
const healthExport = () =>
  new File(
    [
      zipSync({
        "export/Activity.fit": fixture("fit/Activity.fit"),
        "export/wellness/sleep.fit": fixture("fit/HealthSleepOvernight.fit"),
        "export/wellness/hrv.fit": fixture("fit/HealthHrvOvernight.fit"),
        "export/wellness/weight.fit": fixture("fit/WeightScaleSingleUser.fit"),
        "export/wellness/sleepData.json": new TextEncoder().encode(
          JSON.stringify([{ calendarDate: "2026-01-01" }])
        ),
      }) as BlobPart,
    ],
    "export.zip",
    { type: "application/zip" }
  );

const keptHealth = async (persistence: PersistencePort) => ({
  sleep: (await persistence.healthSleep.getByProfileAndDateRange(...ALL_DAYS))
    .length,
  hrv: (await persistence.healthHrv.getByProfileAndDateRange(...ALL_DAYS))
    .length,
  weight: (await persistence.healthWeight.getByProfileAndDateRange(...ALL_DAYS))
    .length,
});

function renderAt(path: string, persistence: PersistencePort) {
  const { hook, searchHook } = memoryLocation({ path });
  return renderWithProviders(
    <Router hook={hook} searchHook={searchHook}>
      <ConvertPage />
    </Router>,
    { persistence }
  );
}

const readExport = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.upload(
    screen.getByTestId("platform-export-zip-input"),
    healthExport()
  );
  return screen.findByTestId("platform-export-summary");
};

describe("ConvertPage, health records in a Platform export", () => {
  let persistence: PersistencePort;
  let downloads: Array<Blob>;

  beforeEach(async () => {
    downloads = [];
    useWorkoutStore.getState().clearWorkout();
    persistence = createInMemoryPersistence();
    await persistence.profiles.setActiveId(PROFILE_ID);
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      downloads.push(blob as Blob);
      return "blob:converted";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it("should show the count of each health kind and why a health JSON was not read", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=krd", persistence);

    // Act
    const summary = await readExport(user);

    // Assert
    expect(within(summary).getByText("Health records: 3")).toBeInTheDocument();
    const kinds = screen.getByTestId("platform-export-health-kinds");
    expect(within(kinds).getByText("Sleep: 1")).toBeInTheDocument();
    expect(within(kinds).getByText("HRV: 1")).toBeInTheDocument();
    expect(within(kinds).getByText("Weight: 1")).toBeInTheDocument();
    expect(within(kinds).queryByText(/Stress/)).not.toBeInTheDocument();
    const unreadable = screen.getByTestId("platform-export-unreadable");
    expect(unreadable).toHaveTextContent("export/wellness/sleepData.json");
    expect(unreadable).toHaveTextContent("health records from FIT files only");
  });

  it("should convert the health records to KRD with Convert only", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=krd", persistence);
    await readExport(user);

    // Act
    await user.click(screen.getByTestId("platform-export-convert-only"));

    // Assert
    await screen.findByTestId("platform-export-result");
    const archive = unzipSync(
      new Uint8Array(await downloads[0]!.arrayBuffer())
    );
    expect(Object.keys(archive).sort()).toEqual([
      "Activity.krd",
      "hrv.krd",
      "sleep.krd",
      "weight.krd",
    ]);
    expect(await keptHealth(persistence)).toEqual({
      sleep: 0,
      hrv: 0,
      weight: 0,
    });
  });

  it("should list the health records a workout format cannot hold", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=fit", persistence);
    await readExport(user);

    // Act
    await user.click(screen.getByTestId("platform-export-convert-only"));

    // Assert
    const result = await screen.findByTestId("platform-export-result");
    expect(result).toHaveTextContent("export/wellness/sleep.fit");
    expect(result).toHaveTextContent("export/wellness/hrv.fit");
    expect(result).toHaveTextContent("export/wellness/weight.fit");
  });

  it("should keep each health record on the device with Import, once", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=krd", persistence);
    await readExport(user);
    await user.click(screen.getByTestId("platform-export-import"));
    await screen.findByTestId("platform-export-imported");

    // Act
    await readExport(user);
    await user.click(screen.getByTestId("platform-export-import"));

    // Assert
    const result = await screen.findByTestId("platform-export-imported");
    expect(result).toHaveTextContent("Already on your device: 4");
    expect(await keptHealth(persistence)).toEqual({
      sleep: 1,
      hrv: 1,
      weight: 1,
    });
  });
});

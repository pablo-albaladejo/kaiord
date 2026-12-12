import { readFileSync } from "node:fs";
import { join } from "node:path";

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { zipSync } from "fflate";
import { beforeEach, describe, expect, it } from "vitest";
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

const syntheticExport = () =>
  new File(
    [
      zipSync({
        "export/WorkoutRepeatSteps.fit": fixture("fit/WorkoutRepeatSteps.fit"),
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

const keptRows = async (persistence: PersistencePort) => ({
  workouts: (await persistence.workouts.getByProfileAndDateRange(...ALL_DAYS))
    .length,
  activities: (
    await persistence.activities.getByProfileAndDateRange(...ALL_DAYS)
  ).length,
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
    syntheticExport()
  );
  await screen.findByTestId("platform-export-summary");
};

describe("ConvertPage, Import a Platform export", () => {
  let persistence: PersistencePort;

  beforeEach(async () => {
    useWorkoutStore.getState().clearWorkout();
    persistence = createInMemoryPersistence();
    await persistence.profiles.setActiveId(PROFILE_ID);
  });

  it("should offer Import next to Convert only and keep every item on the device", async () => {
    // Arrange
    const user = userEvent.setup();
    renderAt("/convert?from=export&to=krd", persistence);
    await readExport(user);

    // Act
    await user.click(screen.getByTestId("platform-export-import"));

    // Assert
    const result = await screen.findByTestId("platform-export-imported");
    expect(screen.getByTestId("platform-export-convert-only")).toBeVisible();
    expect(result).toHaveTextContent("Kept on your device, each on its Day: 3");
    expect(await keptRows(persistence)).toEqual({ workouts: 2, activities: 1 });
    expect(useWorkoutStore.getState().currentWorkout).toBeNull();
  });

  it("should keep nothing twice when the same export is imported again", async () => {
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
    expect(result).toHaveTextContent("Kept on your device, each on its Day: 0");
    expect(result).toHaveTextContent("Already on your device: 3");
    expect(await keptRows(persistence)).toEqual({ workouts: 2, activities: 1 });
  });

  it("should ask for an athlete instead of importing when none is active", async () => {
    // Arrange
    const user = userEvent.setup();
    const empty = createInMemoryPersistence();
    renderAt("/convert?from=export&to=krd", empty);
    await readExport(user);

    // Act
    await user.click(screen.getByTestId("platform-export-import"));

    // Assert
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Select or create an athlete"
    );
  });
});

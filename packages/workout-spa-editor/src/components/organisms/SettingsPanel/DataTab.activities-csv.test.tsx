import type { KRD } from "@kaiord/core";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { db } from "../../../adapters/dexie/dexie-database";
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from "../../../test-utils";
import { createInMemoryPersistence } from "../../../test-utils/in-memory-persistence";
import { buildActivityRecord } from "../../../types/activity-record";
import { DataTab } from "./DataTab";

const download = vi.hoisted(() => vi.fn());

vi.mock("../../../utils/save-workout.helpers", () => ({
  triggerDownload: download,
}));

const PROFILE = "p-1";

const run = (records: KRD["records"]): KRD => ({
  version: "2.0",
  type: "recorded_activity",
  metadata: { created: "2025-05-10T07:00:00.000Z", sport: "running" },
  sessions: [
    {
      startTime: "2025-05-10T07:00:00.000Z",
      totalElapsedTime: 2700,
      totalDistance: 8000,
      sport: "running",
    },
  ],
  ...(records ? { records } : {}),
});

const renderWith = async (krd: KRD) => {
  await db.table("meta").put({ key: "activeProfileId", value: PROFILE });
  const persistence = createInMemoryPersistence();
  await persistence.activities.upsertByExternalId(
    buildActivityRecord({
      profileId: PROFILE,
      date: "2025-05-10",
      sport: "running",
      sourceBridgeId: "fit-import",
      externalId: "hash-1",
      linkedWorkoutId: null,
      krd,
    })
  );
  renderWithProviders(<DataTab />, { persistence });
};

const exportButton = () =>
  screen.findByRole("button", { name: "Export Activities to CSV" });

describe("DataTab, Export Activities to CSV", () => {
  // The CSV writer loads on demand; load it once so no test pays for it.
  beforeAll(() => import("@kaiord/csv"));

  it("should download the CSV at once when CSV drops nothing", async () => {
    // Arrange
    download.mockClear();
    await renderWith(run(undefined));

    // Act
    await userEvent.click(await exportButton());

    // Assert
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
    const [content, filename] = download.mock.calls[0] as [string, string];
    expect(content.split("\r\n")[1]).toMatch(
      /^2025-05-10,2025-05-10T07:00:00.000Z,running,,2700,,8000,/
    );
    expect(filename).toMatch(/^kaiord-activities-\d{4}-\d{2}-\d{2}\.csv$/);
  });

  it("should show the Loss notice first and download only once confirmed", async () => {
    // Arrange
    download.mockClear();
    await renderWith(
      run([
        { timestamp: "2025-05-10T07:00:00.000Z", heartRate: 140 },
        { timestamp: "2025-05-10T07:00:01.000Z", heartRate: 141 },
      ])
    );

    // Act
    await userEvent.click(await exportButton());
    const notice = (await screen.findByText(/cannot carry/)).textContent;
    const before = download.mock.calls.length;
    await userEvent.click(
      screen.getByRole("button", { name: "Export anyway" })
    );

    // Assert
    expect(notice).toBe("CSV cannot carry: per-second samples (2).");
    expect(before).toBe(0);
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
  });
});

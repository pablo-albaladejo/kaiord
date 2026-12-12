import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from "../../../test-utils";
import { createInMemorySnapshotPort } from "../../../test-utils/in-memory-snapshot-port";
import { DataTab } from "./DataTab";

const download = vi.hoisted(() => vi.fn());

vi.mock("../../../hooks/bring/download-archive", () => ({
  downloadArchive: download,
}));

const P = "p-1";

const port = (tables: Record<string, unknown[]>) =>
  createInMemorySnapshotPort({
    schemaVersion: 40,
    tables: { meta: [{ key: "activeProfileId", value: P }], ...tables },
    tombstones: [],
  });

const lossless = () =>
  port({
    labReports: [{ date: "2026-03-01", labName: "Synthetic lab" }],
  });

const withSamples = () =>
  port({
    activities: [
      {
        id: "a-1",
        profileId: P,
        date: "2026-03-02",
        krd: {
          version: "2.0",
          type: "recorded_activity",
          metadata: { created: "2026-03-02T07:00:00.000Z", sport: "running" },
          sessions: [
            { startTime: "2026-03-02T07:00:00.000Z", sport: "running" },
          ],
          records: [
            { timestamp: "2026-03-02T07:00:00.000Z", heartRate: 140 },
            { timestamp: "2026-03-02T07:00:01.000Z", heartRate: 141 },
          ],
        },
      },
    ],
  });

const exportButton = () =>
  screen.findByRole("button", { name: "Export to CSV" });

const downloaded = () =>
  download.mock.calls[0] as [Array<{ name: string }>, string];

describe("DataTab, Export to CSV", () => {
  // The CSV writer loads on demand; load it once so no test pays for it.
  beforeAll(() => import("@kaiord/csv"));

  it("should download one CSV file per kind in a ZIP when CSV drops nothing", async () => {
    // Arrange
    download.mockClear();
    renderWithProviders(<DataTab />, { snapshotPort: lossless() });

    // Act
    await userEvent.click(await exportButton());

    // Assert
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
    const [files, name] = downloaded();
    expect(files.map((f) => f.name)).toEqual(
      expect.arrayContaining([
        "workouts.csv",
        "activities.csv",
        "labReports.csv",
      ])
    );
    expect(name).toMatch(/^kaiord-csv-\d{4}-\d{2}-\d{2}\.zip$/);
  });

  it("should show the Loss notice first and download only once confirmed", async () => {
    // Arrange
    download.mockClear();
    renderWithProviders(<DataTab />, { snapshotPort: withSamples() });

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

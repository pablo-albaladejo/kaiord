import { describe, expect, it, vi } from "vitest";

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

const workoutKrd = {
  version: "2.0",
  type: "structured_workout",
  metadata: { created: "2026-01-05T08:00:00.000Z", sport: "cycling" },
  extensions: { structured_workout: { name: "Easy", steps: [] } },
};

const snapshotPort = () =>
  createInMemorySnapshotPort({
    schemaVersion: 40,
    tables: {
      meta: [{ key: "activeProfileId", value: "p-1" }],
      workouts: [
        { id: "w-1", profileId: "p-1", date: "2026-01-05", krd: workoutKrd },
      ],
      athleteNotes: [{ id: "n-1", profileId: "p-1", date: "2026-01-09" }],
    },
    tombstones: [],
  });

const namesOfDownload = () =>
  (download.mock.calls[0][0] as Array<{ name: string }>).map((f) => f.name);

describe("FullExportSection", () => {
  it("should take everything as KRD in one action, with no Loss notice", async () => {
    // Arrange
    download.mockClear();
    renderWithProviders(<DataTab />, { snapshotPort: snapshotPort() });

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Full export" }));

    // Assert
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
    expect(namesOfDownload()).toEqual([
      "manifest.json",
      "records/workouts.json",
      "records/athleteNotes.json",
      "krd/workouts/w-1.krd",
    ]);
    expect(download.mock.calls[0][1]).toMatch(
      /^kaiord-full-export-\d{4}-\d{2}-\d{2}\.zip$/
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("should take only the chosen kinds and Days", async () => {
    // Arrange
    download.mockClear();
    renderWithProviders(<DataTab />, { snapshotPort: snapshotPort() });
    await userEvent.click(screen.getByText("Choose kinds and Days"));

    // Act
    await userEvent.click(screen.getByLabelText("Planned"));
    await userEvent.type(screen.getByLabelText("From"), "2026-01-01");
    await userEvent.type(screen.getByLabelText("To"), "2026-01-31");
    await userEvent.click(
      screen.getByRole("button", { name: "Export selection" })
    );

    // Assert
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
    expect(namesOfDownload()).toEqual([
      "manifest.json",
      "records/athleteNotes.json",
    ]);
  });
});

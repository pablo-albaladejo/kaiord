import type { KRD } from "@kaiord/core";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { activityToWorkoutRecord } from "../../../application/coaching/activity-to-workout-record";
import { buildActivityRecord } from "../../../types/activity-record";
import { downloadBytes } from "../../../utils/download-bytes";
import { ExecutedActivityDialog } from "./ExecutedActivityDialog";

vi.mock("../../../utils/download-bytes");

const START = "2026-04-06T07:00:00.000Z";

const ride = (records?: KRD["records"]): KRD => ({
  version: "2.0",
  type: "recorded_activity",
  metadata: { created: START, sport: "cycling" },
  ...(records ? { records } : {}),
});

const dialogFor = (krd: KRD) =>
  activityToWorkoutRecord(
    buildActivityRecord({
      profileId: "p1",
      date: "2026-04-06",
      sport: "cycling",
      sourceBridgeId: "file-import",
      externalId: "ext-1",
      linkedWorkoutId: null,
      krd,
    })
  );

const exportButton = () =>
  screen.queryByRole("button", { name: "Export samples to CSV" });

describe("ExecutedActivityDialog Export samples to CSV", () => {
  // The CSV writer loads on demand; load it once so no test pays for it.
  beforeAll(() => import("@kaiord/csv"));

  it("should offer no samples Export for an activity without samples", () => {
    // Arrange
    const summaryOnly = dialogFor(ride());

    // Act
    render(<ExecutedActivityDialog workout={summaryOnly} onClose={vi.fn()} />);

    // Assert
    expect(screen.getByTestId("executed-activity-dialog")).toBeVisible();
    expect(exportButton()).not.toBeInTheDocument();
  });

  it("should download one row per sample once the Loss notice is confirmed", async () => {
    // Arrange
    vi.mocked(downloadBytes).mockClear();
    const user = userEvent.setup();
    const workout = dialogFor(
      ride([
        { timestamp: START, power: 150 },
        { timestamp: "2026-04-06T07:00:01.000Z", power: 155 },
      ])
    );
    render(<ExecutedActivityDialog workout={workout} onClose={vi.fn()} />);

    // Act
    await user.click(exportButton() as HTMLElement);
    const notice = await screen.findByRole("dialog", {
      name: "This Export to CSV drops data",
    });
    const before = vi.mocked(downloadBytes).mock.calls.length;
    await user.click(
      within(notice).getByRole("button", { name: "Export anyway" })
    );

    // Assert
    expect(before).toBe(0);
    await waitFor(() => expect(downloadBytes).toHaveBeenCalledTimes(1));
    const [bytes, name, mime] = vi.mocked(downloadBytes).mock.calls[0];
    const rows = new TextDecoder().decode(bytes).trimEnd().split("\r\n");
    expect(rows.slice(1).map((r) => r.split(",").slice(0, 2))).toEqual([
      [START, "0"],
      ["2026-04-06T07:00:01.000Z", "1"],
    ]);
    expect(name).toBe("cycling_2026-04-06-samples.csv");
    expect(mime).toBe("text/csv");
  });
});

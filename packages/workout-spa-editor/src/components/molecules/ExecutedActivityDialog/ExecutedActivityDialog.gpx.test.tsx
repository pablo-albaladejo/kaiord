import type { KRD } from "@kaiord/core";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { activityToWorkoutRecord } from "../../../application/coaching/activity-to-workout-record";
import { buildActivityRecord } from "../../../types/activity-record";
import { downloadBytes } from "../../../utils/download-bytes";
import { ExecutedActivityDialog } from "./ExecutedActivityDialog";

vi.mock("../../../utils/download-bytes");

const START = "2026-04-06T07:00:00.000Z";
const MS_PER_SECOND = 1000;
const START_LAT = 40;
const LAT_PER_SECOND = 0.001;

const ride = (records: KRD["records"], extra: Partial<KRD> = {}): KRD => ({
  version: "2.0",
  type: "recorded_activity",
  metadata: { created: START, sport: "cycling" },
  records,
  ...extra,
});

const placed = (second: number, extra = {}) => ({
  timestamp: new Date(Date.parse(START) + second * MS_PER_SECOND).toISOString(),
  position: { lat: START_LAT + second * LAT_PER_SECOND, lon: -3 },
  ...extra,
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
  screen.queryByRole("button", { name: "Export to GPX" });

const downloadedText = () => {
  const [bytes, name, mime] = vi.mocked(downloadBytes).mock.calls[0] ?? [];
  return { text: new TextDecoder().decode(bytes), name, mime };
};

describe("ExecutedActivityDialog Export to GPX", () => {
  it("should offer no Export to GPX for an activity without a track", () => {
    // Arrange
    const indoor = dialogFor(
      ride([{ timestamp: START, power: 150 }, { timestamp: START }])
    );

    // Act
    render(<ExecutedActivityDialog workout={indoor} onClose={vi.fn()} />);

    // Assert
    expect(screen.getByTestId("executed-activity-dialog")).toBeVisible();
    expect(exportButton()).not.toBeInTheDocument();
  });

  it("should download the track at once when GPX drops nothing", async () => {
    // Arrange
    vi.mocked(downloadBytes).mockClear();
    const user = userEvent.setup();
    const workout = dialogFor(ride([placed(0), placed(1)]));
    render(<ExecutedActivityDialog workout={workout} onClose={vi.fn()} />);

    // Act
    await user.click(exportButton() as HTMLElement);

    // Assert
    await waitFor(() => expect(downloadBytes).toHaveBeenCalledTimes(1));
    const { text, name, mime } = downloadedText();
    expect(name).toBe("cycling_2026-04-06.gpx");
    expect(mime).toBe("application/gpx+xml");
    expect(text).toContain('<trkpt lat="40.001" lon="-3">');
  });

  it("should show the Loss notice first and download only on confirmation", async () => {
    // Arrange
    vi.mocked(downloadBytes).mockClear();
    const user = userEvent.setup();
    const workout = dialogFor(
      ride([placed(0, { heartRate: 120 }), placed(1, { heartRate: 121 })], {
        laps: [{ startTime: START, totalElapsedTime: 1 }],
      })
    );
    render(<ExecutedActivityDialog workout={workout} onClose={vi.fn()} />);

    // Act
    await user.click(exportButton() as HTMLElement);

    // Assert
    const notice = await screen.findByRole("dialog", {
      name: "This Export to GPX drops data",
    });
    expect(
      within(notice).getByText("GPX cannot carry: laps (1), sample values (2).")
    ).toBeVisible();
    expect(downloadBytes).not.toHaveBeenCalled();
    await user.click(
      within(notice).getByRole("button", { name: "Export anyway" })
    );
    expect(downloadBytes).toHaveBeenCalledTimes(1);
  });

  it("should download nothing when the athlete cancels the Loss notice", async () => {
    // Arrange
    vi.mocked(downloadBytes).mockClear();
    const user = userEvent.setup();
    const workout = dialogFor(ride([placed(0, { power: 200 })]));
    render(<ExecutedActivityDialog workout={workout} onClose={vi.fn()} />);
    await user.click(exportButton() as HTMLElement);
    const notice = await screen.findByRole("dialog", {
      name: "This Export to GPX drops data",
    });

    // Act
    await user.click(within(notice).getByRole("button", { name: "Cancel" }));

    // Assert
    expect(downloadBytes).not.toHaveBeenCalled();
  });
});

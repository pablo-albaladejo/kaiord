/**
 * The detail and dialog state of a Garmin entry left on another day, and
 * its Update Garmin action (design §3.11, AC-19, AC-20, AC-29).
 */
import type { LossReport } from "@kaiord/core";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  failed,
  type PlacementResult,
} from "../../../application/garmin-placement/placement-result";
import { CALENDAR_WRITE_FEATURE } from "../../../application/garmin-placement/placement-timing";
import { PlacementOutcomeProvider } from "../../../contexts/placement-outcome-context";
import type { WorkoutRecord } from "../../../types/calendar-record";
import type { ExportLedgerEntry } from "../../../types/export-ledger";
import { GarminDriftNotice } from "./GarminDriftNotice";

const pushMock = vi.fn(async (): Promise<PlacementResult> => ({
  kind: "moved",
}));
const bridge = {
  connection: "working",
  features: [CALENDAR_WRITE_FEATURE],
  detectExtension: vi.fn(async () => undefined),
};

vi.mock("../../../contexts", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useGarminBridge: () => bridge,
}));

vi.mock("../GarminPushButton/useGarminPush", () => ({
  useGarminPush: () => ({ push: pushMock }),
}));

vi.mock("../GarminPushButton/useGarminPlacementActions", () => ({
  useGarminPlacementActions: () => ({ confirm: vi.fn(), dismiss: vi.fn() }),
}));

const losses = vi.hoisted(() => ({
  report: vi.fn<() => Promise<LossReport>>(),
}));

vi.mock("../../../utils/take-targets", () => ({
  reportLossesFor: losses.report,
}));

const CREATED_LOST: LossReport = {
  items: [
    {
      what: "created_time",
      count: 1,
      reasons: ["Garmin Connect stamps createdDate on its server"],
      fields: ["metadata.created"],
    },
  ],
};

const WORKOUT = { id: "w1", date: "2026-10-08" } as unknown as WorkoutRecord;

const rowOn = (date: string, kind: "scheduled" | "unconfirmed" = "scheduled") =>
  ({
    kaiordRecordId: "w1",
    placement: { kind, workoutScheduleId: "202", workoutId: "9", date },
  }) as unknown as ExportLedgerEntry;

const renderNotice = (
  row: ExportLedgerEntry | undefined,
  { locked = false, withFeedback = false } = {}
) =>
  render(
    <PlacementOutcomeProvider>
      <GarminDriftNotice
        workout={WORKOUT}
        placementRow={row}
        locked={locked}
        withFeedback={withFeedback}
      />
    </PlacementOutcomeProvider>
  );

const updateButton = () =>
  screen.getByRole("button", { name: "Update Garmin" });

describe("GarminDriftNotice", () => {
  beforeEach(() => {
    pushMock.mockClear();
    losses.report.mockReset();
    losses.report.mockResolvedValue({ items: [] });
    Object.assign(bridge, {
      connection: "working",
      features: [CALENDAR_WRITE_FEATURE],
    });
  });

  it("should say Garmin still holds the old day and update it on demand", async () => {
    // Arrange
    renderNotice(rowOn("2026-10-06"));

    // Act
    fireEvent.click(updateButton());

    // Assert
    expect(screen.getByText("Garmin still on Tue, Oct 6")).toBeInTheDocument();
    await waitFor(() => expect(pushMock).toHaveBeenCalledTimes(1));
  });

  it("should update Garmin once the athlete confirms the Loss notice", async () => {
    // Arrange
    losses.report.mockResolvedValue(CREATED_LOST);
    const workout = { ...WORKOUT, krd: {} } as unknown as WorkoutRecord;
    render(
      <PlacementOutcomeProvider>
        <GarminDriftNotice
          workout={workout}
          placementRow={rowOn("2026-10-06")}
          locked={false}
        />
      </PlacementOutcomeProvider>
    );
    fireEvent.click(updateButton());
    expect(
      await screen.findByText("This send to Garmin Connect drops data")
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Send anyway" }));

    // Assert
    await waitFor(() => expect(pushMock).toHaveBeenCalledTimes(1));
  });

  it("should hedge an unconfirmed placement", () => {
    // Arrange
    const row = rowOn("2026-10-06", "unconfirmed");

    // Act
    renderNotice(row);

    // Assert
    expect(
      screen.getByText("Garmin may still be on Tue, Oct 6")
    ).toBeInTheDocument();
    expect(updateButton()).toBeEnabled();
  });

  it.each([
    [
      "the extension is not installed",
      { connection: "not-installed" },
      "You cannot use Garmin in Kaiord until Kaiord for Garmin is installed in this browser. Install Kaiord for Garmin",
    ],
    [
      "Garmin refused the sign-in",
      { connection: "signed-out" },
      "You cannot use Garmin in Kaiord until you sign in to Garmin in this browser. Sign in to Garmin",
    ],
    [
      "the extension cannot write the calendar",
      { features: [] },
      "You cannot use Garmin in Kaiord until Kaiord for Garmin is updated. Update Kaiord for Garmin",
    ],
  ])(
    "should keep the state but disable Update Garmin while %s",
    (_label, state, why) => {
      // Arrange
      Object.assign(bridge, state);

      // Act
      renderNotice(rowOn("2026-10-06"));

      // Assert
      expect(screen.getByText("Garmin still on Tue, Oct 6")).toBeVisible();
      expect(updateButton()).toBeDisabled();
      expect(updateButton()).toHaveAccessibleDescription(why);
    }
  );

  it.each([
    ["a locked session", rowOn("2026-10-06"), true],
    ["a placement on the workout's day", rowOn("2026-10-08"), false],
    ["a workout never sent", undefined, false],
  ])("should show nothing for %s", (_label, row, locked) => {
    // Arrange
    const options = { locked };

    // Act
    renderNotice(row, options);

    // Assert
    expect(screen.queryByTestId("garmin-drift-notice")).toBeNull();
  });

  it("should clear once the ledger shows Garmin on the workout's day", () => {
    // Arrange
    const view = renderNotice(rowOn("2026-10-06"));

    // Act
    view.rerender(
      <PlacementOutcomeProvider>
        <GarminDriftNotice
          workout={WORKOUT}
          placementRow={rowOn("2026-10-08")}
          locked={false}
        />
      </PlacementOutcomeProvider>
    );

    // Assert
    expect(screen.queryByText(/Garmin still on/)).toBeNull();
  });

  it("should show a failed update beside the state it left", async () => {
    // Arrange
    pushMock.mockResolvedValueOnce(failed("needs-reauth", false));
    renderNotice(rowOn("2026-10-06"), { withFeedback: true });

    // Act
    fireEvent.click(updateButton());

    // Assert
    expect(
      await screen.findByText(
        "You cannot use Garmin in Kaiord until you sign in to Garmin in this browser."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Garmin still on Tue, Oct 6")).toBeInTheDocument();
  });

  it("should keep a successful update's outcome once the state clears", async () => {
    // Arrange
    const view = renderNotice(rowOn("2026-10-06"), { withFeedback: true });
    fireEvent.click(updateButton());
    await waitFor(() => expect(pushMock).toHaveBeenCalledTimes(1));

    // Act
    view.rerender(
      <PlacementOutcomeProvider>
        <GarminDriftNotice
          workout={WORKOUT}
          placementRow={rowOn("2026-10-08")}
          locked={false}
          withFeedback
        />
      </PlacementOutcomeProvider>
    );

    // Assert
    expect(
      await screen.findByText(
        "Moved on your Garmin calendar to Thursday, October 8"
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(/Garmin still on/)).toBeNull();
  });
});

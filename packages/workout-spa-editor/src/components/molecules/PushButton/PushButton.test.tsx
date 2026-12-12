/**
 * The detail page's send control shares the editor's placement notice
 * (tasks 8.2): the ledger-derived `uncertain` and the last run's outcome.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  failed,
  type PlacementResult,
} from "../../../application/garmin-placement/placement-result";
import { PlacementOutcomeProvider } from "../../../contexts/placement-outcome-context";
import type { WorkoutRecord } from "../../../types/calendar-record";
import type { ExportLedgerEntry } from "../../../types/export-ledger";
import { PushButton } from "./PushButton";

type Deferred = {
  resolve: (result: PlacementResult | undefined) => void;
  promise: Promise<PlacementResult | undefined>;
};
let deferred: Deferred;
const pushMock = vi.fn(() => deferred.promise);
const confirmMock = vi.fn(async () => undefined);
const bridge = {
  connection: "working",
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
  useGarminPlacementActions: () => ({
    confirm: confirmMock,
    dismiss: vi.fn(),
  }),
}));

const DATE = "2026-10-05";
const WORKOUT = { id: "w1", date: DATE } as unknown as WorkoutRecord;
const MOVED = { id: "w1", date: "2026-10-07" } as unknown as WorkoutRecord;
const SENT_CLAIM = /On your Garmin calendar on/;
const UNCERTAIN_ROW = {
  kaiordRecordId: "w1",
  placement: { kind: "uncertain", workoutId: "9", date: DATE },
} as unknown as ExportLedgerEntry;

const makeDeferred = (): Deferred => {
  let resolve: Deferred["resolve"] = () => undefined;
  const promise = new Promise<PlacementResult | undefined>((r) => {
    resolve = r;
  });
  return { resolve, promise };
};

describe("PushButton", () => {
  beforeEach(() => {
    pushMock.mockClear();
    confirmMock.mockClear();
    deferred = makeDeferred();
    bridge.connection = "working";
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
      "Garmin is not answering",
      { connection: "not-answering" },
      "Garmin is not answering, so you cannot use it in Kaiord right now. Try again",
    ],
  ])(
    "should keep the send disabled and say why while %s",
    (_label, state, why) => {
      // Arrange
      Object.assign(bridge, state);

      // Act
      render(<PushButton workout={WORKOUT} />);

      // Assert
      const send = screen.getByRole("button", { name: /Send to Garmin/ });
      expect(send).toBeDisabled();
      expect(send).toHaveAccessibleDescription(why);
    }
  );

  it("should give no reason while the send is available", () => {
    // Arrange

    // Act
    render(<PushButton workout={WORKOUT} />);

    // Assert
    expect(
      screen.getByRole("button", { name: /Send to Garmin/ })
    ).not.toHaveAccessibleDescription();
  });

  it("should render the idle label", () => {
    // Arrange

    // Act
    render(<PushButton workout={WORKOUT} />);

    // Assert
    expect(screen.getByText("Send to Garmin")).toBeInTheDocument();
  });

  it("should transition to pushing then done on a scheduled result", async () => {
    // Arrange
    render(<PushButton workout={WORKOUT} />);

    // Act
    fireEvent.click(screen.getByText("Send to Garmin"));

    // Assert
    expect(await screen.findByText("Sending…")).toBeInTheDocument();
    deferred.resolve({ kind: "scheduled" });
    await waitFor(() => {
      expect(screen.getByText("On your Garmin")).toBeInTheDocument();
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "On your Garmin calendar on"
    );
  });

  it("should hold the send behind a Loss notice built from the GCN writer's report", async () => {
    // Arrange
    const withKrd = {
      ...WORKOUT,
      krd: {
        version: "2.0",
        type: "structured_workout",
        metadata: { created: "2026-10-01T06:00:00Z", sport: "running" },
        extensions: {
          structured_workout: {
            name: "Synthetic",
            sport: "running",
            steps: [],
          },
        },
      },
    } as unknown as WorkoutRecord;
    render(<PushButton workout={withKrd} />);
    fireEvent.click(screen.getByText("Send to Garmin"));
    expect(
      await screen.findByText(
        "Garmin Connect cannot carry: the creation date (1)."
      )
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();

    // Act
    fireEvent.click(screen.getByRole("button", { name: "Send anyway" }));

    // Assert
    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledTimes(1);
    });
  });

  it("should return to idle when the push rejects", async () => {
    // Arrange
    pushMock.mockRejectedValueOnce(new Error("boom"));
    render(<PushButton workout={WORKOUT} />);

    // Act
    fireEvent.click(screen.getByText("Send to Garmin"));

    // Assert
    await waitFor(() => {
      expect(screen.getByText("Send to Garmin")).toBeEnabled();
    });
  });

  it("should stay sendable and explain a failed run", async () => {
    // Arrange
    render(<PushButton workout={WORKOUT} />);

    // Act
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve(failed("library-push-failed", true));

    // Assert
    expect(await screen.findByRole("status")).toHaveTextContent(
      "The workout could not be sent to Garmin."
    );
    expect(screen.getByText("Send to Garmin")).toBeEnabled();
  });

  it("should show the ledger's uncertain entry and its answers", async () => {
    // Arrange
    render(<PushButton workout={WORKOUT} placementRow={UNCERTAIN_ROW} />);

    // Act
    fireEvent.click(screen.getByText("It's in Garmin"));

    // Assert
    expect(screen.getByRole("status")).toHaveTextContent(
      "Garmin did not confirm the entry on"
    );
    await waitFor(() => expect(confirmMock).toHaveBeenCalledTimes(1));
  });

  it("should offer a new send when the page reopens after a sent run", async () => {
    // Arrange
    const page = (key: string) => (
      <PlacementOutcomeProvider>
        <PushButton key={key} workout={WORKOUT} />
      </PlacementOutcomeProvider>
    );
    const { rerender } = render(page("first"));
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve({ kind: "scheduled" });
    await screen.findByText("On your Garmin");

    // Act
    rerender(page("reopened"));

    // Assert
    expect(screen.getByText("Send to Garmin")).toBeEnabled();
  });

  it("should reopen the send and claim no date after a date change", async () => {
    // Arrange
    const { rerender } = render(<PushButton workout={WORKOUT} />);
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve({ kind: "scheduled" });
    await screen.findByText("On your Garmin");

    // Act
    rerender(<PushButton workout={MOVED} />);

    // Assert
    expect(screen.getByText("Send to Garmin")).toBeEnabled();
    expect(screen.queryByText(SENT_CLAIM)).not.toBeInTheDocument();
  });

  it("should reopen the send when the workout returns to a date Garmin no longer holds", async () => {
    // Arrange
    const placedOn = (date: string) =>
      ({
        kaiordRecordId: "w1",
        placement: {
          kind: "scheduled",
          workoutScheduleId: "5001",
          workoutId: "9",
          date,
        },
      }) as unknown as ExportLedgerEntry;
    const { rerender } = render(
      <PushButton workout={WORKOUT} placementRow={placedOn(DATE)} />
    );
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve({ kind: "scheduled" });
    await screen.findByText(SENT_CLAIM);
    // The coach moves it; Send week places the new date.
    rerender(
      <PushButton workout={MOVED} placementRow={placedOn(MOVED.date)} />
    );

    // Act
    // The coach moves it back.
    rerender(
      <PushButton workout={WORKOUT} placementRow={placedOn(MOVED.date)} />
    );

    // Assert
    expect(screen.getByText("Send to Garmin")).toBeEnabled();
    expect(screen.queryByText(SENT_CLAIM)).not.toBeInTheDocument();
  });

  it("should claim the sent date again once the workout is back on it", async () => {
    // Arrange
    const { rerender } = render(<PushButton workout={WORKOUT} />);
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve({ kind: "scheduled" });
    const claim = (await screen.findByText(SENT_CLAIM)).textContent;
    rerender(<PushButton workout={MOVED} />);

    // Act
    rerender(<PushButton workout={WORKOUT} />);

    // Assert
    expect(screen.getByText(SENT_CLAIM).textContent).toBe(claim);
  });

  it("should not claim a date for a run the reopened page did not see", async () => {
    // Arrange
    const page = (workout: WorkoutRecord) => (
      <PlacementOutcomeProvider>
        <PushButton key={workout.date} workout={workout} />
      </PlacementOutcomeProvider>
    );
    const { rerender } = render(page(WORKOUT));
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve({ kind: "scheduled" });
    await screen.findByText("On your Garmin");

    // Act
    rerender(page(MOVED));

    // Assert
    expect(screen.getByText("Send to Garmin")).toBeEnabled();
    expect(screen.queryByText(SENT_CLAIM)).not.toBeInTheDocument();
  });

  it("should keep a dateless warning on a reopened page", async () => {
    // Arrange
    const page = (key: string) => (
      <PlacementOutcomeProvider>
        <PushButton key={key} workout={WORKOUT} />
      </PlacementOutcomeProvider>
    );
    const { rerender } = render(page("first"));
    fireEvent.click(screen.getByText("Send to Garmin"));
    deferred.resolve({ kind: "library-only", reason: "bridge-outdated" });
    const warning = (await screen.findAllByRole("status")).map(
      (status) => status.textContent
    );

    // Act
    rerender(page("reopened"));

    // Assert
    // The dateless sentence and its Update notice both survive the reopen.
    expect(warning).toHaveLength(2);
    expect(screen.getAllByRole("status").map((s) => s.textContent)).toEqual(
      warning
    );
  });
});

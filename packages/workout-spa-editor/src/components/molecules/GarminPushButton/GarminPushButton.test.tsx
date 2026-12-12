/**
 * The send control on its own. Whether the watch is reachable at all is
 * `useGarminGate`'s question, and what the screen says about it is
 * `EditorStateRibbon`'s — both have their own suites.
 */

import type { LossReport } from "@kaiord/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  failed,
  type PlacementResult,
} from "../../../application/garmin-placement/placement-result";
import type { GarminPlacementNotice } from "../../../hooks/use-garmin-placement-notice";
import { GarminPushButton } from "./GarminPushButton";

const mockState = {
  extensionInstalled: true,
  sessionActive: true,
  pushing: { status: "idle" } as { status: string; message?: string },
  lastError: null as string | null,
  detectExtension: vi.fn(),
  pushWorkout: vi.fn(),
  listWorkouts: vi.fn(),
  setPushing: vi.fn(),
};

const WORKOUT_ID = "1707805999";
const push = vi.fn<() => Promise<PlacementResult | undefined>>();
const hook: { onSent?: (garminWorkoutId: string) => void } = {};
const NO_NOTICE: GarminPlacementNotice = {
  removable: [],
  setLastRun: () => undefined,
};

vi.mock("../../../contexts", () => ({
  useGarminBridge: () => ({ ...mockState }),
  useAnalytics: () => ({ event: vi.fn(), pageView: vi.fn() }),
}));

const record = vi.hoisted(() => ({ value: undefined as unknown }));

vi.mock("dexie-react-hooks", () => ({
  useLiveQuery: () => record.value,
}));

vi.mock("../../../adapters/dexie/dexie-database", () => ({
  db: { table: () => ({ get: async () => undefined }) },
}));

vi.mock("./useGarminPush", () => ({
  useGarminPush: (_w: unknown, onSent?: (id: string) => void) => {
    hook.onSent = onSent;
    return { push };
  },
}));

vi.mock("./useGarminPlacementActions", () => ({
  useGarminPlacementActions: () => ({
    confirm: vi.fn(),
    dismiss: vi.fn(),
  }),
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

vi.mock("wouter", () => ({
  useParams: () => ({ id: "workout-1" }),
}));

describe("GarminPushButton", () => {
  beforeEach(() => {
    record.value = { id: "workout-1", date: "2026-10-12" };
    mockState.pushing = { status: "idle" };
    push.mockReset();
    push.mockResolvedValue({ kind: "scheduled" });
    losses.report.mockReset();
    losses.report.mockResolvedValue({ items: [] });
  });

  describe("Loss notice", () => {
    beforeEach(() => {
      record.value = { id: "workout-1", date: "2026-10-12", krd: {} };
    });

    it("should name what Garmin Connect drops before sending anything", async () => {
      // Arrange
      losses.report.mockResolvedValue(CREATED_LOST);
      render(<GarminPushButton notice={NO_NOTICE} />);

      // Act
      await userEvent.click(screen.getByTestId("send-to-garmin-button"));

      // Assert
      expect(
        await screen.findByText("This send to Garmin Connect drops data")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Garmin Connect cannot carry: the creation date (1).")
      ).toBeInTheDocument();
      expect(losses.report).toHaveBeenCalledWith("gcn", {});
      expect(push).not.toHaveBeenCalled();
    });

    it("should send once the athlete confirms the Loss notice", async () => {
      // Arrange
      losses.report.mockResolvedValue(CREATED_LOST);
      render(<GarminPushButton notice={NO_NOTICE} />);
      await userEvent.click(screen.getByTestId("send-to-garmin-button"));

      // Act
      await userEvent.click(
        await screen.findByRole("button", { name: "Send anyway" })
      );

      // Assert
      expect(push).toHaveBeenCalledTimes(1);
    });

    it("should send nothing when the athlete cancels the Loss notice", async () => {
      // Arrange
      losses.report.mockResolvedValue(CREATED_LOST);
      render(<GarminPushButton notice={NO_NOTICE} />);
      await userEvent.click(screen.getByTestId("send-to-garmin-button"));

      // Act
      await userEvent.click(
        await screen.findByRole("button", { name: "Cancel" })
      );

      // Assert
      expect(push).not.toHaveBeenCalled();
    });

    it("should send straight away, with no notice, when nothing is lost", async () => {
      // Arrange
      render(<GarminPushButton notice={NO_NOTICE} />);

      // Act
      await userEvent.click(screen.getByTestId("send-to-garmin-button"));

      // Assert
      expect(push).toHaveBeenCalledTimes(1);
      expect(
        screen.queryByText("This send to Garmin Connect drops data")
      ).not.toBeInTheDocument();
    });
  });

  it("should render the one send verb", () => {
    // Arrange
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Act
    const button = screen.getByTestId("send-to-garmin-button");

    // Assert
    expect(button).not.toBeDisabled();
    expect(button.textContent).toContain("Send to Garmin");
  });

  it("should report the send upward only once the bridge confirms it", async () => {
    // Arrange
    const onSent = vi.fn();
    push.mockImplementation(async () => {
      hook.onSent?.(WORKOUT_ID);
      return { kind: "scheduled" };
    });
    render(<GarminPushButton notice={NO_NOTICE} onSent={onSent} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-garmin-button"));

    // Assert
    expect(onSent).toHaveBeenCalledTimes(1);
    expect(onSent).toHaveBeenCalledWith(WORKOUT_ID);
  });

  it("should not report a send the bridge rejected", async () => {
    // Arrange
    const onSent = vi.fn();
    push.mockResolvedValue(failed("library-push-failed", true));
    render(<GarminPushButton notice={NO_NOTICE} onSent={onSent} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-garmin-button"));

    // Assert
    expect(onSent).not.toHaveBeenCalled();
  });

  it("should disable the button while the send is in flight", () => {
    // Arrange
    mockState.pushing = { status: "loading" };

    // Act
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Assert
    expect(screen.getByTestId("send-to-garmin-button")).toBeDisabled();
  });

  it("should say the send arrived in words rather than in colour", () => {
    // Arrange
    mockState.pushing = { status: "success" };

    // Act
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Assert
    expect(screen.getByText("On your Garmin")).toBeInTheDocument();
  });

  it("should word a verified failure with its one fix", () => {
    // Arrange
    mockState.pushing = { status: "error", reason: "sign-in" };

    // Act
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Assert
    expect(
      screen.getByText(
        "You cannot use Garmin in Kaiord until you sign in to Garmin in this browser."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Sign in to Garmin" })
    ).toHaveAttribute("href", "https://connect.garmin.com/modern/");
  });

  it("should say Garmin is not answering when no cause is known", () => {
    // Arrange
    mockState.pushing = { status: "error", reason: "not-answering" };

    // Act
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Assert
    expect(
      screen.getByText(
        "Garmin is not answering, so you cannot use it in Kaiord right now."
      )
    ).toBeInTheDocument();
  });

  it("should say the App did not load the send, offer Reload and stay ready to send", () => {
    // Arrange
    mockState.pushing = { status: "error", reason: "not-loaded" };

    // Act
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Assert
    expect(
      screen.getByText(
        "Part of the Kaiord App did not load, so nothing was sent to Garmin. Reload the App to load it again."
      )
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload" })).toBeVisible();
    expect(screen.queryByText(/Garmin is not answering/)).toBeNull();
    expect(screen.getByTestId("send-to-garmin-button")).toBeEnabled();
  });

  it("should return the button to idle with Reload when the send's code did not load", async () => {
    // Arrange
    const notLoaded = failed("app-part-not-loaded", true);
    push.mockResolvedValue(notLoaded);
    const setLastRun = vi.fn();
    const notice: GarminPlacementNotice = {
      removable: [],
      setLastRun,
      result: notLoaded,
    };
    render(<GarminPushButton notice={notice} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-garmin-button"));

    // Assert
    expect(setLastRun).toHaveBeenCalledWith(notLoaded, "2026-10-12");
    expect(screen.getByRole("button", { name: "Reload" })).toBeVisible();
    expect(screen.queryByText(/Garmin is not answering/)).toBeNull();
    expect(screen.getByTestId("send-to-garmin-button")).toBeEnabled();
  });

  it("should keep the send disabled until the workout record has loaded", () => {
    // Arrange
    record.value = undefined;

    // Act
    render(<GarminPushButton notice={NO_NOTICE} />);

    // Assert
    expect(screen.getByTestId("send-to-garmin-button")).toBeDisabled();
  });
});

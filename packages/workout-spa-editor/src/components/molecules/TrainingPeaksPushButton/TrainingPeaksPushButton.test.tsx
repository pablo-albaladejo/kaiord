/**
 * The TrainingPeaks send control on its own. Whether the destination is
 * reachable is `useTrainingPeaksGate`'s question and has its own suite.
 *
 * The case that earns this file is the failure one: TrainingPeaks refuses any
 * date past the account's planning horizon, and unlike the Garmin control this
 * button must SAY so rather than fall silently back to idle.
 */

import type { LossReport } from "@kaiord/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  TrainingPeaksPushOptions,
  TrainingPeaksPushOutcome,
} from "../../../hooks/use-trainingpeaks-push";
import type { WorkoutRecord } from "../../../types/calendar-record";
import { TrainingPeaksPushButton } from "./TrainingPeaksPushButton";

const locale = vi.hoisted(() => ({ active: "en" }));

vi.mock("../../../i18n/LocaleProvider", () => ({
  useActiveLocale: () => locale.active,
}));

const push =
  vi.fn<
    (options?: TrainingPeaksPushOptions) => Promise<TrainingPeaksPushOutcome>
  >();

const NOTHING_LOST: LossReport = { items: [] };
const NOTES_LOST: LossReport = {
  items: [
    {
      what: "step_notes",
      count: 2,
      reasons: ["a TrainingPeaks step has a name but no notes"],
      fields: [],
    },
  ],
};
const reportLosses = vi.fn<() => LossReport>();

vi.mock("../../../hooks/use-trainingpeaks-push", () => ({
  useTrainingPeaksPush: () => ({ push, reportLosses }),
}));

vi.mock("../../../i18n/use-translate", () => ({
  useTranslate: () => (key: string, params?: Record<string, string>) =>
    params ? `${key} ${Object.values(params).join(" ")}` : key,
}));

const workout = { id: "w1", profileId: "p1" } as WorkoutRecord;

const MOVED: TrainingPeaksPushOutcome = {
  ok: false,
  block: { blocked: true, reason: "moved", recordedDate: "2026-10-20" },
};

const HORIZON_REFUSAL = "footer.trainingPeaksHorizon.refused";

describe("TrainingPeaksPushButton", () => {
  beforeEach(() => {
    push.mockReset();
    reportLosses.mockReset();
    reportLosses.mockReturnValue(NOTHING_LOST);
    locale.active = "en";
  });

  describe("Loss notice", () => {
    it("should name what TrainingPeaks drops before sending anything", async () => {
      // Arrange
      reportLosses.mockReturnValue(NOTES_LOST);
      render(<TrainingPeaksPushButton workout={workout} />);

      // Act
      await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

      // Assert
      expect(screen.getByText(/lossNotice\.send\.title/)).toBeInTheDocument();
      expect(
        screen.getByText(/lossNotice\.items\.step_notes \(2\)/)
      ).toBeInTheDocument();
      expect(push).not.toHaveBeenCalled();
    });

    it("should send once the athlete confirms the Loss notice", async () => {
      // Arrange
      reportLosses.mockReturnValue(NOTES_LOST);
      push.mockResolvedValue({ ok: true, workoutId: "77" });
      render(<TrainingPeaksPushButton workout={workout} />);
      await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

      // Act
      await userEvent.click(
        screen.getByRole("button", { name: "lossNotice.send.confirm" })
      );

      // Assert
      expect(push).toHaveBeenCalledTimes(1);
      expect(
        await screen.findByText("footer.sentToTrainingPeaks")
      ).toBeInTheDocument();
    });

    it("should send nothing when the athlete cancels the Loss notice", async () => {
      // Arrange
      reportLosses.mockReturnValue(NOTES_LOST);
      render(<TrainingPeaksPushButton workout={workout} />);
      await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

      // Act
      await userEvent.click(
        screen.getByRole("button", { name: "lossNotice.cancel" })
      );

      // Assert
      expect(push).not.toHaveBeenCalled();
      expect(
        screen.queryByText(/lossNotice\.send\.title/)
      ).not.toBeInTheDocument();
    });

    it("should send straight away, with no notice, when nothing is lost", async () => {
      // Arrange
      push.mockResolvedValue({ ok: true, workoutId: "78" });
      render(<TrainingPeaksPushButton workout={workout} />);

      // Act
      await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

      // Assert
      expect(push).toHaveBeenCalledTimes(1);
      expect(
        screen.queryByText(/lossNotice\.send\.title/)
      ).not.toBeInTheDocument();
    });
  });

  it("should offer the send action before anything is pushed", () => {
    // Arrange
    push.mockResolvedValue({ ok: true, workoutId: "1" });

    // Act
    render(<TrainingPeaksPushButton workout={workout} />);

    // Assert
    expect(
      screen.getByTestId("send-to-trainingpeaks-button")
    ).toHaveTextContent("footer.sendToTrainingPeaks");
  });

  it("should report the sent state after a successful push", async () => {
    // Arrange
    push.mockResolvedValue({ ok: true, workoutId: "4242" });
    render(<TrainingPeaksPushButton workout={workout} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

    // Assert
    expect(
      await screen.findByText("footer.sentToTrainingPeaks")
    ).toBeInTheDocument();
  });

  it("should surface the planning-horizon refusal instead of going quiet", async () => {
    // Arrange
    push.mockResolvedValue({ ok: false, reason: "horizon" });
    render(<TrainingPeaksPushButton workout={workout} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

    // Assert
    expect(
      await screen.findByTestId("trainingpeaks-push-error")
    ).toHaveTextContent(HORIZON_REFUSAL);
    expect(screen.getByTestId("send-to-trainingpeaks-button")).toBeEnabled();
  });

  it("should notify the caller only when the push succeeded", async () => {
    // Arrange
    const onSent = vi.fn();
    push.mockResolvedValue({ ok: false, reason: "horizon" });
    render(<TrainingPeaksPushButton workout={workout} onSent={onSent} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

    // Assert
    await screen.findByTestId("trainingpeaks-push-error");
    expect(onSent).not.toHaveBeenCalled();
  });

  it.each([
    { active: "en", day: "Tue, Oct 20" },
    { active: "es", day: "mar, 20 oct" },
  ])(
    "should name the recorded day of a blocked moved push in $active",
    async ({ active, day }) => {
      // Arrange
      locale.active = active;
      push.mockResolvedValue(MOVED);
      render(<TrainingPeaksPushButton workout={workout} />);

      // Act
      await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

      // Assert
      expect(
        await screen.findByTestId("trainingpeaks-repush-blocked")
      ).toHaveTextContent(`footer.trainingPeaksRepush.moved ${day}`);
      expect(push).toHaveBeenCalledWith(undefined);
    }
  );

  it("should explain a blocked changed push without a date", async () => {
    // Arrange
    push.mockResolvedValue({
      ok: false,
      block: { blocked: true, reason: "changed" },
    });
    render(<TrainingPeaksPushButton workout={workout} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

    // Assert
    expect(
      await screen.findByTestId("trainingpeaks-repush-blocked")
    ).toHaveTextContent(/^footer\.trainingPeaksRepush\.changed$/);
  });

  it("should send a copy only after the athlete confirms it", async () => {
    // Arrange
    push.mockResolvedValueOnce(MOVED);
    push.mockResolvedValueOnce({ ok: true, workoutId: "222" });
    render(<TrainingPeaksPushButton workout={workout} />);
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));
    await userEvent.click(
      await screen.findByTestId("trainingpeaks-send-copy-button")
    );
    expect(
      screen.getByText("footer.trainingPeaksRepush.confirmMessage")
    ).toBeInTheDocument();
    expect(push).toHaveBeenCalledTimes(1);

    // Act
    await userEvent.click(
      screen.getByRole("button", {
        name: "footer.trainingPeaksRepush.confirmSend",
      })
    );

    // Assert
    expect(push).toHaveBeenLastCalledWith({ allowCopy: true });
    expect(
      await screen.findByText("footer.sentToTrainingPeaks")
    ).toBeInTheDocument();
  });

  it("should send anyway, without a second question, after a send that got no answer", async () => {
    // Arrange
    push.mockResolvedValueOnce({
      ok: false,
      block: { blocked: true, reason: "may-be-there", date: "2026-11-24" },
    });
    push.mockResolvedValueOnce({ ok: true, workoutId: "5001" });
    render(<TrainingPeaksPushButton workout={workout} />);
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

    // Act
    await userEvent.click(
      await screen.findByTestId("trainingpeaks-send-anyway-button")
    );

    // Assert
    expect(push).toHaveBeenLastCalledWith({ sendAnyway: true });
    expect(
      await screen.findByText("footer.sentToTrainingPeaks")
    ).toBeInTheDocument();
  });

  describe("planning horizon", () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      // 13:00 UTC: every time zone, down to UTC-12, is already on 2026-11-23.
      vi.setSystemTime(new Date("2026-11-23T13:00:00Z"));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("should say before sending that a day after tomorrow may be refused", () => {
      // Arrange
      const later = { ...workout, date: "2026-11-25" } as WorkoutRecord;

      // Act
      render(<TrainingPeaksPushButton workout={later} />);

      // Assert
      expect(
        screen.getByTestId("trainingpeaks-horizon-notice")
      ).toHaveTextContent("footer.trainingPeaksHorizon.beforeSend");
      expect(push).not.toHaveBeenCalled();
      expect(screen.getByTestId("send-to-trainingpeaks-button")).toBeEnabled();
    });

    it.each(["2026-11-23", "2026-11-24"])(
      "should not warn for %s, which every account accepts",
      (date) => {
        // Arrange
        const near = { ...workout, date } as WorkoutRecord;

        // Act
        render(<TrainingPeaksPushButton workout={near} />);

        // Assert
        expect(
          screen.queryByTestId("trainingpeaks-horizon-notice")
        ).not.toBeInTheDocument();
      }
    );

    it("should explain TrainingPeaks' refusal of the day with the same reason", async () => {
      // Arrange
      push.mockResolvedValue({ ok: false, reason: "horizon" });
      render(<TrainingPeaksPushButton workout={workout} />);

      // Act
      await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

      // Assert
      expect(
        await screen.findByTestId("trainingpeaks-push-error")
      ).toHaveTextContent("footer.trainingPeaksHorizon.refused");
    });
  });

  it("should say TrainingPeaks is not answering when the cause is unknown", async () => {
    // Arrange
    push.mockResolvedValue({ ok: false, reason: "not-answering" });
    render(<TrainingPeaksPushButton workout={workout} />);

    // Act
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));

    // Assert
    expect(
      await screen.findByTestId("trainingpeaks-push-error")
    ).toHaveTextContent(
      "TrainingPeaks is not answering, so you cannot use it in Kaiord right now."
    );
  });

  it("should send nothing when the athlete cancels the copy", async () => {
    // Arrange
    push.mockResolvedValue(MOVED);
    render(<TrainingPeaksPushButton workout={workout} />);
    await userEvent.click(screen.getByTestId("send-to-trainingpeaks-button"));
    await userEvent.click(
      await screen.findByTestId("trainingpeaks-send-copy-button")
    );

    // Act
    await userEvent.click(
      screen.getByRole("button", { name: "footer.trainingPeaksRepush.cancel" })
    );

    // Assert
    expect(push).toHaveBeenCalledTimes(1);
    expect(
      screen.getByTestId("trainingpeaks-repush-blocked")
    ).toBeInTheDocument();
  });
});

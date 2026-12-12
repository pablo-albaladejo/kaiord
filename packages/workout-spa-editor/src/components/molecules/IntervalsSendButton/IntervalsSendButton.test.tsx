/**
 * The intervals.icu send control. What the send does on the wire is
 * `send-to-intervals-icu.test.ts`'s question (against a fake intervals.icu);
 * this suite holds the athlete's side: the Loss notice comes before anything
 * leaves, and a failed send shows one of the four Connection notice fixes.
 */
import type { LossReport } from "@kaiord/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { IntervalsSendOutcome } from "../../../application/intervals/send-to-intervals-icu";
import type { WorkoutRecord } from "../../../types/calendar-record";
import { IntervalsSendButton } from "./IntervalsSendButton";

vi.mock("../../../i18n/LocaleProvider", () => ({
  useActiveLocale: () => "en",
}));

vi.mock("../../../i18n/use-translate", () => ({
  useTranslate: () => (key: string, params?: Record<string, string>) =>
    params ? `${key} ${Object.values(params).join(" ")}` : key,
}));

const send = vi.fn<() => Promise<IntervalsSendOutcome>>();
const prepared = { lossNotice: { items: [] } as LossReport, send };

vi.mock("../../../hooks/use-intervals-send", () => ({
  useIntervalsSend: () => async () => prepared,
}));

const workout = { id: "w1", profileId: "p1" } as WorkoutRecord;

const NOTES_DROPPED: LossReport = {
  items: [{ what: "step_notes", count: 2, reasons: ["r"], fields: [] }],
};

const clickSend = () =>
  userEvent.click(screen.getByTestId("send-to-intervals-button"));

describe("IntervalsSendButton", () => {
  beforeEach(() => {
    send.mockReset();
    prepared.lossNotice = { items: [] };
  });

  it("should send straight away when the Take loses nothing", async () => {
    // Arrange
    send.mockResolvedValue({ ok: true, sent: 1 });
    render(<IntervalsSendButton workout={workout} />);

    // Act
    await clickSend();

    // Assert
    expect(
      await screen.findByText("footer.sentToIntervals")
    ).toBeInTheDocument();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("should show the Loss notice and send nothing until the athlete confirms", async () => {
    // Arrange
    prepared.lossNotice = NOTES_DROPPED;
    send.mockResolvedValue({ ok: true, sent: 1 });
    render(<IntervalsSendButton workout={workout} />);

    // Act
    await clickSend();

    // Assert
    expect(
      await screen.findByText(
        /lossNotice\.message lossNotice\.platforms\.intervals/
      )
    ).toHaveTextContent("lossNotice.items.step_notes (2)");
    expect(send).not.toHaveBeenCalled();
  });

  it("should send once the athlete confirms the Loss notice", async () => {
    // Arrange
    prepared.lossNotice = NOTES_DROPPED;
    send.mockResolvedValue({ ok: true, sent: 1 });
    render(<IntervalsSendButton workout={workout} />);
    await clickSend();

    // Act
    await userEvent.click(
      await screen.findByRole("button", { name: "lossNotice.send.confirm" })
    );

    // Assert
    expect(send).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText("footer.sentToIntervals")
    ).toBeInTheDocument();
  });

  it("should send nothing when the athlete cancels the Loss notice", async () => {
    // Arrange
    prepared.lossNotice = NOTES_DROPPED;
    render(<IntervalsSendButton workout={workout} />);
    await clickSend();

    // Act
    await userEvent.click(
      await screen.findByRole("button", { name: "lossNotice.cancel" })
    );

    // Assert
    expect(send).not.toHaveBeenCalled();
    expect(screen.getByTestId("send-to-intervals-button")).toBeEnabled();
  });

  it.each([
    ["signed-out", "sign-in", "until you sign in to intervals.icu"],
    ["not-answering", "try-again", "intervals.icu is not answering"],
  ] as const)(
    "should show the %s Connection notice when the send fails",
    async (state, fix, words) => {
      // Arrange
      send.mockResolvedValue({ ok: false, state, sent: 0 });
      render(<IntervalsSendButton workout={workout} />);

      // Act
      await clickSend();

      // Assert
      const notice = await screen.findByTestId("intervals-connection-notice");
      expect(notice).toHaveAttribute("data-fix", fix);
      expect(notice).toHaveTextContent(words);
    }
  );
});

import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { KRD } from "../../../types/krd";
import { ToastProvider } from "../../atoms/Toast";
import { SaveButton } from "./SaveButton";

vi.mock("../../../utils/export-workout");

const { exportWorkout, downloadWorkout } =
  await import("../../../utils/export-workout");

const workout: KRD = {
  version: "1.0",
  type: "structured_workout",
  metadata: { created: "2026-10-11T08:00:00Z", sport: "running" },
  extensions: {
    structured_workout: {
      name: "Rodaje auditoría",
      sport: "running",
      steps: [],
    },
  },
};

const withStepNotes: KRD = {
  ...workout,
  extensions: {
    structured_workout: {
      name: "Rodaje auditoría",
      sport: "running",
      steps: [
        {
          stepIndex: 0,
          durationType: "time",
          duration: { type: "time", seconds: 600 },
          targetType: "open",
          target: { type: "open" },
          intensity: "warmup",
          notes: "Suave",
        },
      ],
    },
  },
};

describe("SaveButton with the real format menu", () => {
  it("should download from one control: open it and pick the format", async () => {
    // Arrange
    const user = userEvent.setup();
    const buffer = new Uint8Array([1]);
    vi.mocked(exportWorkout).mockResolvedValue(buffer);
    render(
      <ToastProvider>
        <SaveButton workout={workout} />
      </ToastProvider>
    );
    const control = screen.getByRole("button", { name: /download a file/i });

    // Act
    await user.click(control);
    await user.click(screen.getByTestId("export-format-option-fit"));

    // Assert
    await waitFor(() =>
      expect(downloadWorkout).toHaveBeenCalledWith(
        buffer,
        "rodaje_auditoria.fit",
        "fit"
      )
    );
    expect(screen.getAllByRole("button", { name: /download a file/i })).toEqual(
      [control]
    );
    expect(control).toHaveAttribute("aria-haspopup", "menu");
    expect(
      await screen.findByText("Downloaded as rodaje_auditoria.fit")
    ).toBeInTheDocument();
  });

  it("should show the Loss notice before a lossy Export and download only on confirmation", async () => {
    // Arrange
    const user = userEvent.setup();
    vi.mocked(downloadWorkout).mockClear();
    vi.mocked(exportWorkout).mockResolvedValue(new Uint8Array([1]));
    render(
      <ToastProvider>
        <SaveButton workout={withStepNotes} />
      </ToastProvider>
    );
    await user.click(screen.getByRole("button", { name: /download a file/i }));

    // Act
    await user.click(screen.getByTestId("export-format-option-tcx"));

    // Assert
    const notice = await screen.findByRole("dialog");
    expect(
      within(notice).getByText("TCX cannot carry: step notes (1).")
    ).toBeVisible();
    expect(downloadWorkout).not.toHaveBeenCalled();
    await user.click(
      within(notice).getByRole("button", { name: "Export anyway" })
    );
    expect(downloadWorkout).toHaveBeenCalledWith(
      new Uint8Array([1]),
      "rodaje_auditoria.tcx",
      "tcx"
    );
  });

  it("should download nothing when the athlete cancels the Loss notice", async () => {
    // Arrange
    const user = userEvent.setup();
    vi.mocked(downloadWorkout).mockClear();
    vi.mocked(exportWorkout).mockResolvedValue(new Uint8Array([1]));
    render(
      <ToastProvider>
        <SaveButton workout={withStepNotes} />
      </ToastProvider>
    );
    await user.click(screen.getByRole("button", { name: /download a file/i }));
    await user.click(screen.getByTestId("export-format-option-zwo"));

    // Act
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(downloadWorkout).not.toHaveBeenCalled();
  });

  it("should never show a Loss notice for an Export to KRD", async () => {
    // Arrange
    const user = userEvent.setup();
    vi.mocked(downloadWorkout).mockClear();
    vi.mocked(exportWorkout).mockResolvedValue(new Uint8Array([1]));
    render(
      <ToastProvider>
        <SaveButton workout={withStepNotes} />
      </ToastProvider>
    );
    await user.click(screen.getByRole("button", { name: /download a file/i }));

    // Act
    await user.click(screen.getByTestId("export-format-option-krd"));

    // Assert
    await waitFor(() => expect(downloadWorkout).toHaveBeenCalled());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

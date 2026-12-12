/**
 * The Convert page shows the Loss notice built from the writer's report and
 * hands the file over only when the athlete confirms.
 */
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../test-utils";
import type { KRD } from "../../../types/krd";
import type * as ExportWorkoutModule from "../../../utils/export-workout";
import { downloadWorkout } from "../../../utils/export-workout";
import { ConvertExport } from "./ConvertExport";

vi.mock("../../../utils/export-workout", async (importOriginal) => ({
  ...(await importOriginal<typeof ExportWorkoutModule>()),
  downloadWorkout: vi.fn(),
}));

const RIDE_WITH_NOTES = {
  version: "1.0",
  type: "structured_workout",
  metadata: { created: "2026-01-01T00:00:00.000Z", sport: "cycling" },
  extensions: {
    structured_workout: {
      name: "Easy spin",
      sport: "cycling",
      steps: [
        {
          stepIndex: 0,
          durationType: "time",
          duration: { type: "time", seconds: 600 },
          targetType: "open",
          target: { type: "open" },
          intensity: "warmup",
          notes: "Spin easy",
        },
      ],
    },
  },
} as unknown as KRD;

const convertTo = async (format: "zwo" | "krd") => {
  const user = userEvent.setup();
  renderWithProviders(
    <ConvertExport workout={RIDE_WITH_NOTES} format={format} />
  );
  await user.click(screen.getByTestId("convert-download"));
  return user;
};

describe("ConvertExport Loss notice", () => {
  afterEach(() => vi.mocked(downloadWorkout).mockClear());

  it("should name what ZWO drops before any download", async () => {
    // Arrange

    // Act
    await convertTo("zwo");

    // Assert
    const notice = await screen.findByRole("dialog");
    expect(
      within(notice).getByText("ZWO cannot carry: step notes (1).")
    ).toBeVisible();
    expect(downloadWorkout).not.toHaveBeenCalled();
  });

  it("should download once the athlete confirms the Loss notice", async () => {
    // Arrange
    const user = await convertTo("zwo");
    const notice = await screen.findByRole("dialog");

    // Act
    await user.click(
      within(notice).getByRole("button", { name: "Export anyway" })
    );

    // Assert
    expect(downloadWorkout).toHaveBeenCalledWith(
      expect.anything(),
      "easy_spin.zwo",
      "zwo"
    );
  });

  it("should download nothing when the athlete cancels", async () => {
    // Arrange
    const user = await convertTo("zwo");

    // Act
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(downloadWorkout).not.toHaveBeenCalled();
  });

  it("should convert to KRD with no Loss notice", async () => {
    // Arrange

    // Act
    await convertTo("krd");

    // Assert
    await vi.waitFor(() => expect(downloadWorkout).toHaveBeenCalled());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

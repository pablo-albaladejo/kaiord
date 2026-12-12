import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FtpUnavailableError } from "../../../types/ftp-unavailable-error";
import { MaxHrUnavailableError } from "../../../types/max-hr-unavailable-error";
import { PaceZonesUnavailableError } from "../../../types/pace-zones-unavailable-error";
import { createSaveHandler } from "./save-handler";

const mockDownloadWorkout = vi.fn();
const mockExportWorkout = vi.fn();
const mockGenerateWorkoutFilename = vi.fn(() => "workout.fit");

vi.mock("../../../utils/export-workout", () => ({
  downloadWorkout: (...args: unknown[]) => mockDownloadWorkout(...args),
  exportWorkout: (...args: unknown[]) => mockExportWorkout(...args) as unknown,
}));

vi.mock("./workout-filename", () => ({
  generateWorkoutFilename: (...args: unknown[]) =>
    mockGenerateWorkoutFilename(...args) as unknown,
}));

describe("createSaveHandler — analytics call-site", () => {
  const fakeWorkout = {
    type: "structured_workout",
    extensions: { structured_workout: { name: "Test", steps: [] } },
  };
  const noop = vi.fn();

  beforeEach(() => {
    mockExportWorkout.mockResolvedValue(new Uint8Array());
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should call onExported with format after successful export", async () => {
    // Arrange
    const onExported = vi.fn();
    const handler = createSaveHandler(
      fakeWorkout as never,
      "fit",
      noop,
      noop,
      noop,
      noop,
      noop,
      onExported
    );

    // Act
    await handler();

    // Assert
    expect(onExported).toHaveBeenCalledWith("fit");
  });

  it("should not call onExported when export throws", async () => {
    // Arrange
    mockExportWorkout.mockRejectedValue(new Error("Export failed"));
    const onExported = vi.fn();
    const handler = createSaveHandler(
      fakeWorkout as never,
      "tcx",
      noop,
      noop,
      noop,
      noop,
      noop,
      onExported
    );

    // Act
    await handler();

    // Assert
    expect(onExported).not.toHaveBeenCalled();
  });

  it("should work without onExported (optional callback)", async () => {
    // Arrange
    const handler = createSaveHandler(
      fakeWorkout as never,
      "krd",
      noop,
      noop,
      noop,
      noop,
      noop
    );

    // Act
    const result = handler();

    // Assert
    await expect(result).resolves.toBeUndefined();
  });

  it("should download a KRD file without reading the profile", async () => {
    // Arrange
    const resolveProfile = vi.fn(() => Promise.reject(new Error("db down")));
    const handler = createSaveHandler(
      fakeWorkout as never,
      "krd",
      noop,
      noop,
      noop,
      noop,
      noop,
      undefined,
      (key) => key,
      resolveProfile
    );

    // Act
    await handler();

    // Assert
    expect(resolveProfile).not.toHaveBeenCalled();
    expect(mockExportWorkout).toHaveBeenCalledWith(
      fakeWorkout,
      "krd",
      expect.any(Function),
      null
    );
  });

  it("should pass the profile read at click time to the export so a GCN file resolves its pace zones", async () => {
    // Arrange
    const profile = { id: "p1" };
    const handler = createSaveHandler(
      fakeWorkout as never,
      "gcn",
      noop,
      noop,
      noop,
      noop,
      noop,
      undefined,
      (key) => key,
      async () => profile as never
    );

    // Act
    await handler();

    // Assert
    expect(mockExportWorkout).toHaveBeenCalledWith(
      fakeWorkout,
      "gcn",
      expect.any(Function),
      profile
    );
  });

  it.each([
    "missing-pace-zones",
    "incomplete-pace-zones",
    "unsupported-pace-zone-sport",
  ] as const)(
    "should explain a pace zone workout that fails with %s",
    async (reason) => {
      // Arrange
      const cause = new PaceZonesUnavailableError(reason);
      mockExportWorkout.mockRejectedValue(
        Object.assign(new Error("Failed to export workout as GCN"), { cause })
      );
      const showError = vi.fn();
      const handler = createSaveHandler(
        fakeWorkout as never,
        "gcn",
        noop,
        noop,
        noop,
        noop,
        showError,
        undefined,
        (key) => key
      );

      // Act
      await handler();

      // Assert
      expect(showError).toHaveBeenCalledWith(
        "save.exportFailedTitle",
        `save.paceZones.${reason}`
      );
    }
  );

  it("should explain a %max HR workout that fails without a max HR", async () => {
    // Arrange
    const cause = new MaxHrUnavailableError("missing-max-hr");
    mockExportWorkout.mockRejectedValue(
      Object.assign(new Error("Failed to export workout as GCN"), { cause })
    );
    const showError = vi.fn();
    const handler = createSaveHandler(
      fakeWorkout as never,
      "gcn",
      noop,
      noop,
      noop,
      noop,
      showError,
      undefined,
      (key) => key
    );

    // Act
    await handler();

    // Assert
    expect(showError).toHaveBeenCalledWith(
      "save.exportFailedTitle",
      "save.maxHr.missing-max-hr"
    );
  });

  it.each(["missing-ftp", "sport-without-power-zones"] as const)(
    "should explain a %FTP workout that fails with %s",
    async (reason) => {
      // Arrange
      const cause = new FtpUnavailableError(reason);
      mockExportWorkout.mockRejectedValue(
        Object.assign(new Error("Failed to export workout as GCN"), { cause })
      );
      const showError = vi.fn();
      const handler = createSaveHandler(
        fakeWorkout as never,
        "gcn",
        noop,
        noop,
        noop,
        noop,
        showError,
        undefined,
        (key) => key
      );

      // Act
      await handler();

      // Assert
      expect(showError).toHaveBeenCalledWith(
        "save.exportFailedTitle",
        `save.ftp.${reason}`
      );
    }
  );
});

import { describe, expect, it } from "vitest";

import { renderWithProviders, screen } from "../../../test-utils";
import { PlatformExportReadingStatus } from "./PlatformExportReadingStatus";

describe("PlatformExportReadingStatus", () => {
  it("should show how many files are read of the total", () => {
    // Arrange
    const progress = { read: 3, total: 8 };

    // Act
    renderWithProviders(<PlatformExportReadingStatus progress={progress} />);

    // Assert
    expect(screen.getByRole("status")).toHaveTextContent("Read 3 of 8 files…");
    expect(screen.getByTestId("platform-export-read-progress")).toHaveAttribute(
      "value",
      "3"
    );
  });

  it("should say the export is being read before the files are counted", () => {
    // Arrange
    const progress = undefined;

    // Act
    renderWithProviders(<PlatformExportReadingStatus progress={progress} />);

    // Assert
    expect(screen.getByRole("status")).toHaveTextContent("Reading the export…");
  });
});

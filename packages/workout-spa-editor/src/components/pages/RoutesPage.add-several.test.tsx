/**
 * "Your routes", adding several GPX files in one go, driven as the athlete
 * would on the real browser database (fake-indexeddb).
 */
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../adapters/dexie/dexie-persistence-adapter";
import { renderWithProviders } from "../../test-utils";
import { gpxFile, SYNTHETIC_CLIMB_GPX } from "../../test-utils/synthetic-gpx";
import {
  NOT_GPX_TEXT,
  SYNTHETIC_NO_ALTITUDE_GPX,
  SYNTHETIC_ONE_POINT_GPX,
  SYNTHETIC_PLANNED_GPX,
} from "../../test-utils/synthetic-gpx-batch";
import RoutesPage from "./RoutesPage";

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const renderPage = () =>
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });

const addFiles = async (...files: File[]) => {
  const user = userEvent.setup();
  await user.upload(await screen.findByLabelText("GPX file"), files);
};

describe("RoutesPage, adding several files", () => {
  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(clear);

  it("should add every file chosen in one action as a Route", async () => {
    // Arrange
    renderPage();

    // Act
    await addFiles(
      gpxFile(SYNTHETIC_CLIMB_GPX, "a.gpx"),
      gpxFile(SYNTHETIC_PLANNED_GPX, "b.gpx")
    );

    // Assert
    expect(
      await screen.findByRole("article", { name: "Synthetic climb" })
    ).toBeVisible();
    expect(
      await screen.findByRole("article", { name: "Synthetic planned route" })
    ).toBeVisible();
    expect(await screen.findByLabelText("GPX file")).toHaveAttribute(
      "multiple"
    );
  });

  it("should add a planned route file and a file without altitude", async () => {
    // Arrange
    renderPage();

    // Act
    await addFiles(
      gpxFile(SYNTHETIC_PLANNED_GPX, "planned.gpx"),
      gpxFile(SYNTHETIC_NO_ALTITUDE_GPX, "flat.gpx")
    );

    // Assert
    const planned = await screen.findByRole("article", {
      name: "Synthetic planned route",
    });
    const flat = await screen.findByRole("article", {
      name: "Synthetic flat road",
    });
    expect(planned).toHaveTextContent("2.0 km");
    expect(flat).toHaveTextContent("5.0 km");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("should add the readable files and say how many could not be added", async () => {
    // Arrange
    renderPage();

    // Act
    await addFiles(
      gpxFile(NOT_GPX_TEXT, "notes.gpx"),
      gpxFile(SYNTHETIC_CLIMB_GPX, "climb.gpx"),
      gpxFile(SYNTHETIC_ONE_POINT_GPX, "point.gpx"),
      gpxFile(NOT_GPX_TEXT, "more-notes.gpx")
    );

    // Assert
    const notice = await screen.findByRole("status");
    expect(notice).toHaveTextContent("3 files could not be added.");
    expect(within(notice).getByText("Not a GPX file (2)")).toBeVisible();
    expect(
      within(notice).getByText("Fewer than two points, so there is no path (1)")
    ).toBeVisible();
    expect(
      await screen.findByRole("article", { name: "Synthetic climb" })
    ).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });

  it("should say why the one file that failed was not added", async () => {
    // Arrange
    renderPage();

    // Act
    await addFiles(gpxFile(NOT_GPX_TEXT, "notes.gpx"));

    // Assert
    const notice = await screen.findByRole("status");
    expect(notice).toHaveTextContent("1 file could not be added.");
    expect(within(notice).getByText("Not a GPX file")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("should say a file could not be read when it fails for no known reason", async () => {
    // Arrange
    const broken = gpxFile(SYNTHETIC_CLIMB_GPX, "broken.gpx");
    broken.text = () => Promise.reject(new Error("synthetic read failure"));
    renderPage();

    // Act
    await addFiles(broken);

    // Assert
    const notice = await screen.findByRole("status");
    expect(within(notice).getByText("Could not be read")).toBeVisible();
    expect(notice).not.toHaveTextContent("synthetic read failure");
  });

  it("should keep the file name and the Route name out of the message and the console", async () => {
    // Arrange
    const methods = ["log", "info", "debug", "warn", "error"] as const;
    const spies = methods.map((method) =>
      vi.spyOn(console, method).mockImplementation(() => {})
    );
    renderPage();

    // Act
    await addFiles(
      gpxFile(SYNTHETIC_ONE_POINT_GPX, "my-home-road.gpx"),
      gpxFile(SYNTHETIC_CLIMB_GPX, "my-usual-climb.gpx")
    );
    const notice = await screen.findByRole("status");
    const logged = JSON.stringify(spies.flatMap((spy) => spy.mock.calls));
    spies.forEach((spy) => spy.mockRestore());

    // Assert
    expect(notice.textContent).not.toMatch(/my-home-road|Synthetic/);
    expect(logged).toContain("too_few_points");
    expect(logged).not.toMatch(/my-home-road|my-usual-climb|Synthetic/);
  });

  it("should take the message away when the athlete dismisses it", async () => {
    // Arrange
    const user = userEvent.setup();
    renderPage();
    await addFiles(gpxFile(NOT_GPX_TEXT, "notes.gpx"));
    await screen.findByRole("status");

    // Act
    await user.click(screen.getByRole("button", { name: "Dismiss" }));

    // Assert
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("should take the message away when the next files are all added", async () => {
    // Arrange
    renderPage();
    await addFiles(gpxFile(NOT_GPX_TEXT, "notes.gpx"));
    await screen.findByRole("status");

    // Act
    await addFiles(gpxFile(SYNTHETIC_CLIMB_GPX, "climb.gpx"));
    await screen.findByRole("article", { name: "Synthetic climb" });

    // Assert
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("should tell an athlete with no Routes how to add the first", async () => {
    // Arrange
    renderPage();

    // Act
    const empty = await screen.findByTestId("routes-empty");

    // Assert
    expect(empty).toHaveTextContent("You have no routes yet.");
    expect(empty).toHaveTextContent(
      "Choose Add and pick the GPX files of the roads you ride. Each one becomes a Route kept on this device."
    );
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });

  it("should take the empty state away once a Route is added", async () => {
    // Arrange
    renderPage();
    await screen.findByTestId("routes-empty");

    // Act
    await addFiles(gpxFile(SYNTHETIC_CLIMB_GPX, "climb.gpx"));
    await screen.findByRole("article", { name: "Synthetic climb" });

    // Assert
    expect(screen.queryByTestId("routes-empty")).toBeNull();
  });
});

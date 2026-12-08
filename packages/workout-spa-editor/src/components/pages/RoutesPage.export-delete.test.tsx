/**
 * Taking a Route out of Kaiord as a file and removing one, driven as the
 * athlete would on "Your routes" over the real browser database
 * (fake-indexeddb).
 */
import { krdSchema } from "@kaiord/core";
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../adapters/dexie/dexie-persistence-adapter";
import { renderWithProviders } from "../../test-utils";
import {
  gpxFile,
  SYNTHETIC_CLIMB_GPX,
  SYNTHETIC_CLIMB_POINTS,
} from "../../test-utils/synthetic-gpx";
import RoutesPage from "./RoutesPage";

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const renderPage = () =>
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });

const addClimb = async () => {
  const user = userEvent.setup();
  await user.upload(
    await screen.findByLabelText("GPX file"),
    gpxFile(SYNTHETIC_CLIMB_GPX)
  );
  const card = await screen.findByRole("article", { name: "Synthetic climb" });
  return { user, card };
};

/** Records every file the page hands to the browser to save. */
const captureExports = () => {
  const files: { name: string; blob: Blob }[] = [];
  let handed: Blob | undefined;
  URL.createObjectURL = vi.fn((blob: Blob) => {
    handed = blob;
    return "blob:synthetic";
  });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    if (handed) files.push({ name: this.download, blob: handed });
  });
  return files;
};

const storedRoutes = () => db.table("routes").toArray();

describe("RoutesPage, Export and delete a Route", () => {
  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await clear();
  });

  it("should hand the athlete the Route as a KRD file that validates against the KRD schema", async () => {
    // Arrange
    const files = captureExports();
    renderPage();
    const { user, card } = await addClimb();

    // Act
    await user.click(
      within(card).getByRole("button", { name: "Export Synthetic climb" })
    );

    // Assert
    expect(files).toHaveLength(1);
    expect(files[0].name).toBe("synthetic_climb.krd");
    const krd = krdSchema.parse(JSON.parse(await files[0].blob.text()));
    expect(krd.type).toBe("course");
    expect(krd.version).toBe("2.1");
    expect(krd.track).toHaveLength(SYNTHETIC_CLIMB_POINTS);
    expect(krd.extensions?.course).toMatchObject({ name: "Synthetic climb" });
  });

  it("should Export at the first press, with no Loss notice before or after", async () => {
    // Arrange
    const files = captureExports();
    renderPage();
    const { user, card } = await addClimb();
    const exportButton = within(card).getByRole("button", {
      name: "Export Synthetic climb",
    });
    const before = document.body.textContent;

    // Act
    await user.click(exportButton);

    // Assert
    expect(files).toHaveLength(1);
    expect(exportButton).not.toHaveAccessibleDescription();
    expect(document.body.textContent).toBe(before);
    for (const role of ["dialog", "alertdialog", "alert", "menu"])
      expect(screen.queryByRole(role)).toBeNull();
  });

  it("should remove the Route at once, without asking first, and offer undo", async () => {
    // Arrange
    renderPage();
    const { user, card } = await addClimb();

    // Act
    await user.click(
      within(card).getByRole("button", { name: "Delete Synthetic climb" })
    );

    // Assert
    expect(await screen.findByText("You have no routes yet.")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(await storedRoutes()).toEqual([]);
    expect(await screen.findByText("Route deleted")).toBeVisible();
    expect(screen.getByRole("button", { name: "Undo" })).toBeVisible();
  });

  it("should bring the Route back with its description when the delete is undone", async () => {
    // Arrange
    renderPage();
    const { user, card } = await addClimb();
    const [added] = await storedRoutes();
    await user.click(
      within(card).getByRole("button", { name: "Delete Synthetic climb" })
    );
    await screen.findByText("You have no routes yet.");

    // Act
    await user.click(await screen.findByRole("button", { name: "Undo" }));
    const restored = await screen.findByRole("article", {
      name: "Synthetic climb",
    });

    // Assert
    expect(within(restored).getByText("10.0 km")).toBeInTheDocument();
    expect(within(restored).getByText("Point to point")).toBeInTheDocument();
    expect(within(restored).getByText("300 m")).toBeInTheDocument();
    expect(within(restored).getAllByText("Mountainous")).toHaveLength(2);
    expect(added.description.relief.class).toBe("mountainous");
    expect(await storedRoutes()).toEqual([added]);
  });

  it("should keep a deleted Route deleted after the App is reloaded", async () => {
    // Arrange
    renderPage();
    const { user, card } = await addClimb();
    await user.click(
      within(card).getByRole("button", { name: "Delete Synthetic climb" })
    );
    await screen.findByText("You have no routes yet.");

    // Act
    cleanup();
    renderPage();

    // Assert
    expect(await screen.findByText("You have no routes yet.")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
    expect(await storedRoutes()).toEqual([]);
  });

  it("should name neither the Route nor its file in what Delete and Undo say or log", async () => {
    // Arrange
    const logged = ["error", "warn", "info", "log"].map((level) =>
      vi.spyOn(console, level as "error").mockImplementation(() => {})
    );
    renderPage();
    const { user, card } = await addClimb();

    // Act
    await user.click(
      within(card).getByRole("button", { name: "Delete Synthetic climb" })
    );
    const notice = await screen.findByText("Route deleted");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    await screen.findByRole("article", { name: "Synthetic climb" });

    // Assert
    expect(notice).toHaveTextContent(/^Route deleted$/);
    expect(JSON.stringify(logged.map((spy) => spy.mock.calls))).not.toContain(
      "Synthetic climb"
    );
  });
});

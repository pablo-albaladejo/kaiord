/**
 * What a Route's card says about its terrain, read as the athlete would on
 * "Your routes" over the real browser database (fake-indexeddb).
 */
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../adapters/dexie/dexie-persistence-adapter";
import { renderWithProviders } from "../../test-utils";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import {
  SYNTHETIC_VALLEY_GPX,
  SYNTHETIC_VALLEY_NO_ALTITUDE_GPX,
} from "../../test-utils/synthetic-terrain-gpx";
import RoutesPage from "./RoutesPage";

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const renderPage = () =>
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });

const addValley = async (gpx = SYNTHETIC_VALLEY_GPX) => {
  const user = userEvent.setup();
  await user.upload(await screen.findByLabelText("GPX file"), gpxFile(gpx));
  return screen.findByRole("article", { name: "Synthetic valley" });
};

const textsOf = (parent: HTMLElement, role: string) =>
  within(parent)
    .getAllByRole(role)
    .map((element) => element.textContent);

describe("RoutesPage, the terrain on a Route's card", () => {
  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(clear);

  it("should list the Terrain traits, each with its measure when it has one", async () => {
    // Arrange
    renderPage();

    // Act
    const card = await addValley();
    const traits = await within(card).findByRole("list", { name: "Traits" });

    // Assert
    expect(textsOf(traits, "listitem")).toEqual([
      "Hilly",
      "Sustained climb longest: 2.0 km",
      "Short climb longest: 300 m",
      "Sustained descent longest: 1.5 km",
      "Gentle slope longest: 1.0 km",
      "Tight turns 2",
    ]);
  });

  it("should list the Stretches in Route order with start, length and average gradient", async () => {
    // Arrange
    renderPage();

    // Act
    const card = await addValley();
    const table = await within(card).findByRole("table", { name: "Stretches" });
    const [header, ...rows] = within(table).getAllByRole("row");

    // Assert
    expect(textsOf(header, "columnheader")).toEqual([
      "Stretch",
      "Starts at",
      "Length",
      "Average gradient",
    ]);
    expect(rows.map((row) => textsOf(row, "cell"))).toEqual([
      ["Sustained climb", "2.0 km", "2.0 km", "5.0%"],
      ["Sustained descent", "5.0 km", "1.5 km", "-6.0%"],
      ["Gentle slope", "7.5 km", "1.0 km", "2.0%"],
      ["Short climb", "9.0 km", "300 m", "6.0%"],
    ]);
  });

  it("should say a Route without altitude has no relief data and still show distance and shape", async () => {
    // Arrange
    renderPage();

    // Act
    const card = await addValley(SYNTHETIC_VALLEY_NO_ALTITUDE_GPX);
    const notice = await within(card).findByText(
      "This route has no relief data."
    );

    // Assert
    expect(notice).toBeVisible();
    expect(within(card).getByText("10.0 km")).toBeInTheDocument();
    expect(within(card).getByText("Point to point")).toBeInTheDocument();
    expect(within(card).queryByText("Elevation gain")).toBeNull();
    expect(within(card).queryByText("Flat")).toBeNull();
    expect(within(card).queryByRole("table")).toBeNull();
    expect(
      textsOf(within(card).getByRole("list", { name: "Traits" }), "listitem")
    ).toEqual(["Tight turns 2"]);
  });

  it("should recompute a description made with an older Terrain trait list before showing it", async () => {
    // Arrange
    renderPage();
    await addValley();
    cleanup();
    await db
      .table("routes")
      .toCollection()
      .modify((route) => {
        route.description = {
          ...route.description,
          traits: [{ id: "retired_trait", measure: 7 }],
          stretches: [],
          traitListVersion: 0,
        };
      });

    // Act
    renderPage();
    const card = await screen.findByRole("article", {
      name: "Synthetic valley",
    });
    const traits = await within(card).findByRole("list", { name: "Traits" });

    // Assert
    expect(textsOf(traits, "listitem")).toEqual([
      "Hilly",
      "Sustained climb longest: 2.0 km",
      "Short climb longest: 300 m",
      "Sustained descent longest: 1.5 km",
      "Gentle slope longest: 1.0 km",
      "Tight turns 2",
    ]);
    expect(
      within(card).getByRole("table", { name: "Stretches" })
    ).toBeVisible();
    expect(card).not.toHaveTextContent("retired_trait");
    await waitFor(async () => {
      const [kept] = await db.table("routes").toArray();
      expect(kept.description.traitListVersion).toBe(1);
    });
  });

  it("should show no terrain at all when an older description cannot be worked out again", async () => {
    // Arrange
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    renderPage();
    await addValley();
    cleanup();
    await db
      .table("routes")
      .toCollection()
      .modify((route) => {
        route.krd = { ...route.krd, track: undefined };
        route.description = {
          ...route.description,
          traits: [{ id: "retired_trait", measure: 7 }],
          traitListVersion: 0,
        };
      });

    // Act
    renderPage();
    const card = await screen.findByRole("article", {
      name: "Synthetic valley",
    });
    await waitFor(() => expect(logged).toHaveBeenCalled());

    // Assert
    expect(card).toHaveTextContent(/^Synthetic valleyExportDelete$/);
    expect(JSON.stringify(logged.mock.calls)).not.toContain("Synthetic valley");
    logged.mockRestore();
  });
});

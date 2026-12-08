/**
 * The elevation profile on a Route's card, read as the athlete would on
 * "Your routes" over the real browser database (fake-indexeddb). The
 * expected positions come from the legs the synthetic file was laid with.
 */
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { db } from "../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../adapters/dexie/dexie-persistence-adapter";
import { renderWithProviders } from "../../test-utils";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import {
  SYNTHETIC_VALLEY_GPX,
  SYNTHETIC_VALLEY_NO_ALTITUDE_GPX,
  syntheticTerrainGpx,
} from "../../test-utils/synthetic-terrain-gpx";
import RoutesPage from "./RoutesPage";

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];
/** The profile is drawn 1000 wide and 200 tall, whatever its size on screen. */
const WIDTH = 1000;
/** The lowest tenth of the box, where the Route's lowest point is drawn. */
const NEAR_THE_BOTTOM = 180;
/** What the synthetic valley was laid with: 10 km, highest at km 4. */
const ROUTE_M = 10_000;
const SUMMIT_M = 4000;
const STRETCHES_M = [
  { start: 2000, length: 2000 },
  { start: 5000, length: 1500 },
  { start: 7500, length: 1000 },
  { start: 9000, length: 300 },
];
const across = (meters: number) => (meters / ROUTE_M) * WIDTH;
const ALTITUDE_TAG = /<ele>[^<]*<\/ele>/;

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const addValley = async (gpx = SYNTHETIC_VALLEY_GPX) => {
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });
  const user = userEvent.setup();
  // Add drops a file chosen before the athlete is known.
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled()
  );
  await user.upload(await screen.findByLabelText("GPX file"), gpxFile(gpx));
  return screen.findByRole("article", { name: "Synthetic valley" });
};

const findProfile = (card: HTMLElement) =>
  within(card).findByRole("img", { name: "Elevation profile" });

/** The drawn line as [x, y] pairs, y growing downwards as SVG has it. */
const lineOf = (profile: HTMLElement): number[][] =>
  (profile.querySelector("polyline")?.getAttribute("points") ?? "")
    .split(" ")
    .map((pair) => pair.split(",").map(Number));

const marksOf = (profile: HTMLElement) =>
  within(profile)
    .getAllByTestId("route-profile-stretch")
    .map((mark) => ({
      x: Number(mark.getAttribute("x")),
      width: Number(mark.getAttribute("width")),
    }));

describe("RoutesPage, the elevation profile on a Route's card", () => {
  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(clear);

  it("should draw altitude against distance for a Route that has relief", async () => {
    // Arrange
    const card = await addValley();

    // Act
    const profile = await findProfile(card);
    const line = lineOf(profile);
    const top = line.reduce((high, point) =>
      point[1] < high[1] ? point : high
    );

    // Assert
    expect(line[0]?.[0]).toBe(0);
    expect(line[line.length - 1]?.[0]).toBeCloseTo(WIDTH, 0);
    expect(top[0]).toBeCloseTo(across(SUMMIT_M), -1);
    expect(line[0]?.[1]).toBeGreaterThan(NEAR_THE_BOTTOM);
    expect(within(card).getByText("600 m")).toBeVisible();
    expect(within(card).getByText("500 m")).toBeVisible();
  });

  it("should mark each Stretch where it falls along the Route", async () => {
    // Arrange
    const card = await addValley();

    // Act
    const marks = marksOf(await findProfile(card));

    // Assert
    expect(marks).toHaveLength(STRETCHES_M.length);
    STRETCHES_M.forEach((stretch, index) => {
      expect(marks[index]?.x).toBeCloseTo(across(stretch.start), -1);
      expect(marks[index]?.width).toBeCloseTo(across(stretch.length), -1);
    });
  });

  it("should point a screen reader from the profile to the same Stretches as text", async () => {
    // Arrange
    const card = await addValley();

    // Act
    const profile = await findProfile(card);
    const table = within(card).getByRole("table", { name: "Stretches" });
    const [, ...rows] = within(table).getAllByRole("row");

    // Assert
    expect(profile).toHaveAccessibleDescription(
      "Each Stretch marked on this profile is listed in the Stretches table."
    );
    expect(profile.getAttribute("aria-details")).toBe(table.id);
    expect(table.id).not.toBe("");
    expect(rows).toHaveLength(marksOf(profile).length);
  });

  it("should show no profile for a Route whose relief is unknown", async () => {
    // Arrange
    const card = await addValley(SYNTHETIC_VALLEY_NO_ALTITUDE_GPX);

    // Act
    await within(card).findByText("This route has no relief data.");

    // Assert
    expect(within(card).queryByRole("img")).toBeNull();
    expect(within(card).queryByText("Elevation profile")).toBeNull();
  });

  it("should show no profile when too little of the Route carries altitude", async () => {
    // Arrange
    const lines = SYNTHETIC_VALLEY_GPX.split("\n");
    const halfBare = lines
      .map((line, index) =>
        index > lines.length / 2 ? line.replace(ALTITUDE_TAG, "") : line
      )
      .join("\n");
    const card = await addValley(halfBare);

    // Act
    await within(card).findByText("This route has no relief data.");

    // Assert
    expect(within(card).queryByRole("img")).toBeNull();
  });

  it("should draw a flat Route's profile with nothing marked and nothing to point at", async () => {
    // Arrange
    const flat = syntheticTerrainGpx("Synthetic valley", [{ meters: 3000 }]);
    const card = await addValley(flat);

    // Act
    const profile = await findProfile(card);

    // Assert
    expect(within(profile).queryAllByTestId("route-profile-stretch")).toEqual(
      []
    );
    expect(profile).not.toHaveAttribute("aria-details");
    expect(profile).not.toHaveAttribute("aria-describedby");
    expect(within(card).queryByRole("table")).toBeNull();
  });
});

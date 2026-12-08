/**
 * "Your routes", driven as the athlete would, on the real browser database
 * (fake-indexeddb): Add a GPX file and read the card it produces.
 */
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../adapters/dexie/dexie-persistence-adapter";
import { useWorkoutStore } from "../../store/workout-store";
import { renderWithProviders } from "../../test-utils";
import {
  gpxFile,
  SYNTHETIC_CLIMB_GPX,
  SYNTHETIC_CLIMB_POINTS,
} from "../../test-utils/synthetic-gpx";
import RoutesPage from "./RoutesPage";

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const OTHER_ATHLETE = "00000000-0000-4000-8000-0000000000a2";
const TABLES = ["routes", "profiles", "meta"];

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const activate = (profileId: string) =>
  db.table("meta").put({ key: "activeProfileId", value: profileId });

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
  return screen.findByRole("article", { name: "Synthetic climb" });
};

describe("RoutesPage", () => {
  beforeEach(async () => {
    await clear();
    await activate(ATHLETE);
  });

  afterEach(clear);

  it("should show the card of a Route as soon as its GPX file is added", async () => {
    // Arrange
    renderPage();

    // Act
    const card = await addClimb();

    // Assert
    expect(within(card).getByText("10.0 km")).toBeInTheDocument();
    expect(within(card).getByText("Point to point")).toBeInTheDocument();
    expect(within(card).getByText("300 m")).toBeInTheDocument();
    expect(within(card).getByText("Mountainous")).toBeInTheDocument();
  });

  it("should list the Route again after the App is reloaded", async () => {
    // Arrange
    renderPage();
    await addClimb();

    // Act
    cleanup();
    renderPage();

    // Assert
    expect(
      await screen.findByRole("article", { name: "Synthetic climb" })
    ).toBeInTheDocument();
  });

  it("should not show a Route to another athlete on the same device", async () => {
    // Arrange
    renderPage();
    await addClimb();

    // Act
    await activate(OTHER_ATHLETE);

    // Assert
    expect(await screen.findByText("You have no routes yet.")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("should keep the Route as a KRD course with its description, for the active athlete", async () => {
    // Arrange
    renderPage();
    await addClimb();

    // Act
    const [route, ...others] = await db.table("routes").toArray();

    // Assert
    expect(others).toEqual([]);
    expect(route.profileId).toBe(ATHLETE);
    expect(route.krd.type).toBe("course");
    expect(route.krd.track).toHaveLength(SYNTHETIC_CLIMB_POINTS);
    expect(route.description.shape).toBe("point_to_point");
    expect(route.description.relief.class).toBe("mountainous");
    expect(Number.isNaN(Date.parse(route.addedAt))).toBe(false);
  });

  it("should leave the workout store alone and send nothing over the network", async () => {
    // Arrange
    const fetched = vi.spyOn(globalThis, "fetch");
    const before = useWorkoutStore.getState();
    renderPage();

    // Act
    await addClimb();

    // Assert
    expect(fetched).not.toHaveBeenCalled();
    expect(useWorkoutStore.getState()).toBe(before);
    fetched.mockRestore();
  });

  it("should offer Add as the only action of the screen", async () => {
    // Arrange
    const chooser = vi.spyOn(HTMLInputElement.prototype, "click");
    const user = userEvent.setup();
    renderPage();
    await screen.findByText("You have no routes yet.");

    // Act
    const actions = screen.getAllByRole("button");
    await user.click(actions[0]);

    // Assert
    expect(actions).toHaveLength(1);
    expect(actions[0]).toHaveAccessibleName("Add");
    expect(chooser).toHaveBeenCalledTimes(1);
    chooser.mockRestore();
  });

  it("should take GPX files, several at a time", async () => {
    // Arrange
    renderPage();

    // Act
    const input = await screen.findByLabelText("GPX file");

    // Assert
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("multiple");
    expect(input).toHaveAttribute("accept", ".gpx,application/gpx+xml");
  });

  it("should render the page heading with the route-heading attribute", async () => {
    // Arrange
    renderPage();

    // Act
    const heading = await screen.findByRole("heading", { name: "Your routes" });

    // Assert
    expect(heading.tagName).toBe("H1");
    expect(heading).toHaveAttribute("data-route-heading");
  });
});

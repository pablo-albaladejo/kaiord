/**
 * "Your routes", driven as the athlete would, on the real browser database
 * (fake-indexeddb): Add a GPX file and read the card it produces.
 */
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useWorkoutStore } from "../../store/workout-store";
import {
  activateAthlete,
  addRouteFiles,
  clearRoutesTables,
  renderRoutesPage,
  ROUTES_ATHLETE,
  seedRoutesAthlete,
  storedRoutes,
} from "../../test-utils/routes-page-harness";
import {
  gpxFile,
  SYNTHETIC_CLIMB_GPX,
  SYNTHETIC_CLIMB_POINTS,
} from "../../test-utils/synthetic-gpx";

const OTHER_ATHLETE = "00000000-0000-4000-8000-0000000000a2";

const addClimb = async () => {
  await addRouteFiles(gpxFile(SYNTHETIC_CLIMB_GPX));
  return screen.findByRole("article", { name: "Synthetic climb" });
};

describe("RoutesPage", () => {
  beforeEach(seedRoutesAthlete);

  afterEach(clearRoutesTables);

  it("should show the card of a Route as soon as its GPX file is added", async () => {
    // Arrange
    renderRoutesPage();

    // Act
    const card = await addClimb();

    // Assert
    expect(within(card).getByText("10.0 km")).toBeInTheDocument();
    expect(within(card).getByText("Point to point")).toBeInTheDocument();
    expect(within(card).getByText("300 m")).toBeInTheDocument();
    expect(within(card).getAllByText("Mountainous")).toHaveLength(2);
  });

  it("should list the Route again after the App is reloaded", async () => {
    // Arrange
    renderRoutesPage();
    await addClimb();

    // Act
    cleanup();
    renderRoutesPage();

    // Assert
    expect(
      await screen.findByRole("article", { name: "Synthetic climb" })
    ).toBeInTheDocument();
  });

  it("should not show a Route to another athlete on the same device", async () => {
    // Arrange
    renderRoutesPage();
    await addClimb();

    // Act
    await activateAthlete(OTHER_ATHLETE);

    // Assert
    expect(await screen.findByText("You have no routes yet.")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("should keep the Route as a KRD course with its description, for the active athlete", async () => {
    // Arrange
    renderRoutesPage();
    await addClimb();

    // Act
    const [route, ...others] = await storedRoutes();

    // Assert
    expect(others).toEqual([]);
    expect(route.profileId).toBe(ROUTES_ATHLETE);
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
    renderRoutesPage();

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
    renderRoutesPage();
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
    renderRoutesPage();

    // Act
    const input = await screen.findByLabelText("GPX file");

    // Assert
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("multiple");
    expect(input).toHaveAttribute("accept", ".gpx,application/gpx+xml");
  });

  it("should take no file while there is no athlete to keep it for", async () => {
    // Arrange
    await clearRoutesTables();
    renderRoutesPage();

    // Act
    await screen.findByText("You have no routes yet.");

    // Assert
    expect(screen.getByRole("button", { name: "Add" })).toBeDisabled();
    expect(screen.getByLabelText("GPX file")).toBeDisabled();
  });

  it("should render the page heading with the route-heading attribute", async () => {
    // Arrange
    renderRoutesPage();

    // Act
    const heading = await screen.findByRole("heading", { name: "Your routes" });

    // Assert
    expect(heading.tagName).toBe("H1");
    expect(heading).toHaveAttribute("data-route-heading");
  });
});

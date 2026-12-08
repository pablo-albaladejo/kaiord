/**
 * A Route deleted while its description is being worked out again, on the
 * real browser database (fake-indexeddb). The description code is loaded
 * on demand; the test holds that load open to delete the Route meanwhile.
 */
import type * as RouteModule from "@kaiord/core/route";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "../../adapters/dexie/dexie-database";
import {
  clearRoutesTables,
  renderRoutesPage,
  ROUTES_ATHLETE,
  seedRoutesAthlete,
  storedRoutes,
} from "../../test-utils/routes-page-harness";
import { SYNTHETIC_CLIMB_GPX } from "../../test-utils/synthetic-gpx";
import { readGpxCourse } from "../../utils/read-gpx-course";

const descriptionCode = vi.hoisted(() => {
  let open = () => {};
  const loaded = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { loaded, open };
});

vi.mock("@kaiord/core/route", async (original) => {
  await descriptionCode.loaded;
  return original<typeof RouteModule>();
});

/** A Route as an older App kept it: described with a retired trait list. */
const seedStaleRoute = async () => {
  const krd = await readGpxCourse(SYNTHETIC_CLIMB_GPX);
  const { describeRoute } =
    await vi.importActual<typeof RouteModule>("@kaiord/core/route");
  await db.table("routes").put({
    id: "00000000-0000-4000-8000-00000000000b",
    profileId: ROUTES_ATHLETE,
    krd,
    description: { ...describeRoute(krd), traitListVersion: 0 },
    addedAt: "2026-01-01T00:00:00.000Z",
  });
};

describe("RoutesPage, a Route deleted while its description is refreshed", () => {
  beforeEach(seedRoutesAthlete);

  afterEach(clearRoutesTables);

  it("should keep the Route deleted once the description has been worked out", async () => {
    // Arrange
    const user = userEvent.setup();
    await seedStaleRoute();
    renderRoutesPage();
    const card = await screen.findByRole("article", {
      name: "Synthetic climb",
    });
    await user.click(
      within(card).getByRole("button", { name: "Delete Synthetic climb" })
    );
    await screen.findByText("You have no routes yet.");

    // Act
    descriptionCode.open();
    await vi.dynamicImportSettled();
    await db.transaction("rw", db.table("routes"), () => undefined);

    // Assert
    expect(await storedRoutes()).toEqual([]);
    expect(screen.getByText("You have no routes yet.")).toBeVisible();
    expect(screen.queryByRole("article")).toBeNull();
  });
});

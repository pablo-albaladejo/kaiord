/**
 * The elevation profile on a Route's card as a Spanish-speaking athlete
 * using a screen reader meets it.
 */
import { screen, within } from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { appI18n, setActiveLocale } from "../../i18n/i18n";
import type * as LocaleProviderModule from "../../i18n/LocaleProvider";
import {
  addRouteFiles,
  clearRoutesTables,
  renderRoutesPage,
  seedRoutesAthlete,
} from "../../test-utils/routes-page-harness";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import { SYNTHETIC_VALLEY_GPX } from "../../test-utils/synthetic-terrain-gpx";

vi.mock("../../i18n/LocaleProvider", async (original) => ({
  ...(await original<typeof LocaleProviderModule>()),
  useActiveLocale: () => "es",
}));

const addValley = async () => {
  renderRoutesPage();
  await addRouteFiles(gpxFile(SYNTHETIC_VALLEY_GPX), "es");
  return screen.findByRole("article", { name: "Synthetic valley" });
};

describe("RoutesPage in Spanish, the elevation profile on a Route's card", () => {
  beforeAll(() => setActiveLocale("es"));
  afterAll(() => appI18n.changeLanguage("en"));

  beforeEach(seedRoutesAthlete);

  afterEach(clearRoutesTables);

  it("should name the profile in Spanish and point at the table of Tramos", async () => {
    // Arrange
    const card = await addValley();

    // Act
    const profile = await within(card).findByRole("img", {
      name: "Perfil de altitud",
    });
    const table = within(card).getByRole("table", { name: "Tramos" });

    // Assert
    expect(profile).toHaveAccessibleDescription(
      "Cada tramo marcado en este perfil aparece en la tabla Tramos."
    );
    expect(profile.getAttribute("aria-details")).toBe(table.id);
  });
});

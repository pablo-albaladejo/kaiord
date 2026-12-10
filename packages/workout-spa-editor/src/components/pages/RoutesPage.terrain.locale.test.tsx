/**
 * The terrain on a Route's card as a Spanish-speaking athlete reads it:
 * every trait and Stretch by its Spanish name, never an identifier.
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
  textsOf,
} from "../../test-utils/routes-page-harness";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import {
  SYNTHETIC_VALLEY_GPX,
  SYNTHETIC_VALLEY_NO_ALTITUDE_GPX,
} from "../../test-utils/synthetic-terrain-gpx";

vi.mock("../../i18n/LocaleProvider", async (original) => ({
  ...(await original<typeof LocaleProviderModule>()),
  useActiveLocale: () => "es",
}));

const IDENTIFIER = /[a-z]_[a-z]/;
/** Spanish puts a no-break space between a figure and its percent sign. */
const ANY_SPACE = /\s/g;

const plain = (text: string | null) => text?.replace(ANY_SPACE, " ");

const addValley = async (gpx: string) => {
  renderRoutesPage();
  await addRouteFiles(gpxFile(gpx), "es");
  return screen.findByRole("article", { name: "Synthetic valley" });
};

const plainTextsOf = (parent: HTMLElement, role: string) =>
  textsOf(parent, role).map(plain);

describe("RoutesPage in Spanish, the terrain on a Route's card", () => {
  beforeAll(() => setActiveLocale("es"));
  afterAll(() => appI18n.changeLanguage("en"));

  beforeEach(seedRoutesAthlete);

  afterEach(clearRoutesTables);

  it("should name every trait and Stretch in Spanish and show no identifier", async () => {
    // Arrange
    const card = await addValley(SYNTHETIC_VALLEY_GPX);

    // Act
    const traits = await within(card).findByRole("list", { name: "Rasgos" });
    const table = within(card).getByRole("table", { name: "Tramos" });
    const [header, ...rows] = within(table).getAllByRole("row");

    // Assert
    expect(plainTextsOf(traits, "listitem")).toEqual([
      "Media montaña",
      "Subida sostenida tramo más largo: 2,0 km",
      "Subida corta tramo más largo: 300 m",
      "Bajada sostenida tramo más largo: 1,5 km",
      "Pendiente suave tramo más largo: 1,0 km",
      "Curvas cerradas 2",
    ]);
    expect(plainTextsOf(header, "columnheader")).toEqual([
      "Tramo",
      "Empieza en",
      "Longitud",
      "Pendiente media",
    ]);
    expect(rows.map((row) => plainTextsOf(row, "cell"))).toEqual([
      ["Subida sostenida", "2,0 km", "2,0 km", "5,0 %"],
      ["Bajada sostenida", "5,0 km", "1,5 km", "-6,0 %"],
      ["Pendiente suave", "7,5 km", "1,0 km", "2,0 %"],
      ["Subida corta", "9,0 km", "300 m", "6,0 %"],
    ]);
    expect(card.textContent).not.toMatch(IDENTIFIER);
  });

  it("should say in Spanish that a Route without altitude has no relief data", async () => {
    // Arrange
    const card = await addValley(SYNTHETIC_VALLEY_NO_ALTITUDE_GPX);

    // Act
    const notice = await within(card).findByText(
      "Esta ruta no tiene datos de relieve."
    );

    // Assert
    expect(notice).toBeVisible();
    expect(within(card).getByText("10,0 km")).toBeInTheDocument();
    expect(within(card).getByText("De punto a punto")).toBeInTheDocument();
    expect(card.textContent).not.toMatch(IDENTIFIER);
  });
});

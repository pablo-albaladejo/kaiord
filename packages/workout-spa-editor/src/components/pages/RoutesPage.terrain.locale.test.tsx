/**
 * The terrain on a Route's card as a Spanish-speaking athlete reads it:
 * every trait and Stretch by its Spanish name, never an identifier.
 */
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

import { db } from "../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../adapters/dexie/dexie-persistence-adapter";
import { appI18n, setActiveLocale } from "../../i18n/i18n";
import type * as LocaleProviderModule from "../../i18n/LocaleProvider";
import { renderWithProviders } from "../../test-utils";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import {
  SYNTHETIC_VALLEY_GPX,
  SYNTHETIC_VALLEY_NO_ALTITUDE_GPX,
} from "../../test-utils/synthetic-terrain-gpx";
import RoutesPage from "./RoutesPage";

vi.mock("../../i18n/LocaleProvider", async (original) => ({
  ...(await original<typeof LocaleProviderModule>()),
  useActiveLocale: () => "es",
}));

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];
const IDENTIFIER = /[a-z]_[a-z]/;
/** Spanish puts a no-break space between a figure and its percent sign. */
const ANY_SPACE = /\s/g;

const plain = (text: string | null) => text?.replace(ANY_SPACE, " ");

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const addValley = async (gpx: string) => {
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });
  const user = userEvent.setup();
  await user.upload(await screen.findByLabelText("Archivo GPX"), gpxFile(gpx));
  return screen.findByRole("article", { name: "Synthetic valley" });
};

const textsOf = (parent: HTMLElement, role: string) =>
  within(parent)
    .getAllByRole(role)
    .map((element) => plain(element.textContent));

describe("RoutesPage in Spanish, the terrain on a Route's card", () => {
  beforeAll(() => setActiveLocale("es"));
  afterAll(() => appI18n.changeLanguage("en"));

  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(clear);

  it("should name every trait and Stretch in Spanish and show no identifier", async () => {
    // Arrange
    const card = await addValley(SYNTHETIC_VALLEY_GPX);

    // Act
    const traits = await within(card).findByRole("list", { name: "Rasgos" });
    const table = within(card).getByRole("table", { name: "Tramos" });
    const [header, ...rows] = within(table).getAllByRole("row");

    // Assert
    expect(textsOf(traits, "listitem")).toEqual([
      "Media montaña",
      "Subida sostenida tramo más largo: 2,0 km",
      "Subida corta tramo más largo: 300 m",
      "Bajada sostenida tramo más largo: 1,5 km",
      "Pendiente suave tramo más largo: 1,0 km",
      "Curvas cerradas 2",
    ]);
    expect(textsOf(header, "columnheader")).toEqual([
      "Tramo",
      "Empieza en",
      "Longitud",
      "Pendiente media",
    ]);
    expect(rows.map((row) => textsOf(row, "cell"))).toEqual([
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

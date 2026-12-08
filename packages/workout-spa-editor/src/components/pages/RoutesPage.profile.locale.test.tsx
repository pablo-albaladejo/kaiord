/**
 * The elevation profile on a Route's card as a Spanish-speaking athlete
 * using a screen reader meets it.
 */
import { screen, waitFor, within } from "@testing-library/react";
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
import { SYNTHETIC_VALLEY_GPX } from "../../test-utils/synthetic-terrain-gpx";
import RoutesPage from "./RoutesPage";

vi.mock("../../i18n/LocaleProvider", async (original) => ({
  ...(await original<typeof LocaleProviderModule>()),
  useActiveLocale: () => "es",
}));

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const addValley = async () => {
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });
  const user = userEvent.setup();
  // Add drops a file chosen before the athlete is known.
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Añadir" })).toBeEnabled()
  );
  await user.upload(
    await screen.findByLabelText("Archivo GPX"),
    gpxFile(SYNTHETIC_VALLEY_GPX)
  );
  return screen.findByRole("article", { name: "Synthetic valley" });
};

describe("RoutesPage in Spanish, the elevation profile on a Route's card", () => {
  beforeAll(() => setActiveLocale("es"));
  afterAll(() => appI18n.changeLanguage("en"));

  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(clear);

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

/**
 * "Your routes" in Spanish: the empty state and the message for the files
 * that could not be added, on the real browser database (fake-indexeddb).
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
import { renderWithProviders } from "../../test-utils";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import {
  NOT_GPX_TEXT,
  SYNTHETIC_ONE_POINT_GPX,
} from "../../test-utils/synthetic-gpx-batch";
import RoutesPage from "./RoutesPage";

vi.mock("../../i18n/LocaleProvider", () => ({
  useActiveLocale: () => "es",
}));

const ATHLETE = "00000000-0000-4000-8000-0000000000a1";
const TABLES = ["routes", "profiles", "meta"];

const clear = () => Promise.all(TABLES.map((name) => db.table(name).clear()));

const renderPage = () =>
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });

describe("RoutesPage in Spanish, adding several files", () => {
  beforeAll(() => setActiveLocale("es"));
  afterAll(() => appI18n.changeLanguage("en"));

  beforeEach(async () => {
    await clear();
    await db.table("meta").put({ key: "activeProfileId", value: ATHLETE });
  });

  afterEach(clear);

  it("should tell an athlete with no Routes how to add the first", async () => {
    // Arrange
    renderPage();

    // Act
    const empty = await screen.findByTestId("routes-empty");

    // Assert
    expect(empty).toHaveTextContent("Aún no tienes rutas.");
    expect(empty).toHaveTextContent(
      "Elige Añadir y selecciona los archivos GPX de las carreteras por las que sales."
    );
    expect(screen.getByRole("button", { name: "Añadir" })).toBeVisible();
  });

  it("should say how many files could not be added and why", async () => {
    // Arrange
    const user = userEvent.setup();
    renderPage();

    // Act
    await user.upload(await screen.findByLabelText("Archivo GPX"), [
      gpxFile(NOT_GPX_TEXT, "notas.gpx"),
      gpxFile(SYNTHETIC_ONE_POINT_GPX, "punto.gpx"),
    ]);

    // Assert
    const notice = await screen.findByRole("status");
    expect(notice).toHaveTextContent("No se han podido añadir 2 archivos.");
    expect(within(notice).getByText("No es un archivo GPX (1)")).toBeVisible();
    expect(
      within(notice).getByText("Menos de dos puntos: no hay recorrido (1)")
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Descartar" })).toBeVisible();
  });
});

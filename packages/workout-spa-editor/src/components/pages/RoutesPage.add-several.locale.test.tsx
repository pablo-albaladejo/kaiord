/**
 * "Your routes" in Spanish: the empty state and the message for the files
 * that could not be added, on the real browser database (fake-indexeddb).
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
import {
  addRouteFiles,
  clearRoutesTables,
  renderRoutesPage,
  seedRoutesAthlete,
} from "../../test-utils/routes-page-harness";
import { gpxFile } from "../../test-utils/synthetic-gpx";
import {
  NOT_GPX_TEXT,
  SYNTHETIC_ONE_POINT_GPX,
} from "../../test-utils/synthetic-gpx-batch";

vi.mock("../../i18n/LocaleProvider", () => ({
  useActiveLocale: () => "es",
}));

describe("RoutesPage in Spanish, adding several files", () => {
  beforeAll(() => setActiveLocale("es"));
  afterAll(() => appI18n.changeLanguage("en"));

  beforeEach(seedRoutesAthlete);

  afterEach(clearRoutesTables);

  it("should tell an athlete with no Routes how to add the first", async () => {
    // Arrange
    renderRoutesPage();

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
    renderRoutesPage();

    // Act
    await addRouteFiles(
      [
        gpxFile(NOT_GPX_TEXT, "notas.gpx"),
        gpxFile(SYNTHETIC_ONE_POINT_GPX, "punto.gpx"),
      ],
      "es"
    );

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

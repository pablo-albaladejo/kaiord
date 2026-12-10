import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { db } from "../../../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../../../adapters/dexie/dexie-persistence-adapter";
import { CapabilitiesProvider } from "../../../contexts/capabilities-context";
import { loadLocaleNamespaces } from "../../../i18n/resources";
import { getTranslate } from "../../../i18n/use-translate";
import { renderWithProviders } from "../../../test-utils";
import {
  CAPABILITY_TEST_PROFILE_ID,
  clearCapabilities,
  seedCapabilities,
} from "../../../test-utils/seed-capabilities";
import { CapabilitiesTab } from "./CapabilitiesTab";

const ROUTES_NAME = "capabilities.items.routes.name";
const ROUTES_HINT = "capabilities.items.routes.hint";

const renderTab = () =>
  renderWithProviders(
    <CapabilitiesProvider>
      <CapabilitiesTab />
    </CapabilitiesProvider>,
    { persistence: createDexiePersistence(db) }
  );

const decisions = async () =>
  Object.fromEntries(
    (
      await db
        .table("capabilityDecisions")
        .where("profileId")
        .equals(CAPABILITY_TEST_PROFILE_ID)
        .toArray()
    ).map((d) => [d.capabilityId, d.on])
  );

describe("CapabilitiesTab", () => {
  afterEach(clearCapabilities);

  it("should list Routes off for a new athlete", async () => {
    // Arrange
    await seedCapabilities([]);

    // Act
    renderTab();

    // Assert
    const toggle = await screen.findByRole("switch", { name: "Routes" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("should name and describe Routes in English and Spanish", async () => {
    // Arrange
    await loadLocaleNamespaces("es");
    const en = getTranslate("settings", "en");
    const es = getTranslate("settings", "es");

    // Act
    const names = [en(ROUTES_NAME), es(ROUTES_NAME)];
    const hints = [en(ROUTES_HINT), es(ROUTES_HINT)];

    // Assert
    expect(names).toEqual(["Routes", "Rutas"]);
    expect(hints).toEqual([
      "Add the roads you ride from a GPX file and see the terrain of each one.",
      "Añade desde un archivo GPX las carreteras por las que ruedas y mira el terreno de cada una.",
    ]);
  });

  it("should turn Routes off and on again and keep the Routes", async () => {
    // Arrange
    await seedCapabilities(["routes"]);
    await db.table("routes").put({
      id: "r1",
      profileId: CAPABILITY_TEST_PROFILE_ID,
      addedAt: "2026-12-04T10:00:00.000Z",
    });
    const user = userEvent.setup();
    renderTab();
    const toggle = await screen.findByRole("switch", { name: "Routes" });
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));

    // Act
    await user.click(toggle);
    await waitFor(() =>
      expect(toggle).toHaveAttribute("aria-checked", "false")
    );
    const whileOff = await db.table("routes").count();
    await user.click(toggle);

    // Assert
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));
    expect(whileOff).toBe(1);
    expect(await db.table("routes").count()).toBe(1);
    await db.table("routes").clear();
  });

  it("should list Templates off for a new athlete", async () => {
    // Arrange
    await seedCapabilities([]);

    // Act
    renderTab();

    // Assert
    const toggle = await screen.findByRole("switch", { name: "Templates" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("should activate Templates in one step", async () => {
    // Arrange
    await seedCapabilities([]);
    const user = userEvent.setup();
    renderTab();

    // Act
    await user.click(await screen.findByRole("switch", { name: "Templates" }));

    // Assert
    await waitFor(async () =>
      expect(await decisions()).toEqual({ templates: true })
    );
    await waitFor(() =>
      expect(screen.getByRole("switch", { name: "Templates" })).toHaveAttribute(
        "aria-checked",
        "true"
      )
    );
  });

  it("should deactivate Templates and keep the templates", async () => {
    // Arrange
    await seedCapabilities(["templates"]);
    await db.table("templates").put({ id: "t1", name: "Tempo", sport: "run" });
    const user = userEvent.setup();
    renderTab();
    const toggle = await screen.findByRole("switch", { name: "Templates" });
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));

    // Act
    await user.click(toggle);

    // Assert
    await waitFor(async () =>
      expect(await decisions()).toEqual({ templates: false })
    );
    expect(await db.table("templates").count()).toBe(1);
    await db.table("templates").clear();
  });
});

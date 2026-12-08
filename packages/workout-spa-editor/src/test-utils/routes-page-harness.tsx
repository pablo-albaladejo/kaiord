/**
 * "Your routes" as the athlete meets it, for the RoutesPage tests: one
 * athlete on the real browser database (fake-indexeddb), the page behind
 * its Feature, and Add driven only once the page can take a file.
 */
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { db } from "../adapters/dexie/dexie-database";
import { createDexiePersistence } from "../adapters/dexie/dexie-persistence-adapter";
import RoutesPage from "../components/pages/RoutesPage";
import { renderWithProviders } from "../test-utils";

export const ROUTES_ATHLETE = "00000000-0000-4000-8000-0000000000a1";

const TABLES = ["routes", "profiles", "meta"];

/** What the page calls Add and its file chooser, per language. */
const LABELS = {
  en: { add: "Add", file: "GPX file" },
  es: { add: "Añadir", file: "Archivo GPX" },
};

export type RoutesPageLanguage = keyof typeof LABELS;

export const clearRoutesTables = async (): Promise<void> => {
  await Promise.all(TABLES.map((name) => db.table(name).clear()));
};

export const activateAthlete = async (
  profileId = ROUTES_ATHLETE
): Promise<void> => {
  await db.table("meta").put({ key: "activeProfileId", value: profileId });
};

/** An empty database with one active athlete: every test's starting point. */
export const seedRoutesAthlete = async (): Promise<void> => {
  await clearRoutesTables();
  await activateAthlete();
};

export const storedRoutes = () => db.table("routes").toArray();

export const renderRoutesPage = () =>
  renderWithProviders(<RoutesPage />, {
    persistence: createDexiePersistence(db),
    capabilities: ["routes"],
  });

/** Add is disabled until the page knows which athlete the Routes are for. */
export const waitForAdd = async (
  language: RoutesPageLanguage = "en"
): Promise<void> => {
  const { add } = LABELS[language];
  await waitFor(() =>
    expect(screen.getByRole("button", { name: add })).toBeEnabled()
  );
};

/** Chooses GPX files in Add's file chooser, once Add can take them. */
export const addRouteFiles = async (
  files: File | File[],
  language: RoutesPageLanguage = "en"
) => {
  const user = userEvent.setup();
  await waitForAdd(language);
  await user.upload(screen.getByLabelText(LABELS[language].file), files);
  return user;
};

/** The text of every element of one role inside `parent`, in order. */
export const textsOf = (parent: HTMLElement, role: string) =>
  within(parent)
    .getAllByRole(role)
    .map((element) => element.textContent);

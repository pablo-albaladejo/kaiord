/**
 * Forward migration to v42 — the Routes store. Seeding a real v41 database,
 * then opening KaiordDatabase, adds an empty `routes` store keyed by the
 * Route's id and indexed by profile, and keeps the rows of every other store.
 */
import "fake-indexeddb/auto";

import Dexie from "dexie";
import { describe, expect, it } from "vitest";

import { sharedKaiordDatabase } from "../../test-utils/shared-kaiord-database";
import { SCHEMAS } from "./dexie-schemas";
import { V37_STORES } from "./dexie-v37-migration";
import { V40_STORES } from "./dexie-v40-migration";
import { V38_STORES } from "./register-kaiord-v38";
import { V41_STORES } from "./register-kaiord-v41";

const SEED_VERSION = 41;
const SCHEMA_HEAD = 42;
const AT = "2026-12-04T10:00:00.000Z";

const seedV41 = async (name: string): Promise<void> => {
  const older = new Dexie(name);
  older.version(SEED_VERSION).stores({
    ...SCHEMAS.v35,
    ...V37_STORES,
    ...V38_STORES,
    ...V40_STORES,
    ...V41_STORES,
  });
  await older.open();
  await older.table("athleteNotes").add({
    id: "p-1:train2go:42",
    profileId: "p-1",
    text: "on the trainer",
    updatedAt: AT,
  });
  older.close();
};

describe("Dexie Routes store (v42) migration", () => {
  const db = sharedKaiordDatabase("v42");

  it("should add an empty Routes store and keep the other stores", async () => {
    // Arrange
    await seedV41(db.name);

    // Act
    await db.open();
    const version = db.verno;
    const routes = await db.table("routes").count();
    const notes = await db.table("athleteNotes").count();
    db.close();

    // Assert
    expect(version).toBe(SCHEMA_HEAD);
    expect(routes).toBe(0);
    expect(notes).toBe(1);
  });

  it("should store a Route by its id and find it by profile", async () => {
    // Arrange
    await seedV41(db.name);
    const route = { id: "r-1", profileId: "p-1", addedAt: AT };

    // Act
    await db.open();
    await db.table("routes").put(route);
    const byId = await db.table("routes").get("r-1");
    const byProfile = await db
      .table("routes")
      .where("profileId")
      .equals("p-1")
      .toArray();
    db.close();

    // Assert
    expect(byId).toStrictEqual(route);
    expect(byProfile).toStrictEqual([route]);
  });
});

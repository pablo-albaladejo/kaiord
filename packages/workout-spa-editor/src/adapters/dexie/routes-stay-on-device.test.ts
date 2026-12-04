/**
 * The athlete's Routes never leave this device: not in the Drive sync
 * snapshot, not in a backup file, and a snapshot from elsewhere cannot
 * remove or replace them. They still follow the athlete when the default
 * profile is re-keyed.
 */
import "fake-indexeddb/auto";

import { describe, expect, it } from "vitest";

import { exportBackup } from "../../application/backup/export-backup";
import { exportSnapshot } from "../../application/sync/export-snapshot";
import { rekeyDeviceLocal } from "../../application/sync/import-reconciled-snapshot";
import { importSnapshot } from "../../application/sync/import-snapshot";
import { sharedKaiordDatabase } from "../../test-utils/shared-kaiord-database";
import { createDexieSnapshotPort } from "./dexie-snapshot-port";

const ROUTE = {
  id: "route-on-device",
  profileId: "p-1",
  addedAt: "2026-12-04T10:00:00.000Z",
};

describe("the Routes stay on the device", () => {
  const db = sharedKaiordDatabase("routes-on-device");

  it("should leave the Routes out of the sync snapshot", async () => {
    // Arrange
    await db.open();
    await db.table("routes").add(ROUTE);
    const port = createDexieSnapshotPort(db);

    // Act
    const snapshot = await exportSnapshot({ port, deviceId: "dev-1" });
    db.close();

    // Assert
    expect(snapshot.tables).not.toHaveProperty("routes");
    expect(JSON.stringify(snapshot)).not.toContain(ROUTE.id);
  });

  it("should keep this device's Routes when a remote snapshot is imported", async () => {
    // Arrange
    await db.open();
    await db.table("routes").add(ROUTE);
    const port = createDexieSnapshotPort(db);
    const remote = await exportSnapshot({ port, deviceId: "dev-2" });
    remote.tables.routes = [{ ...ROUTE, id: "remote-route" }];

    // Act
    await importSnapshot({ port, snapshot: remote });
    const ids = (await db.table("routes").toArray()).map((r) => r.id);
    db.close();

    // Assert
    expect(ids).toEqual([ROUTE.id]);
  });

  it("should leave the Routes out of a backup file", async () => {
    // Arrange
    await db.open();
    await db.table("routes").add(ROUTE);
    const port = createDexieSnapshotPort(db);

    // Act
    const backup = await exportBackup({ port, deviceId: "dev-1" });
    db.close();

    // Assert
    expect(backup.tables).not.toHaveProperty("routes");
    expect(JSON.stringify(backup)).not.toContain(ROUTE.id);
  });

  it("should move the Routes with the athlete when the default profile is re-keyed", async () => {
    // Arrange
    await db.open();
    await db.table("routes").add(ROUTE);
    const port = createDexieSnapshotPort(db);

    // Act
    await port.updateDeviceLocal(
      rekeyDeviceLocal({ from: ["p-1"], to: "p-2" })
    );
    const routes = await db.table("routes").toArray();
    db.close();

    // Assert
    expect(routes).toEqual([{ ...ROUTE, profileId: "p-2" }]);
  });
});

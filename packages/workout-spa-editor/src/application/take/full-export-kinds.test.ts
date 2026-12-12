import { describe, expect, it } from "vitest";

import { BACKUP_TABLE_POLICY } from "../backup/backup-table-policy";
import { FULL_EXPORT_TABLES } from "./full-export-kinds";

/**
 * Stored tables that hold no planned, done, notes or health data: the
 * profile, settings, the assistant's chat, links between rows and device
 * bookkeeping. A new table must land in a kind or here, never nowhere.
 */
const NOT_A_KIND = [
  "aiModelBindings",
  "aiProviders",
  "autoMatchDismissals",
  "bridges",
  "capabilityDecisions",
  "chatConversations",
  "chatMessages",
  "coachingSyncState",
  "connections",
  "dataTypeSourcePolicy",
  "exportLedger",
  "integrationPolicies",
  "meta",
  "profiles",
  "sessionMatches",
  "syncState",
  "tombstones",
  "traces",
  "usageEvents",
  "userPreferences",
];

describe("FULL_EXPORT_TABLES", () => {
  it("should place every stored table in a kind or name it as no kind", () => {
    // Arrange
    const inKinds = Object.values(FULL_EXPORT_TABLES).flatMap(Object.keys);

    // Act
    const placed = [...inKinds, ...NOT_A_KIND].sort();

    // Assert
    expect(placed).toEqual(Object.keys(BACKUP_TABLE_POLICY).sort());
  });
});

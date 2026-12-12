import { CURRENT_KRD_VERSION } from "@kaiord/core";
import { unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { createInMemorySnapshotPort } from "../../test-utils/in-memory-snapshot-port";
import { zipFiles } from "../../utils/zip-files";
import { fullExport } from "./full-export";

const P = "p-1";
const T0 = "2026-01-06T18:00:00.000Z";

const workoutKrd = {
  version: CURRENT_KRD_VERSION,
  type: "structured_workout",
  metadata: { created: T0, sport: "cycling" },
  extensions: {
    structured_workout: { name: "Easy", sport: "cycling", steps: [] },
  },
};

const activityKrd = {
  version: CURRENT_KRD_VERSION,
  type: "recorded_activity",
  metadata: { created: T0, sport: "running" },
  sessions: [
    {
      startTime: T0,
      totalElapsedTime: 180,
      totalTimerTime: 180,
      totalDistance: 600,
      sport: "running",
    },
  ],
  records: [{ timestamp: T0, heartRate: 130 }],
};

const hrv = {
  kind: "hrv",
  version: "2.0",
  measuredAt: "2026-01-08T06:00:00.000Z",
  rMSSD: 48,
  measurementWindow: "overnight",
};

/** One row of every kind for the athlete, plus rows a Full export must skip. */
const store = (): Record<string, unknown[]> => ({
  meta: [{ key: "activeProfileId", value: P }],
  profiles: [{ id: P, name: "Synthetic" }],
  aiProviders: [{ id: "ai-1", apiKey: "ciphertext" }],
  workouts: [
    { id: "w-1", profileId: P, date: "2026-01-05", krd: workoutKrd },
    { id: "w-other", profileId: "p-2", date: "2026-01-05", krd: workoutKrd },
  ],
  templates: [{ id: "t-1", name: "Easy", krd: workoutKrd }],
  coachingActivities: [
    { id: `${P}:train2go:1`, profileId: P, date: "2026-01-05" },
  ],
  plannedSessions: [
    { id: `${P}:train2go:2`, profileId: P, date: "2026-01-06" },
  ],
  activities: [
    { id: "a-1", profileId: P, date: "2026-01-06", krd: activityKrd },
    { id: "a-2", profileId: P, date: "2026-01-07", krd: null, sport: "run" },
  ],
  athleteNotes: [{ id: "n-1", profileId: P, date: "2026-01-05", text: "Hi" }],
  coachingDayNotes: [
    { id: `${P}:train2go:2026-01-05`, profileId: P, date: "2026-01-05" },
  ],
  healthHrv: [{ id: "h-1", profileId: P, date: "2026-01-08", krd: hrv }],
  healthDaily: [
    {
      id: "d-1",
      profileId: P,
      date: "2026-01-08",
      krd: { kind: "daily", steps: 9000 },
    },
  ],
  healthStrain: [
    { id: "s-1", profileId: P, date: "2026-01-08", krd: { kind: "strain" } },
  ],
  intakeEntries: [{ id: "i-1", profileId: P, date: "2026-01-08", kcal: 500 }],
  labReports: [{ id: "l-1", profileId: P, date: "2026-01-09" }],
});

type Row = Record<string, unknown> & { krdFile?: string };
type RecordsFile = { table: string; krdHealthKey?: string; rows: Row[] };

/** Re-reads a Full export ZIP as the device store's tables. */
const reread = (zip: Uint8Array): Record<string, unknown[]> => {
  const entries = unzipSync(zip);
  const json = (name: string) =>
    JSON.parse(new TextDecoder().decode(entries[name]));
  const tables: Record<string, unknown[]> = {};
  for (const name of Object.keys(entries).filter((n) =>
    n.startsWith("records/")
  )) {
    const file = json(name) as RecordsFile;
    tables[file.table] = file.rows.map(({ krdFile, ...row }) => {
      if (!krdFile) return row;
      const doc = json(krdFile);
      const krd = file.krdHealthKey
        ? doc.extensions.health[file.krdHealthKey]
        : doc;
      return { ...row, krd };
    });
  }
  return tables;
};

const ofAthlete = (tables: Record<string, unknown[]>, names: string[]) =>
  Object.fromEntries(
    names.map((name) => [
      name,
      (tables[name] ?? []).filter((row) => (row as Row).profileId !== "p-2"),
    ])
  );

const KIND_TABLES = [
  "workouts",
  "templates",
  "coachingActivities",
  "plannedSessions",
  "activities",
  "athleteNotes",
  "coachingDayNotes",
  "healthHrv",
  "healthDaily",
  "healthStrain",
  "intakeEntries",
  "labReports",
];

describe("fullExport", () => {
  it("should lose nothing: re-reading the Full export yields the athlete's store", async () => {
    // Arrange
    const tables = store();
    const port = createInMemorySnapshotPort({
      schemaVersion: 40,
      tables,
      tombstones: [],
    });

    // Act
    const result = await fullExport({ port });
    const reread_ = reread(await zipFiles(result.files));

    // Assert
    expect(reread_).toEqual(ofAthlete(tables, KIND_TABLES));
  });

  it("should never carry a Loss notice", async () => {
    // Arrange
    const port = createInMemorySnapshotPort({
      schemaVersion: 40,
      tables: store(),
      tombstones: [],
    });

    // Act
    const result = await fullExport({ port });

    // Assert
    expect(result.lossNotice.items).toEqual([]);
  });

  it("should write each KRD file as valid KRD stamped with the format version", async () => {
    // Arrange
    const tables = store();
    tables.workouts = [
      {
        id: "w-old",
        profileId: P,
        date: "2026-01-05",
        krd: { ...workoutKrd, version: "1.0" },
      },
    ];
    const port = createInMemorySnapshotPort({
      schemaVersion: 40,
      tables,
      tombstones: [],
    });

    // Act
    const result = await fullExport({ port });

    // Assert
    const krdFiles = result.files.filter((f) => f.name.endsWith(".krd"));
    const docs = krdFiles.map((f) =>
      JSON.parse(new TextDecoder().decode(f.bytes))
    );
    expect(krdFiles.map((f) => f.name).sort()).toEqual([
      "krd/activities/a-1.krd",
      "krd/healthHrv/h-1.krd",
      "krd/templates/t-1.krd",
      "krd/workouts/w-old.krd",
    ]);
    expect(new Set(docs.map((d) => d.version))).toEqual(
      new Set([CURRENT_KRD_VERSION])
    );
    expect(
      docs.find((d) => d.type === "hrv_summary").extensions.health.hrv
    ).toEqual(hrv);
  });

  it("should stamp the manifest and every records file with the format version", async () => {
    // Arrange
    const port = createInMemorySnapshotPort({
      schemaVersion: 40,
      tables: store(),
      tombstones: [],
    });

    // Act
    const result = await fullExport({ port, now: () => new Date(T0) });

    // Assert
    const json = result.files
      .filter((f) => f.name.endsWith(".json"))
      .map((f) => JSON.parse(new TextDecoder().decode(f.bytes)));
    const manifest = json.find((j) => j.kinds);
    expect(manifest).toMatchObject({
      fullExport: "kaiord-full-export",
      fullExportVersion: 1,
      krdVersion: CURRENT_KRD_VERSION,
      exportedAt: T0,
      kinds: ["planned", "done", "notes", "health"],
      range: null,
    });
    for (const file of json) expect(file.krdVersion).toBe(CURRENT_KRD_VERSION);
  });

  it("should keep only the chosen kinds and the Days in range", async () => {
    // Arrange
    const port = createInMemorySnapshotPort({
      schemaVersion: 40,
      tables: store(),
      tombstones: [],
    });

    // Act
    const result = await fullExport({
      port,
      kinds: ["done", "notes"],
      range: { from: "2026-01-06", to: "2026-01-07" },
    });
    const tables = reread(await zipFiles(result.files));

    // Assert
    expect(Object.keys(tables).sort()).toEqual([
      "activities",
      "athleteNotes",
      "coachingDayNotes",
    ]);
    expect(tables.activities.map((r) => (r as Row).id)).toEqual(["a-1", "a-2"]);
    expect(tables.athleteNotes).toEqual([]);
  });
});

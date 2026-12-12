import { CURRENT_KRD_VERSION } from "@kaiord/core";
import * as csv from "@kaiord/csv";
import { describe, expect, it } from "vitest";

import { createInMemorySnapshotPort } from "../../../test-utils/in-memory-snapshot-port";
import { csvExport } from "./csv-export";

const P = "p-1";
const T0 = "2026-02-02T07:00:00.000Z";
const BPM_LOW = 60;
const BPM_HIGH = 70;
const FIRST_COLUMNS = 5;

const workoutKrd = {
  version: CURRENT_KRD_VERSION,
  type: "structured_workout",
  metadata: { created: T0, sport: "running" },
  extensions: {
    structured_workout: {
      name: "Strides",
      sport: "running",
      steps: [
        {
          repeatCount: 6,
          steps: [
            {
              stepIndex: 0,
              durationType: "time",
              duration: { type: "time", seconds: 20 },
              targetType: "open",
              target: { type: "open" },
              intensity: "active",
            },
          ],
        },
      ],
    },
  },
};

const activityKrd = {
  version: CURRENT_KRD_VERSION,
  type: "recorded_activity",
  metadata: { created: T0, sport: "running" },
  sessions: [{ startTime: T0, totalElapsedTime: 600, sport: "running" }],
  records: [{ timestamp: T0, heartRate: 130 }],
};

const store = (): Record<string, unknown[]> => ({
  meta: [{ key: "activeProfileId", value: P }],
  workouts: [
    { id: "w-1", profileId: P, date: "2026-02-04", krd: workoutKrd },
    { id: "w-2", profileId: "p-2", date: "2026-02-04", krd: workoutKrd },
  ],
  activities: [
    { id: "a-1", profileId: P, date: "2026-02-02", krd: activityKrd },
    {
      id: "a-2",
      profileId: P,
      date: "2026-02-03",
      sport: "cycling",
      durationSeconds: 3600,
    },
  ],
  coachingDayNotes: [
    {
      id: `${P}:train2go:2026-02-02`,
      profileId: P,
      source: "train2go",
      date: "2026-02-02",
      comments: [
        { author: "Coach", isOwn: false, timestamp: "8:00", text: "Go easy" },
        { author: "Me", isOwn: true, timestamp: "9:00", text: "Done, felt ok" },
      ],
      fetchedAt: T0,
    },
  ],
  healthHrv: [
    {
      id: "h-1",
      profileId: P,
      date: "2026-02-03",
      krd: {
        kind: "hrv",
        version: "2.0",
        measuredAt: "2026-02-03T06:00:00.000Z",
        rMSSD: 51,
        measurementWindow: "overnight",
      },
    },
  ],
  healthHeartRateSeries: [
    {
      id: "hr-1",
      profileId: P,
      date: "2026-02-03",
      krd: {
        startTime: T0,
        intervalSeconds: 60,
        samples: [BPM_LOW, null, BPM_HIGH],
      },
    },
  ],
});

const portOf = () =>
  createInMemorySnapshotPort({
    schemaVersion: 40,
    tables: store(),
    tombstones: [],
  });

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

const exportOf = async (range?: { from: string; to: string }) => {
  const port = portOf();
  const result = await csvExport({ port, csv, range });
  const files = new Map(result.files.map((f) => [f.name, text(f.bytes)]));
  const rows = (name: string) => files.get(name)?.trimEnd().split("\r\n");
  return { result, files, rows };
};

describe("csvExport", () => {
  it("should write one CSV file per kind, every kind with equal weight", async () => {
    // Arrange
    const expected = [
      "workouts.csv",
      "templates.csv",
      "coachingActivities.csv",
      "plannedSessions.csv",
      "activities.csv",
      "athleteNotes.csv",
      "coachingDayNotes.csv",
      "healthSleep.csv",
      "healthHrv.csv",
      "healthStrain.csv",
      "healthHeartRateSeries.csv",
      "intakeEntries.csv",
      "labValues.csv",
    ];

    // Act
    const { files } = await exportOf();

    // Assert
    expect([...files.keys()]).toEqual(expect.arrayContaining(expected));
  });

  it("should write a kind with no items as its header alone", async () => {
    // Arrange
    const name = "intakeEntries.csv";

    // Act
    const { files } = await exportOf();

    // Assert
    expect(files.get(name)).toBe(
      "date,logged_at,meal_slot,label,kcal,protein_g,carb_g,fat_g\r\n"
    );
  });

  it("should write each Workout with its planned Day and totals", async () => {
    // Arrange
    const name = "workouts.csv";

    // Act
    const { rows } = await exportOf();

    // Assert
    expect(rows(name)).toEqual([
      "planned_date,date,created,name,sport,sub_sport,pool_length_m,steps,time_s,distance_m,notes",
      "2026-02-04,2026-02-02,2026-02-02T07:00:00.000Z,Strides,running,,,6,120,,",
    ]);
  });

  it("should write every Activity, a summary-only one included", async () => {
    // Arrange
    const name = "activities.csv";

    // Act
    const { rows } = await exportOf();

    // Assert
    expect(
      rows(name)
        ?.slice(1)
        .map((r) => r.split(",").slice(0, FIRST_COLUMNS))
    ).toEqual([
      ["2026-02-02", T0, "running", "", "600"],
      ["2026-02-03", "2026-02-03T00:00:00.000Z", "cycling", "", "3600"],
    ]);
  });

  it("should write one row per coach day comment", async () => {
    // Arrange
    const name = "coachingDayNotes.csv";

    // Act
    const { rows } = await exportOf();

    // Assert
    expect(rows(name)).toEqual([
      "date,source,author,is_own,timestamp,text",
      "2026-02-02,train2go,Coach,false,8:00,Go easy",
      '2026-02-02,train2go,Me,true,9:00,"Done, felt ok"',
    ]);
  });

  it("should write health measurements from their payload, with totals", async () => {
    // Arrange
    const hrv = "healthHrv.csv";
    const series = "healthHeartRateSeries.csv";

    // Act
    const { rows } = await exportOf();

    // Assert
    expect(rows(hrv)?.[1]).toBe(
      "2026-02-03,2026-02-03T06:00:00.000Z,51,overnight,"
    );
    expect(rows(series)?.[1]).toBe(`2026-02-03,${T0},60,2,65,60,70`);
  });

  it("should keep only the chosen Days", async () => {
    // Arrange
    const range = { from: "2026-02-03", to: "2026-02-03" };

    // Act
    const { rows } = await exportOf(range);

    // Assert
    expect(rows("activities.csv")).toHaveLength(2);
    expect(rows("workouts.csv")).toHaveLength(1);
  });

  it("should name in its Loss notice what the CSV files drop", async () => {
    // Arrange
    const port = portOf();

    // Act
    const { lossNotice } = await csvExport({ port, csv });

    // Assert
    expect(lossNotice.items.map((i) => i.what)).toEqual(
      expect.arrayContaining(["samples", "step_ends", "record_fields"])
    );
  });
});

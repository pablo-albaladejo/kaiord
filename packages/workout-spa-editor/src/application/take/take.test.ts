import type { KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { takeTargetFor } from "../../utils/take-targets";
import { take } from "./take";

const workout = (name: string, notes?: string): KRD => ({
  version: "1.0",
  type: "structured_workout",
  metadata: { created: "2024-01-01T00:00:00.000Z", sport: "cycling" },
  extensions: {
    structured_workout: {
      name,
      sport: "cycling",
      steps: [
        {
          stepIndex: 0,
          durationType: "time",
          duration: { type: "time", seconds: 600 },
          targetType: "open",
          target: { type: "open" },
          intensity: "warmup",
          ...(notes ? { notes } : {}),
        },
      ],
    },
  },
});

const summary = (items: ReadonlyArray<{ what: string; count: number }>) =>
  items.map(({ what, count }) => [what, count]);

describe("take", () => {
  it("should return the file and a Loss notice naming what TCX drops", async () => {
    // Arrange
    const target = await takeTargetFor("tcx");
    const selection = [
      { krd: workout("Easy", "Spin easy"), fileName: "easy.tcx" },
    ];

    // Act
    const result = await take(selection, target);

    // Assert
    expect(result.files.map((f) => f.name)).toEqual(["easy.tcx"]);
    expect(new TextDecoder().decode(result.files[0].bytes)).toContain(
      "<TrainingCenterDatabase"
    );
    expect(summary(result.lossNotice.items)).toEqual([["step_notes", 1]]);
  });

  it("should return an empty Loss notice when the format carries everything", async () => {
    // Arrange
    const target = await takeTargetFor("tcx");
    const selection = [{ krd: workout("Easy"), fileName: "easy.tcx" }];

    // Act
    const result = await take(selection, target);

    // Assert
    expect(result.lossNotice.items).toEqual([]);
  });

  it("should never return a Loss notice for KRD", async () => {
    // Arrange
    const target = await takeTargetFor("krd");
    const krd = workout("Easy", "Spin easy");

    // Act
    const result = await take([{ krd, fileName: "easy.krd" }], target);

    // Assert
    expect(result.lossNotice.items).toEqual([]);
    expect(JSON.parse(new TextDecoder().decode(result.files[0].bytes))).toEqual(
      krd
    );
  });

  it("should add up the losses of every item in the selection", async () => {
    // Arrange
    const target = await takeTargetFor("zwo");
    const selection = [
      { krd: workout("One", "a"), fileName: "one.zwo" },
      { krd: workout("Two", "b"), fileName: "two.zwo" },
    ];

    // Act
    const result = await take(selection, target);

    // Assert
    expect(result.files).toHaveLength(2);
    expect(summary(result.lossNotice.items)).toEqual([["step_notes", 2]]);
  });
});

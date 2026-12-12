import type { KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { postIntervalsIcuWorkout } from "../../adapters/connections/intervals-icu-send";
import {
  createFakeIntervalsIcu,
  FAKE_INTERVALS_KEY,
  type FakeIntervalsIcu,
} from "../../test-utils/fake-intervals-icu";
import type { WorkoutRecord } from "../../types/calendar-record";
import { takeTargetFor } from "../../utils/take-targets";
import type { IntervalsWorkoutEvent } from "./intervals-send.port";
import { prepareIntervalsSend } from "./send-to-intervals-icu";

const krd = (name: string, notes?: string): KRD => ({
  version: "2.0",
  type: "structured_workout",
  metadata: { created: "2026-01-01T00:00:00.000Z", sport: "cycling" },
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

const workout = (name: string, notes?: string): WorkoutRecord =>
  ({
    id: "00000000-0000-4000-8000-000000000001",
    profileId: "p1",
    date: "2026-03-14",
    sport: "cycling",
    krd: krd(name, notes),
  }) as WorkoutRecord;

const depsFor = async (
  api: FakeIntervalsIcu,
  key: string | null = FAKE_INTERVALS_KEY
) => ({
  readKey: async () => key,
  target: await takeTargetFor("zwo"),
  post: (k: string, event: IntervalsWorkoutEvent) =>
    postIntervalsIcuWorkout(k, event, api.fetch),
  unnamed: "Workout",
});

describe("prepareIntervalsSend", () => {
  it("should send the workout to the intervals.icu calendar as a ZWO with the athlete's key", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();
    const prepared = await prepareIntervalsSend(await depsFor(api), "p1", [
      workout("Sweet spot"),
    ]);

    // Act
    const outcome = await prepared.send();

    // Assert
    expect(outcome).toEqual({ ok: true, sent: 1 });
    expect(api.requests).toHaveLength(1);
    const [request] = api.requests;
    expect(request.method).toBe("POST");
    expect(request.url).toBe(
      "https://intervals.icu/api/v1/athlete/0/events?upsertOnUid=false"
    );
    expect(request.authorization).toBe(
      `Basic ${btoa("API_KEY:synthetic-test-key-0000")}`
    );
    expect(request.body).toMatchObject({
      category: "WORKOUT",
      start_date_local: "2026-03-14T00:00:00",
      type: "Ride",
      name: "Sweet spot",
      filename: "Sweet spot.zwo",
    });
    expect(String(request.body.file_contents)).toContain("<workout_file");
  });

  it("should name a workout with no name with the name the App gives it", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();
    const deps = { ...(await depsFor(api)), unnamed: "Entrenamiento" };
    const prepared = await prepareIntervalsSend(deps, "p1", [workout("")]);

    // Act
    await prepared.send();

    // Assert
    expect(api.requests[0]?.body).toMatchObject({
      name: "Entrenamiento",
      filename: "Entrenamiento.zwo",
    });
  });

  it("should return the Loss notice of the ZWO Take before sending anything", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();

    // Act
    const prepared = await prepareIntervalsSend(await depsFor(api), "p1", [
      workout("Sweet spot", "Stay seated"),
      workout("Openers", "Spin up"),
    ]);

    // Assert
    expect(
      prepared.lossNotice.items.map(({ what, count }) => [what, count])
    ).toEqual([["step_notes", 2]]);
    expect(api.requests).toEqual([]);
  });

  it("should return an empty Loss notice when ZWO carries the whole workout", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();

    // Act
    const prepared = await prepareIntervalsSend(await depsFor(api), "p1", [
      workout("Sweet spot"),
    ]);

    // Assert
    expect(prepared.lossNotice.items).toEqual([]);
  });

  it("should ask the athlete to sign in when intervals.icu refuses the key", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();
    const deps = await depsFor(api, "synthetic-revoked-key");
    const prepared = await prepareIntervalsSend(deps, "p1", [workout("A")]);

    // Act
    const outcome = await prepared.send();

    // Assert
    expect(outcome).toEqual({ ok: false, state: "signed-out", sent: 0 });
  });

  it("should ask the athlete to sign in without asking intervals.icu when there is no Connection", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();
    const deps = await depsFor(api, null);
    const prepared = await prepareIntervalsSend(deps, "p1", [workout("A")]);

    // Act
    const outcome = await prepared.send();

    // Assert
    expect(outcome).toEqual({ ok: false, state: "signed-out", sent: 0 });
    expect(api.requests).toEqual([]);
  });

  it.each([
    ["a dropped connection", { unreachable: true }],
    ["a server error", { failWith: 503 }],
  ])(
    "should say intervals.icu is not answering on %s",
    async (_case, options) => {
      // Arrange
      const api = createFakeIntervalsIcu(options);
      const deps = await depsFor(api);
      const prepared = await prepareIntervalsSend(deps, "p1", [workout("A")]);

      // Act
      const outcome = await prepared.send();

      // Assert
      expect(outcome).toEqual({ ok: false, state: "not-answering", sent: 0 });
    }
  );

  it("should stop at the first refusal and count what was already sent", async () => {
    // Arrange
    const api = createFakeIntervalsIcu();
    const deps = await depsFor(api);
    const prepared = await prepareIntervalsSend(
      {
        ...deps,
        post: async (k, e) => (e.name === "B" ? "refused" : deps.post(k, e)),
      },
      "p1",
      [workout("A"), workout("B"), workout("C")]
    );

    // Act
    const outcome = await prepared.send();

    // Assert
    expect(outcome).toEqual({ ok: false, state: "signed-out", sent: 1 });
    expect(api.requests.map((r) => r.body.name)).toEqual(["A"]);
  });
});

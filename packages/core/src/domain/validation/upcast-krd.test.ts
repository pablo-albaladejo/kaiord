import { describe, expect, it } from "vitest";

import { KrdValidationError } from "../types/errors";
import { upcastKrd } from "./upcast-krd";

const workoutV1 = {
  version: "1.0",
  type: "structured_workout",
  metadata: { created: "2026-01-05T07:00:00.000Z", sport: "cycling" },
  extensions: {
    structured_workout: {
      name: "Easy spin",
      sport: "cycling",
      steps: [
        {
          stepIndex: 0,
          durationType: "time",
          duration: { type: "time", seconds: 600 },
          targetType: "open",
          target: { type: "open" },
        },
      ],
    },
  },
};

const deepFreeze = <T>(value: T): T => {
  if (value && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
};

describe("upcastKrd", () => {
  it("should read a 1.0 document as a 2.0 document with the same content", () => {
    // Arrange
    const input = structuredClone(workoutV1);

    // Act
    const krd = upcastKrd(input);

    // Assert
    expect(krd).toStrictEqual({ ...workoutV1, version: "2.0" });
  });

  it("should never mutate the document it reads", () => {
    // Arrange
    const input = deepFreeze(structuredClone(workoutV1));

    // Act
    const krd = upcastKrd(input);

    // Assert
    expect(input.version).toBe("1.0");
    expect(krd).not.toBe(input);
    expect(krd.version).toBe("2.0");
  });

  it("should keep a document already at 2.0 as it is", () => {
    // Arrange
    const input = { ...structuredClone(workoutV1), version: "2.0" };

    // Act
    const krd = upcastKrd(input);

    // Assert
    expect(krd).toStrictEqual(input);
  });

  it("should leave a newer version than it knows untouched", () => {
    // Arrange
    const input = { ...structuredClone(workoutV1), version: "2.7" };

    // Act
    const krd = upcastKrd(input);

    // Assert
    expect(krd.version).toBe("2.7");
  });

  it("should refuse a document that is not valid KRD", () => {
    // Arrange
    const input = { version: "1.0", type: "structured_workout" };

    // Act
    const read = () => upcastKrd(input);

    // Assert
    expect(read).toThrow(KrdValidationError);
  });

  it("should refuse a value that is not a document at all", () => {
    // Arrange
    const input = "not a document";

    // Act
    const read = () => upcastKrd(input);

    // Assert
    expect(read).toThrow(KrdValidationError);
  });
});

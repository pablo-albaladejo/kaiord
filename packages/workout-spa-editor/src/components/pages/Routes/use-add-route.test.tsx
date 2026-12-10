/**
 * Add with no athlete to add the Routes to. The page keeps its file chooser
 * disabled until the athlete is known, so this is reached only through the
 * hook: the files must still be reported, never dropped without a word.
 */
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PersistenceProvider } from "../../../contexts/persistence-context";
import { createInMemoryPersistence } from "../../../test-utils/in-memory-persistence";
import {
  gpxFile,
  SYNTHETIC_CLIMB_GPX,
} from "../../../test-utils/synthetic-gpx";
import { useAddRoute } from "./use-add-route";

const FILE_NAME = "secret-climb.gpx";

const renderAddWithoutAthlete = () => {
  const persistence = createInMemoryPersistence();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <PersistenceProvider persistence={persistence}>
      {children}
    </PersistenceProvider>
  );
  return renderHook(() => useAddRoute(null), { wrapper });
};

describe("useAddRoute, with no athlete to add the Routes to", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should count every chosen file as one that could not be read", async () => {
    // Arrange
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderAddWithoutAthlete();
    const files = [gpxFile(SYNTHETIC_CLIMB_GPX), gpxFile(SYNTHETIC_CLIMB_GPX)];

    // Act
    await act(() => result.current.add(files));

    // Assert
    expect(result.current.failures).toEqual(["unreadable", "unreadable"]);
  });

  it("should log why, once per file, without the file's name", async () => {
    // Arrange
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderAddWithoutAthlete();

    // Act
    await act(() =>
      result.current.add([gpxFile(SYNTHETIC_CLIMB_GPX, FILE_NAME)])
    );

    // Assert
    expect(error.mock.calls).toEqual([
      ["[failure]", { where: "routes-add", reason: "no_athlete" }],
    ]);
    expect(JSON.stringify(error.mock.calls)).not.toContain(FILE_NAME);
  });
});

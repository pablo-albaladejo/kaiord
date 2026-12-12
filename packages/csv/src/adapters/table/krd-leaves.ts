/** Every leaf of a value by its dotted path (`sessions.0.sport`). */
export const leavesOf = (
  value: unknown,
  path = "",
  out = new Map<string, unknown>()
): Map<string, unknown> => {
  if (value === undefined) return out;
  if (value === null || typeof value !== "object") {
    out.set(path, value);
    return out;
  }
  for (const [key, child] of Object.entries(value)) {
    leavesOf(child, path === "" ? key : `${path}.${key}`, out);
  }
  return out;
};

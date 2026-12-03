export type GpxParsingReason =
  | "not_gpx"
  | "too_large"
  | "too_many_points"
  | "too_few_points"
  | "coordinate_out_of_range"
  | "zero_length";

/**
 * Thrown by the GPX reader for a text it cannot turn into a course.
 * `reason` says which rule refused it, so a caller can tell the athlete
 * without matching on the message.
 */
export class GpxParsingError extends Error {
  public override readonly name = "GpxParsingError";

  constructor(
    message: string,
    public readonly reason: GpxParsingReason,
    public override readonly cause?: unknown
  ) {
    super(message);
  }
}

export const createGpxParsingError = (
  message: string,
  reason: GpxParsingReason,
  cause?: unknown
): GpxParsingError => new GpxParsingError(message, reason, cause);

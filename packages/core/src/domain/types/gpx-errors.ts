import { FormatParsingError } from "./shared-errors";

/** Which rule refused a GPX text. */
export type GpxParsingReason =
  | "not_gpx"
  | "too_large"
  | "too_many_points"
  | "too_few_points"
  | "invalid_coordinate"
  | "coordinate_out_of_range"
  | "zero_length";

/**
 * Error thrown when a GPX text cannot be turned into a course.
 *
 * This error is thrown by GPX readers. `reason` says which rule refused the
 * text, so a caller can tell the athlete without matching on the message.
 *
 * @example
 * ```typescript
 * import { GpxParsingError, fromText } from '@kaiord/core';
 * import { gpxReader } from '@kaiord/gpx';
 *
 * try {
 *   const krd = await fromText(text, gpxReader);
 * } catch (error) {
 *   if (error instanceof GpxParsingError) {
 *     console.error(error.reason); // "not_gpx"
 *   }
 * }
 * ```
 */
export class GpxParsingError extends FormatParsingError {
  public override readonly name = "GpxParsingError";

  constructor(
    message: string,
    public readonly reason: GpxParsingReason,
    cause?: unknown
  ) {
    super(message, cause);
  }
}

/**
 * Factory function to create a GpxParsingError.
 *
 * @param message - Error message describing the parsing failure
 * @param reason - The rule that refused the text
 * @param cause - Optional underlying error that caused the parsing failure
 * @returns A new GpxParsingError instance
 */
export const createGpxParsingError = (
  message: string,
  reason: GpxParsingReason,
  cause?: unknown
): GpxParsingError => new GpxParsingError(message, reason, cause);

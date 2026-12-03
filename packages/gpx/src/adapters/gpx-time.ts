import { krdMetadataSchema } from "@kaiord/core";

const OFFSET = /[+-]\d{2}:\d{2}$/;

const isKrdTime = (text: string): boolean =>
  krdMetadataSchema.shape.created.safeParse(text).success;

/**
 * The file's time as KRD writes one: an ISO datetime in UTC. A time with an
 * offset is moved to UTC. Anything else cannot be placed in time (words,
 * another notation, a time with no zone) and reads as no time at all, so no
 * file is refused for it.
 */
export const readGpxTime = (time: unknown): string | undefined => {
  if (typeof time !== "string") return undefined;
  const text = time.trim();
  if (isKrdTime(text)) return text;
  if (!OFFSET.test(text) || !isKrdTime(text.replace(OFFSET, "Z"))) {
    return undefined;
  }
  const instant = Date.parse(text);
  return Number.isNaN(instant) ? undefined : new Date(instant).toISOString();
};

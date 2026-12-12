/**
 * A Platform export on the Convert page: `/convert?from=export&to=<fmt>`.
 * The target defaults to KRD when the link names none or an invalid one;
 * the athlete can change it before converting.
 */
import type { WorkoutFileFormat } from "../utils/file-format-detector";
import { CONVERT_TARGETS, partialConvertParams } from "./convert-params";

const PLATFORM_EXPORT_SOURCE = "export";

export const parsePlatformExportParams = (
  search: string
): { to: WorkoutFileFormat } | null => {
  const params = new URLSearchParams(search);
  const from = params.get("from")?.trim().toLowerCase();
  if (from !== PLATFORM_EXPORT_SOURCE) return null;
  const { to } = partialConvertParams(search);
  return { to: to && CONVERT_TARGETS.includes(to) ? to : "krd" };
};

export const platformExportHref = (to: WorkoutFileFormat = "krd"): string =>
  `/convert?from=${PLATFORM_EXPORT_SOURCE}&to=${to}`;
